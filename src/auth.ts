import { HttpsSession } from "./https-session.ts";
import { loginWithWeChat, type EamsProfile, type LoginStatus } from "./login.ts";
import { readSessionCache, saveSessionCache } from "./session-cache.ts";

export interface EamsAuth {
  session: HttpsSession;
  profile?: EamsProfile;
  resumed: boolean;
}

export interface EamsAuthCallbacks {
  freshLogin?: boolean;
  report: (status: LoginStatus) => void;
  showQr: (image: Buffer) => void;
}

/**
 * 统一的登录检查入口：优先验证本地会话缓存，失效时自动走微信扫码登录。
 * 后续所有业务命令都先经过这里。
 */
export async function ensureEamsLogin(signal: AbortSignal, callbacks: EamsAuthCallbacks): Promise<EamsAuth> {
  const cached = callbacks.freshLogin ? undefined : readSessionCache();
  const { session, profile, resumed } = await loginWithWeChat(
    signal,
    callbacks.report,
    callbacks.showQr,
    cached,
  );
  if (!saveSessionCache(session.cookies)) {
    process.stderr.write("  无法保存本地会话，下次可能需要重新扫码。\n");
  }
  return { session, profile, resumed: Boolean(resumed) };
}
