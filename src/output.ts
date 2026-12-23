import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { CountsSnapshot, LessonCount, LessonInfo, OutputFormat } from "./types.ts";

const lessonColumns = [
  "lessonId",
  "courseSequence",
  "semester",
  "courseCode",
  "courseName",
  "credits",
  "category",
  "department",
  "campus",
  "language",
  "listed",
  "examMode",
  "teachers",
  "capacity",
  "enrolled",
  "limits",
  "totalHours",
  "weeklyHours",
  "weeks",
  "startWeek",
  "endWeek",
  "weekCount",
  "scheduleNotes",
  "electiveNotes",
  "textbookTitle",
  "textbookIsbn",
  "textbookAuthor",
  "textbookPublisher",
  "syllabus",
  "url",
  "fetchedAt",
] as const;

const countColumns = ["lessonId", "sc", "lc", "coc", "ac", "bc", "cc"] as const;

export function writeLessonsOutput(filePath: string, format: OutputFormat, records: LessonInfo[]): void {
  const content = formatLessons(format, records);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, "utf8");
}

export function writeCountsOutput(filePath: string, format: OutputFormat, snapshot: CountsSnapshot): void {
  const content = formatCounts(format, snapshot);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, "utf8");
}

function formatLessons(format: OutputFormat, records: LessonInfo[]): string {
  switch (format) {
    case "json":
      return `${JSON.stringify(records, null, 2)}\n`;
    case "jsonl":
      return records.map((record) => JSON.stringify(record)).join("\n") + (records.length ? "\n" : "");
    case "csv": {
      const lines = [csvLine(lessonColumns)];
      for (const record of records) {
        const teachers = record.teachers.join("、");
        const limits = record.limits
          .map((limit) => `${limit.name}${limit.relation ? ` ${limit.relation}` : ""}: ${limit.value}`)
          .join(" | ");
        const textbookField = (key: "title" | "isbn" | "author" | "publisher") =>
          record.textbooks.map((book) => book[key]).filter(Boolean).join(" | ");
        lines.push(csvLine([
          record.lessonId,
          record.courseSequence,
          record.semester,
          record.courseCode,
          record.courseName,
          record.credits ?? "",
          record.category,
          record.department,
          record.campus,
          record.language,
          record.listed,
          record.examMode,
          teachers,
          record.capacity ?? "",
          record.enrolled ?? "",
          limits,
          record.totalHours ?? "",
          record.weeklyHours ?? "",
          record.weeks,
          record.startWeek ?? "",
          record.endWeek ?? "",
          record.weekCount ?? "",
          record.scheduleNotes,
          record.electiveNotes,
          textbookField("title"),
          textbookField("isbn"),
          textbookField("author"),
          textbookField("publisher"),
          record.syllabus,
          record.url,
          record.fetchedAt,
        ]));
      }
      return `\uFEFF${lines.join("\n")}\n`;
    }
    case "txt":
      return records.map(formatLessonText).join("\n") + (records.length ? "\n" : "");
  }
}

function formatLessonText(record: LessonInfo): string {
  const line = (label: string, value: string | number | null | undefined) =>
    value === null || value === undefined || value === "" ? null : `  ${label}: ${value}`;
  const lines: Array<string | null> = [
    `===== [${record.lessonId}] ${record.courseName} =====`,
    line("课程序号", record.courseSequence),
    line("学期", record.semester),
    line("课程代码", record.courseCode),
    line("课程名称", record.courseName),
    line("学分", record.credits),
    line("课程类别", record.category),
    line("开课院系", record.department),
    line("校区", record.campus),
    line("授课语言", record.language),
    line("挂牌", record.listed),
    line("考核方式", record.examMode),
    line("教师", record.teachers.join("、")),
    line("人数上限", record.capacity),
    line("实际人数", record.enrolled),
    line("总课时", record.totalHours),
    line("周课时", record.weeklyHours),
    line("起止周", record.weeks),
    line("起始周", record.startWeek),
    line("结束周", record.endWeek),
    line("周数", record.weekCount),
    line("排课备注", record.scheduleNotes),
    line("选课备注", record.electiveNotes),
    line("课程教学大纲", record.syllabus),
    line("详情地址", record.url),
    line("抓取时间", record.fetchedAt),
  ];
  if (record.limits.length) {
    lines.push("  限制条件:");
    for (const limit of record.limits) {
      lines.push(`    - ${limit.name}${limit.relation ? ` ${limit.relation}` : ""}: ${limit.value || "（无）"}`);
    }
  }
  if (record.textbooks.length) {
    lines.push("  教材信息:");
    for (const book of record.textbooks) {
      lines.push(`    - ${book.title || "（未命名教材）"}`);
      if (book.isbn) lines.push(`      ISBN: ${book.isbn}`);
      if (book.author) lines.push(`      作者: ${book.author}`);
      if (book.publisher) lines.push(`      出版社: ${book.publisher}`);
    }
  }
  return lines.filter((item): item is string => item !== null).join("\n");
}

function formatCounts(format: OutputFormat, snapshot: CountsSnapshot): string {
  const entries = Object.entries(snapshot.lessons);
  switch (format) {
    case "json":
      return `${JSON.stringify(snapshot, null, 2)}\n`;
    case "jsonl":
      return entries
        .map(([lessonId, count]) => JSON.stringify({ lessonId, ...count }))
        .join("\n") + (entries.length ? "\n" : "");
    case "csv": {
      const lines = [csvLine(countColumns)];
      for (const [lessonId, count] of entries) {
        lines.push(csvLine([lessonId, count.sc, count.lc, count.coc, count.ac, count.bc, count.cc]));
      }
      return `\uFEFF${lines.join("\n")}\n`;
    }
    case "txt": {
      const lines = [
        `# 抓取时间: ${snapshot.fetchedAt}`,
        `# 选课轮次: ${snapshot.profileId}${snapshot.profileName ? ` ${snapshot.profileName}` : ""}`,
        `# 条目数量: ${snapshot.total}`,
        `# 字段: sc=当前人数 lc=人数上限 coc=跨院系上限 ac/bc/cc=A/B/C平台人数`,
        "lessonId\tsc\tlc\tcoc\tac\tbc\tcc",
        ...entries.map(([lessonId, count]) =>
          [lessonId, count.sc, count.lc, count.coc, count.ac, count.bc, count.cc].join("\t")),
      ];
      return `${lines.join("\n")}\n`;
    }
  }
}

function csvLine(values: readonly (string | number)[]): string {
  return values.map(csvCell).join(",");
}

function csvCell(value: string | number): string {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function countTotals(lessons: Record<string, LessonCount>): {
  total: number;
  full: number;
  available: number;
  enrolledSum: number;
  capacitySum: number;
} {
  let full = 0;
  let available = 0;
  let enrolledSum = 0;
  let capacitySum = 0;
  for (const count of Object.values(lessons)) {
    if (count.lc > 0 && count.sc >= count.lc) full++;
    else available++;
    enrolledSum += count.sc;
    capacitySum += count.lc;
  }
  return { total: Object.keys(lessons).length, full, available, enrolledSum, capacitySum };
}
