import { readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import { ensureEamsLogin } from "./auth.ts";
import { CountsError, fetchElectionProfiles, fetchLessonCounts } from "./counts.ts";
import { EamsError } from "./eams-http.ts";
import type { HttpsSession } from "./https-session.ts";
import { fetchLessonInfo, LessonError } from "./lessons.ts";
import { LoginError } from "./login.ts";
import { countTotals, writeCountsOutput, writeLessonsOutput } from "./output.ts";
import { saveSessionCache } from "./session-cache.ts";
import { Terminal, type DetailItem } from "./terminal.ts";
import { isOutputFormat, outputFormats, type CountsSnapshot, type ElectionProfile, type LessonInfo, type OutputFormat } from "./types.ts";

type Command = "lessons" | "counts";

class CliError extends Error {}

interface BaseOptions {
  freshLogin: boolean;
}

interface LessonsOptions extends BaseOptions {
  command: "lessons";
  lessonIds: string[];
  format: OutputFormat;
  out: string;
  workers: number;
}

interface CountsOptions extends BaseOptions {
  command: "counts";
  profileId?: string;
  format: OutputFormat;
  out?: string;
}

type ParsedOptions = LessonsOptions | CountsOptions;

interface HelpRequest {
  help: true;
  command?: Command;
}

const lessonAliases = new Set(["lessons", "lesson", "course", "courses", "lesson-info", "lessoninfo"]);
const countAliases = new Set(["counts", "count", "std-counts", "stdcounts", "realtime-counts", "realtimecounts", "lesson-counts"]);
const flagCommandAliases: Record<string, Command> = {
  "--lessons": "lessons",
  "--lesson": "lessons",
  "--courses": "lessons",
  "--lesson-info": "lessons",
  "--counts": "counts",
  "--count": "counts",
  "--std-counts": "counts",
  "--realtime-counts": "counts",
};

function resolveCommand(token: string): Command | undefined {
  if (lessonAliases.has(token)) return "lessons";
  if (countAliases.has(token)) return "counts";
  return flagCommandAliases[token];
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  let parsed: ParsedOptions | HelpRequest;
  try {
    parsed = parseCli(argv);
  } catch (error) {
    process.stderr.write(`  × ${errorMessage(error)}\n  运行 node main.cjs --help 查看帮助。\n`);
    process.exitCode = 1;
    return;
  }
  if ("help" in parsed) {
    process.stdout.write(helpText(parsed.command));
    return;
  }

  const terminal = new Terminal();
  const controller = new AbortController();
  const cancel = () => controller.abort();
  process.on("SIGINT", cancel);
  process.on("SIGTERM", cancel);
  let session: HttpsSession | undefined;
  try {
    const auth = await ensureEamsLogin(controller.signal, {
      freshLogin: parsed.freshLogin,
      report: status => terminal.update(status),
      showQr: image => terminal.showQr(image),
    });
    session = auth.session;
    terminal.loginDone(auth.resumed, auth.profile);
    if (parsed.command === "lessons") {
      await runLessons(parsed, session, terminal, controller.signal);
    } else {
      await runCounts(parsed, session, terminal, controller.signal);
    }
  } catch (error) {
    const interrupted = controller.signal.aborted;
    terminal.finish(interrupted ? "操作已取消。" : errorMessage(error), false);
    process.exitCode = interrupted ? 130 : 1;
  } finally {
    if (session) {
      if (!saveSessionCache(session.cookies)) {
        process.stderr.write("  无法保存更新后的本地会话，下次可能需要重新扫码。\n");
      }
    }
    process.off("SIGINT", cancel);
    process.off("SIGTERM", cancel);
  }
}

function parseCli(argv: string[]): ParsedOptions | HelpRequest {
  let command: Command | undefined;
  let help = false;
  let freshLogin = false;
  const rest: string[] = [];

  for (const arg of argv) {
    if (arg === "--help" || arg === "-h") {
      help = true;
      continue;
    }
    if (arg === "--fresh-login") {
      freshLogin = true;
      continue;
    }
    if (arg === "--no-color") {
      process.env.NO_COLOR = "1";
      continue;
    }
    if (!command) {
      const resolved = resolveCommand(arg);
      if (resolved) {
        command = resolved;
        continue;
      }
    }
    rest.push(arg);
  }

  if (help) return { help: true, command };
  if (!command) {
    if (!argv.length || !rest.length) return { help: true };
    const token = rest.find(item => !item.startsWith("-")) ?? rest[0];
    throw new CliError(`未知命令或参数：${token}`);
  }

  if (command === "lessons") return parseLessonsOptions(rest, freshLogin);
  return parseCountsOptions(rest, freshLogin);
}

function parseLessonsOptions(args: string[], freshLogin: boolean): LessonsOptions {
  const ids: string[] = [];
  const files: string[] = [];
  let format: OutputFormat = "json";
  let out = "output";
  let workers = 3;

  for (let index = 0; index < args.length; index++) {
    const { flag, inline, raw } = splitFlag(args[index]);
    const takeValue = (): string => {
      if (inline !== undefined) {
        if (!inline) throw new CliError(`${flag} 缺少参数值。`);
        return inline;
      }
      const next = args[index + 1];
      if (next === undefined || next.startsWith("--")) throw new CliError(`${flag} 缺少参数值。`);
      index++;
      return next;
    };
    switch (flag) {
      case "--ids":
      case "--lesson-ids":
        appendIds(ids, takeValue(), flag);
        break;
      case "--file":
      case "--ids-file":
        files.push(takeValue());
        break;
      case "--format":
      case "-f":
        format = parseFormat(takeValue());
        break;
      case "--out":
      case "-o":
      case "--output":
      case "--out-dir":
        out = takeValue();
        break;
      case "--workers":
      case "-w": {
        const value = takeValue();
        if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 8) {
          throw new CliError(`--workers 需要 1-8 之间的整数，收到：${value}`);
        }
        workers = Number(value);
        break;
      }
      default:
        if (raw.startsWith("-")) throw new CliError(`未知参数：${raw}`);
        appendIds(ids, raw, "课程 ID");
    }
  }

  for (const file of files) {
    const path = resolve(process.cwd(), file);
    let data: unknown;
    try {
      data = JSON.parse(readFileSync(path, "utf8"));
    } catch (error) {
      throw new CliError(`无法读取课程 ID 文件 ${path}：${errorMessage(error)}`);
    }
    if (!Array.isArray(data)) {
      throw new CliError(`课程 ID 文件 ${path} 的格式应为数组，例如 [1,2,3,4,5]。`);
    }
    for (const item of data) {
      if (typeof item !== "number" && typeof item !== "string") {
        throw new CliError(`课程 ID 文件 ${path} 包含无效条目：${JSON.stringify(item)}`);
      }
      appendIds(ids, String(item), `文件 ${path}`);
    }
  }

  const unique = [...new Set(ids)];
  if (!unique.length) {
    throw new CliError("请通过 --ids 1,2,3 或 --file ids.json 指定至少一个课程 ID。");
  }
  return { command: "lessons", freshLogin, lessonIds: unique, format, out, workers };
}

function parseCountsOptions(args: string[], freshLogin: boolean): CountsOptions {
  let profileId: string | undefined;
  let format: OutputFormat = "json";
  let out: string | undefined;

  for (let index = 0; index < args.length; index++) {
    const { flag, inline, raw } = splitFlag(args[index]);
    const takeValue = (): string => {
      if (inline !== undefined) {
        if (!inline) throw new CliError(`${flag} 缺少参数值。`);
        return inline;
      }
      const next = args[index + 1];
      if (next === undefined || next.startsWith("--")) throw new CliError(`${flag} 缺少参数值。`);
      index++;
      return next;
    };
    switch (flag) {
      case "--profile-id":
      case "--profile":
        profileId = takeValue();
        if (!/^\d+$/.test(profileId)) throw new CliError(`--profile-id 必须是数字，收到：${profileId}`);
        break;
      case "--format":
      case "-f":
        format = parseFormat(takeValue());
        break;
      case "--out":
      case "-o":
      case "--output":
        out = takeValue();
        break;
      default:
        if (raw.startsWith("-")) throw new CliError(`未知参数：${raw}`);
        throw new CliError(`counts 不接受位置参数：${raw}`);
    }
  }
  return { command: "counts", freshLogin, profileId, format, out };
}

function splitFlag(arg: string): { flag: string; inline?: string; raw: string } {
  if (arg.startsWith("--")) {
    const eq = arg.indexOf("=");
    if (eq >= 0) return { flag: arg.slice(0, eq), inline: arg.slice(eq + 1), raw: arg };
  }
  return { flag: arg, raw: arg };
}

function appendIds(target: string[], value: string, source: string): void {
  const parts = value.split(/[,，\s]+/u).map(item => item.trim()).filter(Boolean);
  if (!parts.length) throw new CliError(`${source} 没有有效的课程 ID。`);
  for (const part of parts) {
    if (!/^\d+$/.test(part)) throw new CliError(`${source} 中的课程 ID 必须是数字：${part}`);
    target.push(part);
  }
}

function parseFormat(value: string): OutputFormat {
  const format = value.trim().toLowerCase();
  if (!isOutputFormat(format)) {
    throw new CliError(`不支持的输出格式：${value}（支持 ${outputFormats.join("、")}）`);
  }
  return format;
}

async function runLessons(
  options: LessonsOptions,
  session: HttpsSession,
  terminal: Terminal,
  signal: AbortSignal,
): Promise<void> {
  const started = Date.now();
  const total = options.lessonIds.length;
  const label = "正在获取课程详情";
  const results: Array<LessonInfo | undefined> = new Array(total);
  const failures: Array<{ lessonId: string; message: string }> = [];
  let next = 0;
  let done = 0;
  let lastDetail = `共 ${total} 门`;
  const limitCache = new Map<string, Promise<string>>();
  const stop = new AbortController();
  const crawlSignal = AbortSignal.any([signal, stop.signal]);
  const workerCount = Math.min(options.workers, total);
  const failureThreshold = Math.max(workerCount * 2, 6);
  let consecutiveFailures = 0;
  let fatalMessage: string | undefined;

  terminal.task(label, 0, total, lastDetail);
  const workers = Array.from({ length: workerCount }, async () => {
    while (true) {
      signal.throwIfAborted();
      if (stop.signal.aborted) return;
      const index = next++;
      if (index >= total) return;
      const lessonId = options.lessonIds[index];
      terminal.task(label, done, total, `正在获取 ${lessonId}`);
      try {
        const info = await fetchLessonInfo(session, lessonId, crawlSignal, limitCache);
        results[index] = info;
        lastDetail = `${lessonId} ${info.courseName}`;
        consecutiveFailures = 0;
      } catch (error) {
        if (signal.aborted) throw error;
        if (stop.signal.aborted) return;
        const message = errorMessage(error);
        failures.push({ lessonId, message });
        lastDetail = `${lessonId} 获取失败`;
        if (isFatalLessonError(error)) {
          fatalMessage = `遇到风控或登录失效，已停止爬取：${message}`;
          stop.abort();
          done++;
          terminal.task(label, done, total, lastDetail);
          return;
        }
        consecutiveFailures++;
        if (consecutiveFailures >= failureThreshold) {
          fatalMessage = `连续 ${consecutiveFailures} 门课程获取失败，疑似触发风控或服务异常，已停止爬取：${message}`;
          stop.abort();
          done++;
          terminal.task(label, done, total, lastDetail);
          return;
        }
      }
      done++;
      terminal.task(label, done, total, lastDetail);
    }
  });
  await Promise.all(workers);

  const lessons = results.filter((item): item is LessonInfo => item !== undefined);
  const skipped = total - lessons.length - failures.length;
  const order = new Map(options.lessonIds.map((id, index) => [id, index]));
  failures.sort((a, b) => (order.get(a.lessonId) ?? 0) - (order.get(b.lessonId) ?? 0));

  const outDir = resolve(process.cwd(), options.out);
  const filePath = join(outDir, `lessons-${formatTimestamp(new Date())}.${options.format}`);
  terminal.task("正在写入输出文件", total, total, `${options.format} → ${basename(filePath)}`);
  writeLessonsOutput(filePath, options.format, lessons);

  let failureLogPath: string | undefined;
  if (failures.length) {
    failureLogPath = `${filePath.slice(0, filePath.length - extname(filePath).length)}.failures.json`;
    writeFileSync(failureLogPath, `${JSON.stringify({
      generatedAt: new Date().toISOString(),
      total,
      success: lessons.length,
      failed: failures.length,
      skipped,
      fatal: fatalMessage ?? null,
      failures,
    }, null, 2)}\n`);
  }

  const elapsed = ((Date.now() - started) / 1000).toFixed(1);
  const success = failures.length === 0;
  const details: DetailItem[] = [
    { label: "输出", value: filePath },
    { label: "格式", value: `${options.format} · 成功 ${lessons.length} 条 · 失败 ${failures.length} 条${skipped ? ` · 跳过 ${skipped} 条` : ""}` },
  ];
  if (fatalMessage) details.push({ label: "中止", value: fatalMessage });
  if (failureLogPath) details.push({ label: "日志", value: failureLogPath });
  if (failures.length) {
    const shown = failures.slice(0, 3).map(item => `${item.lessonId}: ${clip(item.message, 60)}`).join("；");
    details.push({ label: "失败", value: failures.length > 3 ? `${shown}；等 ${failures.length} 个` : shown });
  }
  terminal.finish(`${fatalMessage ? "课程详情获取已中止" : success ? "课程详情已获取" : "课程详情部分获取"} · 耗时 ${elapsed}s`, success, details);

  if (lessons.length) {
    const previewRows = lessons.slice(0, 5).map((info) => [
      info.lessonId,
      info.courseSequence || "—",
      info.courseName,
      `${info.enrolled ?? "—"}/${info.capacity ?? "—"}`,
      info.teachers.join("、") || "—",
    ]);
    terminal.showTable(
      "课程预览",
      `前 ${previewRows.length} 条 / 共 ${lessons.length} 条`,
      ["ID", "课程序号", "课程名称", "人数/上限", "教师"],
      previewRows,
      [2, 0, 1, 4, 3],
    );
  }
  if (failures.length) process.exitCode = 1;
}

async function runCounts(
  options: CountsOptions,
  session: HttpsSession,
  terminal: Terminal,
  signal: AbortSignal,
): Promise<void> {
  const started = Date.now();
  terminal.task("正在读取选课轮次", 0, 3, options.profileId ? `指定轮次 ${options.profileId}` : "自动识别");

  let profiles: ElectionProfile[] = [];
  try {
    profiles = await fetchElectionProfiles(session, signal);
  } catch (error) {
    if (signal.aborted) throw error;
    if (!options.profileId) throw error;
  }
  const profileId = options.profileId ?? profiles[0]?.id;
  if (!profileId) {
    throw new CountsError("选课首页没有可用的选课轮次，请使用 --profile-id 手动指定。");
  }
  const profileName = profiles.find(profile => profile.id === profileId)?.name ?? "";

  terminal.task("正在获取实时人数", 1, 3, `轮次 ${profileId}${profileName ? ` · ${profileName}` : ""}`);
  const lessons = await fetchLessonCounts(session, signal, profileId);
  const totals = countTotals(lessons);
  const snapshot: CountsSnapshot = {
    fetchedAt: new Date().toISOString(),
    profileId,
    profileName,
    total: totals.total,
    lessons,
  };

  const filePath = resolveCountsOutputPath(options.out, options.format, new Date());
  terminal.task("正在写入输出文件", 2, 3, `${options.format} → ${basename(filePath)}`);
  writeCountsOutput(filePath, options.format, snapshot);

  const elapsed = ((Date.now() - started) / 1000).toFixed(1);
  terminal.finish(`实时人数已获取 · ${totals.total} 个教学班 · 耗时 ${elapsed}s`, true, [
    { label: "输出", value: filePath },
    { label: "轮次", value: `${profileId}${profileName ? `（${profileName}）` : ""}` },
    { label: "统计", value: `已满 ${totals.full} · 有余量 ${totals.available} · 已选合计 ${totals.enrolledSum} · 容量合计 ${totals.capacitySum}` },
    { label: "格式", value: `${options.format} · ${totals.total} 条` },
  ]);
}

function resolveCountsOutputPath(out: string | undefined, format: OutputFormat, date: Date): string {
  const defaultName = `lesson-counts-${formatTimestamp(date)}.${format}`;
  if (!out) return resolve(process.cwd(), "output", defaultName);
  const candidate = resolve(process.cwd(), out);
  try {
    if (statSync(candidate).isDirectory()) return join(candidate, defaultName);
  } catch {
    // 路径尚未存在，按文件处理。
  }
  if (out.endsWith("/") || out.endsWith("\\")) return join(candidate, defaultName);
  return extname(candidate) ? candidate : `${candidate}.${format}`;
}

function formatTimestamp(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function clip(value: string, maxWidth: number): string {
  return value.length > maxWidth ? `${value.slice(0, maxWidth - 1)}…` : value;
}

function isFatalLessonError(error: unknown): boolean {
  const seen = new Set<unknown>();
  let current: unknown = error;
  while (current instanceof Error && !seen.has(current)) {
    seen.add(current);
    if (current instanceof EamsError && current.fatal) return true;
    current = current.cause;
  }
  return false;
}

function errorMessage(error: unknown): string {
  if (error instanceof CliError || error instanceof LoginError || error instanceof EamsError ||
      error instanceof LessonError || error instanceof CountsError) {
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return String(error);
}

function helpText(command?: Command): string {
  if (command === "lessons") {
    return `用法：
  node main.cjs lessons --ids 1,2,3,4 [选项]
  node main.cjs lessons --file ids.json [选项]
  node main.cjs lessons 1 2 3 4 [选项]

爬取指定课程（教学班）详细信息，优先验证本地登录会话，失效时自动显示微信扫码二维码。
输出文件写入指定目录，文件名为 lessons-<时间>.<格式>。

选项：
  --ids, --lesson-ids <ids>  课程 lesson id，逗号分隔，例如 1,2,3,4
  --file <path>             从 JSON 文件读取 id 数组，格式如 [1,2,3,4,5]
  --format, -f <fmt>        输出格式：json（默认）、jsonl、csv、txt
  --out, -o, --output <dir> 输出目录（默认 ./output）
  --workers, -w <n>         并发请求数 1-8（默认 3）
  --fresh-login             忽略本地会话缓存，重新扫码登录
  --no-color                关闭彩色输出
  -h, --help                显示本帮助

示例：
  node main.cjs lessons --ids 677784,658023 --format json --out ./out
  node main.cjs lessons --file ids.json --format csv --out ./out
  node main.cjs lessons 677784 658023 --format txt --out ./out
`;
  }
  if (command === "counts") {
    return `用法：
  node main.cjs counts [选项]

获取选课系统中全部课程的实时人数信息，优先验证本地登录会话，失效时自动显示微信扫码二维码。

选项：
  --profile-id <id>          选课轮次 id；不填则自动从选课首页选择第一个轮次
  --format, -f <fmt>        输出格式：json（默认）、jsonl、csv、txt
  --out, -o, --output <path> 输出文件路径；若为已存在目录或以 / 结尾，则自动生成文件名
                            默认 ./output/lesson-counts-<时间>.<格式>
  --fresh-login             忽略本地会话缓存，重新扫码登录
  --no-color                关闭彩色输出
  -h, --help                显示本帮助

示例：
  node main.cjs counts
  node main.cjs counts --format csv --out ./out/counts.csv
  node main.cjs counts --profile-id 4194 --out ./out/counts.json
`;
  }
  return `UESTC NoXK · EAMS 选课助手

用法：
  node main.cjs <命令> [选项]
  node main.mjs <命令> [选项]

命令：
  lessons    爬取指定课程（教学班）详细信息
  counts     获取全部课程实时人数信息

通用选项：
  --fresh-login     忽略本地会话缓存，重新扫码登录
  --no-color        关闭彩色输出
  -h, --help        显示帮助

所有命令都会先检查 EAMS 登录状态；未登录时会在终端显示微信扫码二维码。
查看单个命令的选项与示例：node main.cjs <命令> --help
`;
}

await main();
