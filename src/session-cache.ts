import { randomUUID } from "node:crypto";
import { readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { CookieJar, type SerializedCookieJar } from "tough-cookie";
import { eams } from "./login.ts";

const cache = new URL("./.eams-session.json", import.meta.url);

export function readSessionCache(): CookieJar | undefined {
  try {
    const data = JSON.parse(readFileSync(cache, "utf8")) as SerializedCookieJar;
    data.cookies = data.cookies.filter(cookie => cookie.domain === eams.hostname);
    return CookieJar.deserializeSync(data);
  } catch {
    return undefined;
  }
}

export function saveSessionCache(jar: CookieJar): boolean {
  const temp = new URL(`./.eams-session.${randomUUID()}.tmp`, cache);
  try {
    const data = jar.serializeSync();
    if (!data) throw new Error("Unable to serialize EAMS session");
    data.cookies = data.cookies.filter(cookie => cookie.domain === eams.hostname);
    writeFileSync(temp, JSON.stringify(data), { mode: 0o600, flag: "wx" });
    renameSync(temp, cache);
    return true;
  } catch {
    try {
      rmSync(temp, { force: true });
    } catch {
      // Cleanup is best effort when saving fails.
    }
    return false;
  }
}
