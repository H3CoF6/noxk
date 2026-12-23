import { load } from "cheerio";
import { EamsError, expectOk, readEams } from "./eams-http.ts";
import type { HttpsSession } from "./https-session.ts";
import { eams } from "./login.ts";
import type { LessonInfo, LessonLimit, LessonTextbook } from "./types.ts";

export class LessonError extends Error {}

const indexUrl = new URL("stdElectCourse!index.action", eams);
const limitDataUrl = new URL("electionLessonInfo!getLimitDatas.action", eams);

const clean = (value: string): string =>
  value.replace(/[\u0000-\u001f\u007f-\u009f\s]+/gu, " ").trim();

const toNumber = (value: string): number | null => {
  const text = value.trim();
  if (!text) return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
};

interface LimitCall {
  metaId: string;
  content: string;
}

interface RawLimitRow {
  label: string;
  contentId: string;
  rawValue: string;
}

export function lessonInfoUrl(lessonId: string): URL {
  const url = new URL("electionLessonInfo.action", eams);
  url.searchParams.set("lesson.id", lessonId);
  return url;
}

export async function fetchLessonInfo(
  session: HttpsSession,
  lessonId: string,
  signal: AbortSignal,
  limitCache?: Map<string, Promise<string>>,
): Promise<LessonInfo> {
  const url = lessonInfoUrl(lessonId);
  let response;
  try {
    response = await readEams(session, url, indexUrl, signal, { ajax: true }, `课程 ${lessonId} 详情`);
  } catch (error) {
    if (signal.aborted) throw error;
    throw error instanceof EamsError ? new LessonError(error.message, { cause: error }) : error;
  }
  expectOk(response, `课程 ${lessonId} 详情`);

  const html = response.body.toString("utf8");
  const page = load(html);
  const table = page("table.infoTable").first();
  if (!table.length) {
    throw new LessonError(`课程 ${lessonId} 详情页缺少教学任务信息（可能是无效的课程 ID 或会话失效）。`);
  }

  const values = new Map<string, string[]>();
  const record = (label: string, value: string) => {
    const list = values.get(label);
    if (list) list.push(value);
    else values.set(label, [value]);
  };
  const get = (label: string): string => values.get(label)?.[0] ?? "";
  const getAll = (label: string): string[] => values.get(label) ?? [];

  const rawLimits: RawLimitRow[] = [];
  const mainRows = table.find("tr").filter((_, row) => page(row).closest("table")[0] === table[0]).toArray();
  for (const row of mainRows) {
    const cells = page(row).children("td").toArray();
    for (let index = 0; index < cells.length; index++) {
      const cell = page(cells[index]);
      const className = cell.attr("class") ?? "";
      if (!/\btitle\b/.test(className)) continue;
      const label = clean(cell.text()).replace(/[:：]+$/u, "");
      const valueCell = index + 1 < cells.length ? page(cells[index + 1]) : undefined;
      if (!label || !valueCell) continue;
      record(label, clean(valueCell.text()));
      if (label === "限制条件组") {
        const nestedTable = valueCell.find("table").first();
        if (nestedTable.length) {
          for (const limitRow of nestedTable.find("tr").toArray()) {
            const tds = page(limitRow).children("td");
            let nameCell;
            let valueCell;
            if (tds.length === 2) {
              nameCell = tds.eq(0);
              valueCell = tds.eq(1);
            } else if (tds.length === 3) {
              nameCell = tds.eq(1);
              valueCell = tds.eq(2);
            } else {
              continue;
            }
            const labelText = clean(nameCell.text());
            if (!labelText) continue;
            rawLimits.push({
              label: labelText,
              contentId: valueCell.attr("id") ?? "",
              rawValue: clean(valueCell.text()),
            });
          }
        }
      }
      index++;
    }
  }

  const courseName = get("课程名称");
  if (!courseName) {
    throw new LessonError(`课程 ${lessonId} 详情页缺少课程名称。`);
  }

  const calls = extractLimitCalls(html);
  const resolvedLimits = await resolveLimitCalls(session, calls, url, signal, lessonId, limitCache);

  const limits: LessonLimit[] = rawLimits.map((row) => {
    const { name, relation } = splitLimitLabel(row.label);
    const call = row.contentId ? calls.get(row.contentId) : undefined;
    const resolved = call ? resolvedLimits.get(callKey(call)) : undefined;
    return { name, relation, value: resolved !== undefined && resolved !== "" ? resolved : row.rawValue };
  });

  const textbookValues = (label: string) => getAll(label);
  const titles = textbookValues("教材名称");
  const isbns = textbookValues("ISBN");
  const authors = textbookValues("作者");
  const publishers = textbookValues("出版社");
  const textbookCount = Math.max(titles.length, isbns.length, authors.length, publishers.length);
  const textbooks: LessonTextbook[] = [];
  for (let index = 0; index < textbookCount; index++) {
    const book = {
      title: titles[index] ?? "",
      isbn: isbns[index] ?? "",
      author: authors[index] ?? "",
      publisher: publishers[index] ?? "",
    };
    if (book.title || book.isbn || book.author || book.publisher) textbooks.push(book);
  }

  const teacherText = get("教师");
  const teachers = teacherText.split(/[,，、;；]/u).map(clean).filter(Boolean);
  const syllabus = getAll("课程教学大纲").filter(Boolean).join("\n");

  return {
    lessonId,
    courseSequence: get("课程序号"),
    semester: get("学期"),
    courseCode: get("课程代码"),
    courseName,
    credits: toNumber(get("学分")),
    category: get("课程类别"),
    department: get("开课院系"),
    campus: get("校区"),
    language: get("授课语言"),
    listed: get("挂牌"),
    examMode: get("考核方式"),
    teachers,
    capacity: toNumber(get("人数上限")),
    enrolled: toNumber(get("实际人数")),
    limits,
    totalHours: toNumber(get("总课时")),
    weeklyHours: toNumber(get("周课时")),
    weeks: get("起止周"),
    startWeek: toNumber(get("起始周")),
    endWeek: toNumber(get("结束周")),
    weekCount: toNumber(get("周数")),
    scheduleNotes: get("排课备注"),
    electiveNotes: get("选课备注"),
    textbooks,
    syllabus,
    url: url.href,
    fetchedAt: new Date().toISOString(),
  };
}

function splitLimitLabel(label: string): { name: string; relation: string } {
  const match = /^(.*?)\s*(不包含|包含|排除)$/u.exec(label);
  if (!match) return { name: label, relation: "" };
  return { name: match[1].trim(), relation: match[2] };
}

function extractLimitCalls(html: string): Map<string, LimitCall> {
  const calls = new Map<string, LimitCall>();
  const chunks = html.split("jQuery.post(").slice(1);
  for (const chunk of chunks) {
    if (!chunk.includes("getLimitDatas.action")) continue;
    const metaId = /metaId\s*:\s*["'](\d+)["']/.exec(chunk)?.[1];
    const content = /content\s*:\s*["']([^"']*)["']/.exec(chunk)?.[1];
    const contentId = /jQuery\(\s*["']#([\w-]+)["']\s*\)\.html/.exec(chunk)?.[1];
    if (metaId && content !== undefined && contentId) {
      calls.set(contentId, { metaId, content });
    }
  }
  return calls;
}

function callKey(call: LimitCall): string {
  return `${call.metaId}\u0000${call.content}`;
}

async function resolveLimitCalls(
  session: HttpsSession,
  calls: Map<string, LimitCall>,
  referer: URL,
  signal: AbortSignal,
  lessonId: string,
  limitCache?: Map<string, Promise<string>>,
): Promise<Map<string, string>> {
  const resolved = new Map<string, string>();
  const unique = new Map<string, LimitCall>();
  for (const call of calls.values()) {
    if (!unique.has(callKey(call))) unique.set(callKey(call), call);
  }
  await Promise.all([...unique.entries()].map(async ([key, call]) => {
    const load = async (): Promise<string> => {
      try {
        const form = new URLSearchParams({ queryType: "byContent", metaId: call.metaId, content: call.content });
        const response = await readEams(session, limitDataUrl, referer, signal, { ajax: true, form }, `课程 ${lessonId} 限制条件`);
        if (response.status !== 200) return "";
        const parsed: unknown = JSON.parse(response.body.toString("utf8").trim());
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return Object.values(parsed as Record<string, unknown>)
            .map((value) => clean(String(value ?? "")))
            .filter(Boolean)
            .join(" ");
        }
      } catch (error) {
        if (signal.aborted) throw error;
        if (error instanceof EamsError && error.fatal) throw error;
        // 限制条件补充失败时保留页面原始值（通常为空），不影响主信息。
      }
      return "";
    };
    let pending = limitCache?.get(key);
    if (!pending) {
      pending = load();
      if (limitCache) limitCache.set(key, pending);
    }
    const text = await pending;
    if (text) resolved.set(key, text);
  }));
  return resolved;
}
