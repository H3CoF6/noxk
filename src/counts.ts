import { load } from "cheerio";
import { EamsError, expectOk, readEams } from "./eams-http.ts";
import type { HttpsSession } from "./https-session.ts";
import { eams } from "./login.ts";
import type { ElectionProfile, LessonCount } from "./types.ts";

export class CountsError extends Error {}

const indexUrl = new URL("stdElectCourse!index.action", eams);
const clean = (value: string): string => value.replace(/[\u0000-\u001f\u007f-\u009f\s]+/gu, " ").trim();

export async function fetchElectionProfiles(session: HttpsSession, signal: AbortSignal): Promise<ElectionProfile[]> {
  let response;
  try {
    response = await readEams(session, indexUrl, undefined, signal, {}, "选课首页");
  } catch (error) {
    if (signal.aborted) throw error;
    throw error instanceof EamsError ? new CountsError(error.message, { cause: error }) : error;
  }
  expectOk(response, "选课首页");
  const html = response.body.toString("utf8");
  const profiles: ElectionProfile[] = [];
  const seen = new Set<string>();
  const anchor = /href\s*=\s*"([^"]*electionProfile\.id=(\d+)[^"]*)"/g;
  for (let match = anchor.exec(html); match; match = anchor.exec(html)) {
    const id = match[2];
    if (seen.has(id)) continue;
    seen.add(id);
    const before = html.slice(0, match.index);
    const headingStart = before.lastIndexOf("<h2");
    const headingEnd = headingStart >= 0 ? before.indexOf("</h2>", headingStart) : -1;
    let name = "";
    if (headingStart >= 0 && headingEnd > headingStart) {
      const inner = before.slice(headingStart, headingEnd).replace(/^<h2[^>]*>/i, "");
      name = clean(load(`<div>${inner}</div>`)("div").text());
    }
    profiles.push({ id, name });
  }
  return profiles;
}

export async function fetchLessonCounts(
  session: HttpsSession,
  signal: AbortSignal,
  profileId: string,
): Promise<Record<string, LessonCount>> {
  const url = new URL("stdElectCourse!queryStdCount.action", eams);
  url.searchParams.set("profileId", profileId);
  let response;
  try {
    response = await readEams(session, url, indexUrl, signal, { ajax: true }, "实时人数");
  } catch (error) {
    if (signal.aborted) throw error;
    throw error instanceof EamsError ? new CountsError(error.message, { cause: error }) : error;
  }
  expectOk(response, "实时人数");
  const text = response.body.toString("utf8");
  const marker = text.indexOf("lessonId2Counts");
  if (marker < 0) {
    throw new CountsError("实时人数响应缺少 lessonId2Counts 数据，请确认选课轮次是否正确。");
  }
  const payload = text.slice(marker);
  const counts: Record<string, LessonCount> = {};
  const entry = /['"]?(\d+)['"]?\s*:\s*\{([^{}]*)\}/g;
  for (let match = entry.exec(payload); match; match = entry.exec(payload)) {
    const lessonId = match[1];
    const fields = new Map<string, number>();
    const field = /([a-zA-Z_]\w*)\s*:\s*(-?\d+)/g;
    for (let pair = field.exec(match[2]); pair; pair = field.exec(match[2])) {
      fields.set(pair[1], Number(pair[2]));
    }
    counts[lessonId] = {
      sc: fields.get("sc") ?? 0,
      lc: fields.get("lc") ?? 0,
      coc: fields.get("coc") ?? 0,
      ac: fields.get("ac") ?? 0,
      bc: fields.get("bc") ?? 0,
      cc: fields.get("cc") ?? 0,
    };
  }
  const ids = Object.keys(counts);
  if (!ids.length) {
    throw new CountsError("实时人数数据为空，请稍后重试或检查选课轮次。");
  }
  ids.sort((a, b) => Number(a) - Number(b));
  const ordered: Record<string, LessonCount> = {};
  for (const id of ids) ordered[id] = counts[id];
  return ordered;
}
