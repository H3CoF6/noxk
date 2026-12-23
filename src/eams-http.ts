import type { HttpsResponse, HttpsSession, ReadOptions } from "./https-session.ts";
import { setChallengeCookie } from "./login.ts";

export class EamsError extends Error {}

const requestTimeout = 45_000;
const challengeAttempts = 6;

/**
 * 发起 EAMS 请求，并在遇到瑞数动态验证（HTTP 202 / $_ts.nsd）时自动求解 Cookie 后重试。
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
  let response: HttpsResponse;
  try {
    response = await session.read(url, deadline, referer, options);
  } catch (error) {
    if (signal.aborted) throw error;
    throw new EamsError(`${stage}请求失败，请检查网络。`, { cause: error });
  }

  for (let attempt = 1; response.status === 202 && response.body.includes("$_ts.nsd"); attempt++) {
    if (attempt > challengeAttempts) {
      throw new EamsError(`${stage}多次未通过瑞数验证，请稍后重试。`);
    }
    try {
      await setChallengeCookie(session, response, deadline);
    } catch (error) {
      if (signal.aborted) throw error;
      if (attempt >= challengeAttempts) {
        throw new EamsError(`${stage}瑞数验证求解失败，请稍后重试。`, { cause: error });
      }
    }
    try {
      response = await session.read(url, deadline, referer, options);
    } catch (error) {
      if (signal.aborted) throw error;
      throw new EamsError(`${stage}请求失败，请检查网络。`, { cause: error });
    }
  }
  return response;
}

export function expectOk(response: HttpsResponse, stage: string): HttpsResponse {
  if (response.status === 302 || response.status === 303 || response.status === 307 || response.status === 308) {
    throw new EamsError(`${stage}被重定向，EAMS 登录会话可能已失效，请重新运行或加 --fresh-login。`);
  }
  if (response.status < 200 || response.status >= 300) {
    throw new EamsError(`${stage}返回 HTTP ${response.status}。`);
  }
  return response;
}
