import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";
import { load } from "cheerio";
import type { CookieJar } from "tough-cookie";
import { HttpsSession, type HttpsResponse } from "./https-session.ts";

export const eams = new URL("https://eams.uestc.edu.cn/eams/");
const sso = "https://idas.uestc.edu.cn";
const qrOrigin = "https://open.weixin.qq.com";
const pollOrigin = "https://lp.open.weixin.qq.com";
const origins = new Set([eams.origin, sso, qrOrigin, pollOrigin]);
export const home = new URL("home.action", eams);
const navigationTimeout = 40_000;
const confirmationTimeout = 5 * 60_000;
const challengeAttempts = 6;
const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36";
const solveChallenge = createRequire(import.meta.url)("./vendor/rs-core.cjs") as (input: {
  url: string;
  code: string;
  nsd: number;
  cd: string;
  metaContent: string[];
  fingerprint: Record<string, string>;
}) => { name: string; value: string };

export type LoginStatus = "initializing" | "restoring" | "loading-qr" | "waiting" | "scanned" | "canceled" | "returning";

export interface EamsProfile {
  name: string;
  maskedStudentId: string;
}

export class LoginError extends Error {}

export async function loginWithWeChat(
  signal: AbortSignal,
  report: (status: LoginStatus) => void,
  showQr: (image: Buffer) => void,
  cachedCookies?: CookieJar,
  cachedOnly = false,
): Promise<{ session: HttpsSession; profile?: EamsProfile; resumed?: boolean }> {
  let status: LoginStatus | undefined;
  const update = (next: LoginStatus) => {
    if (status === next) return;
    status = next;
    report(next);
  };
  const deadline = (ms: number) => AbortSignal.any([signal, AbortSignal.timeout(ms)]);

  if (cachedCookies && hasSessionCookie(cachedCookies)) {
    update("restoring");
    const cachedSession = new HttpsSession(origins, userAgent, cachedCookies);
    try {
      const resumeSignal = deadline(navigationTimeout);
      const page = await cachedSession.read(home, resumeSignal, undefined, { sameOriginOnly: true });
      const profile = await verifyHome(cachedSession, page, resumeSignal);
      return { session: cachedSession, profile, resumed: true };
    } catch {
      signal.throwIfAborted();
    }
  }
  if (cachedOnly) throw new LoginError("本地 EAMS 会话缺失或已失效。");

  const session = new HttpsSession(origins, userAgent);
  update("initializing");
  const entry = await runStep("无法从 EAMS 打开统一身份认证，请检查网络和学校站点。", async () => {
    const entrySignal = deadline(navigationTimeout);
    return reachSso(session, entrySignal);
  });

  update("loading-qr");
  const { qr, image, uuid, callback } = await runStep("微信二维码加载失败，请检查微信登录页面是否可访问。", async () => {
    const qrSignal = deadline(navigationTimeout);
    expectSuccess(entry, "EAMS 登录入口");
    let qr = entry;
    if (entry.url.origin === sso && entry.url.pathname === "/authserver/login") {
      const $ = load(entry.body.toString("utf8"));
      const href = $("iframe#iframe").attr("src") ?? $("#combinedLogin_a_weiXin").attr("href");
      if (!href) throw new LoginError("统一身份认证页面没有微信登录入口。");
      const wechat = new URL(href, entry.url);
      if (wechat.origin !== sso || wechat.pathname !== "/authserver/combinedLogin.do") {
        throw new LoginError("统一身份认证返回了无效的微信登录入口。");
      }
      const service = entry.url.searchParams.get("service");
      if (service !== eams.href && service !== home.href) {
        throw new LoginError("统一身份认证页面缺少有效的 EAMS 回跳地址。");
      }
      wechat.searchParams.set("success", service);
      qr = await session.read(wechat, qrSignal, entry.url);
    }
    expectSuccess(qr, "微信登录页面");
    if (qr.url.origin !== qrOrigin || qr.url.pathname !== "/connect/qrconnect") {
      throw new LoginError("未进入微信扫码登录页面。");
    }

    const $ = load(qr.body.toString("utf8"));
    const src = $('img.js_qrcode_img[src^="/connect/qrcode/"]').first().attr("src");
    const uuid = src && /^\/connect\/qrcode\/([\w-]+)$/.exec(new URL(src, qr.url).pathname)?.[1];
    const redirect = qr.url.searchParams.get("redirect_uri");
    const state = qr.url.searchParams.get("state");
    if (!src || !uuid || !redirect || !state) throw new LoginError("微信登录页面缺少二维码或回跳参数。");

    const callback = new URL(redirect);
    if (callback.origin !== sso || callback.pathname !== "/authserver/callback" || callback.username || callback.password) {
      throw new LoginError("微信登录页面返回了无效的认证回跳地址。");
    }
    callback.searchParams.set("state", state);

    const image = await session.read(new URL(src, qr.url), qrSignal, qr.url);
    expectSuccess(image, "微信二维码图片");
    return { qr, image, uuid, callback };
  });
  showQr(image.body);
  update("waiting");

  const code = await runStep("等待微信扫码确认失败或超时，请重新运行。", async () => {
    const pollSignal = deadline(confirmationTimeout);
    const poll = new URL("/connect/l/qrconnect", pollOrigin);
    poll.searchParams.set("uuid", uuid);
    while (true) {
      const response = await session.read(poll, pollSignal, qr.url);
      expectSuccess(response, "微信扫码状态查询");
      const text = response.body.toString("utf8");
      const status = /\bwx_errcode\s*=\s*(\d+)\b/.exec(text)?.[1];
      switch (status) {
        case "405": {
          const code = /\bwx_code\s*=\s*['"]([\w-]+)['"]/.exec(text)?.[1];
          if (!code) throw new LoginError("微信确认扫码后没有返回授权码。");
          return code;
        }
        case "404":
          update("scanned");
          poll.searchParams.set("last", status);
          break;
        case "403":
          update("canceled");
          poll.searchParams.set("last", status);
          break;
        case "408":
          poll.searchParams.delete("last");
          break;
        case "402":
          throw new LoginError("微信二维码已过期，请重新运行获取新二维码。");
        default:
          throw new LoginError("微信返回了无法识别的扫码状态。");
      }
      await delay(status === "404" ? 100 : 2_000, undefined, { signal: pollSignal });
    }
  });

  update("returning");
  callback.searchParams.set("code", code);
  return runStep("微信已确认，但 SSO 未能返回 EAMS 首页。", async () => {
    const returnSignal = deadline(navigationTimeout);
    let landing = await session.read(callback, returnSignal, qr.url);
    if (landing.status === 202 && landing.url.origin === eams.origin && landing.body.includes("$_ts.nsd")) {
      await setChallengeCookie(session, landing, returnSignal);
      landing = await session.read(landing.url, returnSignal, landing.url);
    }
    if (landing.url.origin === sso) {
      const $ = load(landing.body.toString("utf8"));
      $("script, style, template, noscript, [hidden]").remove();
      const pageText = $("body").text().replace(/\s+/gu, "");
      if (/(?:微信(?:账号|帐号|用户)?(?:尚未|还未|未|没有)绑定|(?:尚未|还未|未|没有)绑定(?:任何)?(?:学校(?:账号|帐号)|统一身份认证(?:账号|帐号)|微信(?:账号|帐号)?))/.test(pageText)) {
        throw new LoginError("该微信未绑定学校账号。请先在统一身份认证中绑定，或使用已绑定的微信扫码。");
      }
      expectSuccess(landing, "学校统一身份认证");
      throw new LoginError("学校统一身份认证未完成登录。若该微信尚未绑定学校账号，请先绑定后重试。");
    }
    expectSuccess(landing, "认证回跳");
    if (landing.url.origin !== eams.origin || ![eams.pathname, home.pathname].includes(landing.url.pathname)) {
      throw new LoginError("微信已确认，但 SSO 未能返回 EAMS 首页。");
    }

    const page = landing.url.pathname === home.pathname ? landing : await session.read(home, returnSignal, landing.url);
    return { session, profile: await verifyHome(session, page, returnSignal) };
  });
}

function hasSessionCookie(cookies: CookieJar): boolean {
  return cookies.getCookiesSync(home.href).some(cookie => cookie.key === "JSESSIONID" && Boolean(cookie.value));
}

async function verifyHome(session: HttpsSession, page: HttpsResponse, signal: AbortSignal): Promise<EamsProfile | undefined> {
  let $ = readLoggedInHome(page);
  if (!$ && page.url.origin === eams.origin && page.body.includes("$_ts.nsd")) {
    await setChallengeCookie(session, page, signal);
    page = await session.read(home, signal, page.url, { sameOriginOnly: true });
    $ = readLoggedInHome(page);
  }
  if (!$) throw new LoginError("已返回 EAMS，但未找到已登录首页。");
  if (!hasSessionCookie(session.cookies)) throw new LoginError("EAMS 没有返回会话 Cookie。");
  const account = $('a[href="/eams/security/my.action"]').first().text().trim();
  const match = /^([\p{L}\p{M} .·・'’\-]+?)\s*[(（]\s*(\d+)\s*[)）]$/u.exec(account);
  if (match) {
    return {
      name: match[1],
      maskedStudentId: match[2].length > 4 ? `${match[2].slice(0, 2)}***${match[2].slice(-2)}` : "***",
    };
  }
}

function readLoggedInHome(response: HttpsResponse) {
  if (response.url.origin !== eams.origin || response.url.pathname !== home.pathname || response.status !== 200) return;
  const $ = load(response.body.toString("utf8"));
  if ($('a[href^="/eams/logout.action"]').length) return $;
}

export async function setChallengeCookie(session: HttpsSession, page: HttpsResponse, signal: AbortSignal): Promise<void> {
  const $ = load(page.body.toString("utf8"));
  const params = $("script:not([src])").toArray().map(element => $(element).text()).join("\n");
  const nsd = Number(/\$_ts\.nsd\s*=\s*(\d+)/.exec(params)?.[1]);
  const encodedCd = /\$_ts\.cd\s*=\s*("(?:\\.|[^"\\])*")/.exec(params)?.[1];
  const src = $("script[src][r=m]").first().attr("src") ?? $("script[src]").first().attr("src");
  if (!nsd || !encodedCd || !src) throw new LoginError("EAMS 返回的验证页面缺少参数。");
  const scriptUrl = new URL(src, page.url);
  if (scriptUrl.origin !== eams.origin) throw new LoginError("EAMS 返回了无效的验证脚本地址。");
  const script = await session.read(scriptUrl, signal);
  expectSuccess(script, "EAMS 验证脚本");
  if (script.url.origin !== eams.origin) throw new LoginError("EAMS 返回了无效的验证脚本地址。");
  let cookie: { name: string; value: string };
  try {
    cookie = solveChallenge({
      url: page.url.href,
      code: script.body.toString("utf8"),
      nsd,
      cd: JSON.parse(encodedCd),
      metaContent: $("meta[r=m]").toArray().map(element => $(element).attr("content") ?? ""),
      fingerprint: { "window.navigator.userAgent": userAgent, "window.navigator.platform": "Win32" },
    });
  } catch (error) {
    throw new LoginError("EAMS 瑞数验证求解失败，请稍后重试。", { cause: error });
  }
  session.cookies.setCookieSync(`${cookie.name}=${cookie.value}; Path=/; Secure`, page.url.href);
}

function expectSuccess(response: HttpsResponse, service: string): void {
  if (response.status < 200 || response.status >= 300) {
    throw new LoginError(`${service}返回 HTTP ${response.status}。`);
  }
}

/** 打开 EAMS 入口，求解瑞数验证直至离开挑战页（通常是落到 SSO 登录页）。 */
export async function reachSso(session: HttpsSession, signal: AbortSignal): Promise<HttpsResponse> {
  const entryUrl = new URL("/eams", eams);
  let page = await session.read(entryUrl, signal);
  for (let attempt = 1; page.status === 202; attempt++) {
    if (attempt > challengeAttempts) throw new LoginError("EAMS 瑞数验证多次求解失败，请稍后重试。");
    try {
      await setChallengeCookie(session, page, signal);
      page = await session.read(page.url, signal, page.url);
    } catch (error) {
      if (signal.aborted) throw error;
      page = await session.read(entryUrl, signal);
    }
  }
  return page;
}

async function runStep<T>(
  message: string,
  action: () => Promise<T>,
): Promise<T> {
  try {
    return await action();
  } catch (error) {
    if (error instanceof LoginError) throw error;
    throw new LoginError(message, { cause: error });
  }
}
