import { setTimeout as delay } from "node:timers/promises";
import type { IncomingHttpHeaders } from "node:http";
import type { HttpsResponse, HttpsSession, ReadOptions } from "./https-session.ts";
import { setChallengeCookie } from "./login.ts";

export class EamsError extends Error {
  readonly fatal: boolean;

  constructor(message?: string, options?: ErrorOptions & { fatal?: boolean }) {
    super(message, options);
    this.fatal = options?.fatal ?? false;
  }
}

const requestTimeout = 45_000;
const challengeAttempts = 6;
const transientRetries = 3;
const retryBaseDelay = 500;
const retryMaxDelay = 8_000;
const retryMaxAfter = 30_000;
const retryableStatuses = new Set([408, 425, 429, 500, 502, 503, 504]);

async function pause(ms: number, signal: AbortSignal): Promise<void> {
  if (ms <= 0) return;
  try {
    await delay(ms, undefined, { signal });
  } catch (error) {
    if (signal.aborted) throw error;
  }
}

function parseRetryAfter(headers: IncomingHttpHeaders): number | undefined {
  const raw = headers["retry-after"];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1000, retryMaxAfter);
  const date = Date.parse(value);
  if (Number.isNaN(date)) return undefined;
  return Math.min(Math.max(date - Date.now(), 0), retryMaxAfter);
}

function retryDelay(retry: number, headers?: IncomingHttpHeaders): number {
  const backoff = Math.min(retryMaxDelay, retryBaseDelay * 2 ** (retry - 1));
  // 抖动：在 50% 到 100% 之间取值，避免并发 worker 同时重试。
  const jittered = backoff * (0.5 + Math.random() * 0.5);
  const retryAfter = headers ? parseRetryAfter(headers) : undefined;
  return Math.max(jittered, retryAfter ?? 0);
}

/**
 * 发起 EAMS 请求，遇到瑞数动态验证（HTTP 202 / $_ts.nsd）时自动求解 Cookie 后重试；
 * 网络错误或 429/5xx 等临时故障按指数退避重试。
 */
export async function readEams(
  session: HttpsSession,
  url: URL,
  referer: URL | undefined,
  signal: AbortSignal,
  options: ReadOptions = {},
  stage = "EAMS",
): Promise<HttpsResponse> {
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(requestTimeout)]);
  let challengeAttempt = 0;
  let retry = 0;
  while (true) {
    let response: HttpsResponse;
    try {
      response = await session.read(url, deadline, referer, options);
    } catch (error) {
      if (signal.aborted) throw error;
      if (!deadline.aborted && retry < transientRetries) {
        retry++;
        await pause(retryDelay(retry), signal);
        continue;
      }
      throw new EamsError(`${stage}请求失败，请检查网络。`, { cause: error });
    }

    if (response.status === 202 && response.body.includes("$_ts.nsd")) {
      challengeAttempt++;
      if (challengeAttempt > challengeAttempts) {
        throw new EamsError(`${stage}多次未通过瑞数验证，请稍后重试。`, { fatal: true });
      }
      try {
        await setChallengeCookie(session, response, deadline);
      } catch (error) {
        if (signal.aborted) throw error;
        if (challengeAttempt >= challengeAttempts) {
          throw new EamsError(`${stage}瑞数验证求解失败，请稍后重试。`, { cause: error, fatal: true });
        }
        await pause(retryDelay(challengeAttempt), signal);
      }
      continue;
    }

    if (retryableStatuses.has(response.status) && retry < transientRetries) {
      retry++;
      await pause(retryDelay(retry, response.headers), signal);
      continue;
    }
    return response;
  }
}

export function expectOk(response: HttpsResponse, stage: string): HttpsResponse {
  if (response.status === 302 || response.status === 303 || response.status === 307 || response.status === 308) {
    throw new EamsError(`${stage}被重定向，EAMS 登录会话可能已失效，请重新运行或加 --fresh-login。`, { fatal: true });
  }
  if (response.status < 200 || response.status >= 300) {
    const blocked = [202, 401, 403, 429].includes(response.status);
    throw new EamsError(`${stage}返回 HTTP ${response.status}。`, { fatal: blocked });
  }
  return response;
}
