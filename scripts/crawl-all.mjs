#!/usr/bin/env node
// 全量爬取：从 counts 输出中提取全部课程 ID，再批量抓取课程详情。
// 用法：node scripts/crawl-all.mjs [--resume] [--refresh] [--counts <file>] [--workers 3] [--format json] [--out output] [--fresh-login]
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const cli = join(root, "main.cjs");

const help = `用法：
  node scripts/crawl-all.mjs [选项]

先运行 counts 获取全部教学班实时人数（或复用已有输出），
再提取所有课程 ID 并运行 lessons 抓取全部课程详情。

选项：
  --resume               读取已有 lessons-*.json，跳过已成功课程，仅抓取剩余课程并合并结果
  --refresh              重新运行 counts 获取最新人数与课程列表
  --counts <file>        指定已有的 lesson-counts-*.json 文件（默认取 output 下最新的）
  --workers, -w <n>      lessons 并发数 1-8（默认 3）
  --format, -f <fmt>     lessons 输出格式：json（默认）、jsonl、csv、txt
  --out, -o <dir>        counts 与 lessons 输出目录（默认 ./output）
  --fresh-login          忽略本地登录会话缓存，重新扫码登录
  --no-color             关闭彩色输出
  -h, --help             显示本帮助

示例：
  node scripts/crawl-all.mjs
  node scripts/crawl-all.mjs --resume --workers 2
  node scripts/crawl-all.mjs --refresh --workers 4
  node scripts/crawl-all.mjs --counts output/lesson-counts-20261223-234124.json
`;

function parseArgs(argv) {
  const options = { resume: false, refresh: false, counts: undefined, workers: "3", format: "json", out: "output", freshLogin: false, noColor: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") { options.help = true; continue; }
    if (arg === "--resume") { options.resume = true; continue; }
    if (arg === "--refresh") { options.refresh = true; continue; }
    if (arg === "--fresh-login") { options.freshLogin = true; continue; }
    if (arg === "--no-color") { options.noColor = true; continue; }
    const [flag, inline] = arg.includes("=") ? [arg.slice(0, arg.indexOf("=")), arg.slice(arg.indexOf("=") + 1)] : [arg, undefined];
    const take = () => {
      if (inline !== undefined) return inline;
      const next = argv[++i];
      if (!next || next.startsWith("--")) throw new Error(`${flag} 缺少参数值。`);
      return next;
    };
    switch (flag) {
      case "--counts": options.counts = take(); break;
      case "--workers": case "-w": options.workers = take(); break;
      case "--format": case "-f": options.format = take(); break;
      case "--out": case "-o": options.out = take(); break;
      default: throw new Error(`未知参数：${arg}`);
    }
  }
  return options;
}

function run(args) {
  const result = spawnSync(process.execPath, [cli, ...args], { stdio: "inherit", cwd: process.cwd() });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

function isLessonsFile(name) {
  return /^lessons-.*\.json$/.test(name) && !name.endsWith(".failures.json");
}

function latestLessonsFile(dir) {
  if (!existsSync(dir)) return undefined;
  const files = readdirSync(dir)
    .filter(isLessonsFile)
    .map(name => join(dir, name))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  return files[0];
}

function latestCountsFile(dir) {
  if (!existsSync(dir)) return undefined;
  const files = readdirSync(dir)
    .filter(name => /^lesson-counts-.*\.json$/.test(name))
    .map(name => join(dir, name))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  return files[0];
}

function timestamp(date) {
  const pad = value => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

let options;
try {
  options = parseArgs(process.argv.slice(2));
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
if (options.help) {
  process.stdout.write(help);
  process.exit(0);
}

const outDir = resolve(process.cwd(), options.out);
const commonFlags = [...(options.freshLogin ? ["--fresh-login"] : []), ...(options.noColor ? ["--no-color"] : [])];

let resumeFile;
let doneIds = new Set();
if (options.resume) {
  if (options.format !== "json") {
    process.stderr.write("--resume 目前仅支持 json 输出格式。\n");
    process.exit(1);
  }
  resumeFile = latestLessonsFile(outDir);
  if (!resumeFile) {
    process.stderr.write(`--resume 找不到已有的 lessons-*.json（目录：${outDir}）。\n`);
    process.exit(1);
  }
  let previous;
  try {
    previous = JSON.parse(readFileSync(resumeFile, "utf8"));
  } catch (error) {
    process.stderr.write(`无法读取续跑文件 ${resumeFile}：${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
  if (!Array.isArray(previous)) {
    process.stderr.write(`续跑文件 ${resumeFile} 格式不是课程数组。\n`);
    process.exit(1);
  }
  doneIds = new Set(previous.map(item => String(item?.lessonId)).filter(id => id !== "undefined"));
  process.stdout.write(`==> 续跑：${resumeFile} 已有 ${doneIds.size} 门课程\n`);
}

if (options.refresh) {
  process.stdout.write("==> 正在获取选课人数与课程列表\n");
  const status = run(["counts", "--format", "json", "--out", outDir, ...commonFlags]);
  if (status !== 0) process.exit(status);
} else if (!options.counts) {
  if (!latestCountsFile(outDir)) {
    process.stdout.write("==> output 下没有 counts 文件，先运行 counts\n");
    const status = run(["counts", "--format", "json", "--out", outDir, ...commonFlags]);
    if (status !== 0) process.exit(status);
  }
}

const countsFile = options.counts ? resolve(process.cwd(), options.counts) : latestCountsFile(outDir);
if (!countsFile || !existsSync(countsFile)) {
  process.stderr.write(`找不到 counts 文件：${countsFile ?? "(未找到)"}\n`);
  process.exit(1);
}

const snapshot = JSON.parse(readFileSync(countsFile, "utf8"));
const lessons = snapshot?.lessons;
if (!lessons || typeof lessons !== "object" || Array.isArray(lessons)) {
  process.stderr.write(`counts 文件 ${countsFile} 缺少 lessons 数据。\n`);
  process.exit(1);
}
const ids = Object.keys(lessons);
if (!ids.length) {
  process.stderr.write(`counts 文件 ${countsFile} 中没有课程 ID。\n`);
  process.exit(1);
}

const remainingIds = options.resume ? ids.filter(id => !doneIds.has(id)) : ids;
if (options.resume && remainingIds.length === 0) {
  process.stdout.write(`==> 全部 ${ids.length} 门课程已抓取完成，无需续跑。\n`);
  process.exit(0);
}

const idsFile = join(outDir, `lesson-ids-${timestamp(new Date())}.json`);
writeFileSync(idsFile, `${JSON.stringify(remainingIds, null, 2)}\n`);
process.stdout.write(`==> 待抓取 ${remainingIds.length}/${ids.length} 门课程，ID 列表已写入 ${idsFile}\n`);
process.stdout.write(`==> 开始抓取课程详情（并发 ${options.workers}）\n`);
const beforeLessons = new Set(existsSync(outDir) ? readdirSync(outDir).filter(isLessonsFile) : []);
const lessonsStatus = run(["lessons", "--file", idsFile, "--workers", options.workers, "--format", options.format, "--out", outDir, ...commonFlags]);

if (options.resume) {
  const created = existsSync(outDir) ? readdirSync(outDir).filter(name => isLessonsFile(name) && !beforeLessons.has(name)) : [];
  const newFile = created
    .map(name => join(outDir, name))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
  if (!newFile) {
    process.stderr.write("==> 未找到本次抓取生成的结果文件，无法合并续跑进度。\n");
    process.exit(lessonsStatus !== 0 ? lessonsStatus : 1);
  }
  let latest;
  try {
    latest = JSON.parse(readFileSync(newFile, "utf8"));
  } catch (error) {
    process.stderr.write(`==> 无法读取本次结果 ${newFile}：${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(lessonsStatus !== 0 ? lessonsStatus : 1);
  }
  const merged = new Map();
  for (const item of JSON.parse(readFileSync(resumeFile, "utf8"))) merged.set(String(item.lessonId), item);
  if (Array.isArray(latest)) for (const item of latest) merged.set(String(item.lessonId), item);
  const ordered = ids.map(id => merged.get(id)).filter(Boolean);
  writeFileSync(newFile, `${JSON.stringify(ordered, null, 2)}\n`);
  process.stdout.write(`==> 已合并续跑结果：${ordered.length}/${ids.length} 门课程写入 ${newFile}\n`);
}

if (lessonsStatus !== 0) process.exit(lessonsStatus);
