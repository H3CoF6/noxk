export interface LessonLimit {
  name: string;
  relation: string;
  value: string;
}

export interface LessonTextbook {
  title: string;
  isbn: string;
  author: string;
  publisher: string;
}

export interface LessonInfo {
  lessonId: string;
  courseSequence: string;
  semester: string;
  courseCode: string;
  courseName: string;
  credits: number | null;
  category: string;
  department: string;
  campus: string;
  language: string;
  listed: string;
  examMode: string;
  teachers: string[];
  capacity: number | null;
  enrolled: number | null;
  limits: LessonLimit[];
  totalHours: number | null;
  weeklyHours: number | null;
  weeks: string;
  startWeek: number | null;
  endWeek: number | null;
  weekCount: number | null;
  scheduleNotes: string;
  electiveNotes: string;
  textbooks: LessonTextbook[];
  syllabus: string;
  url: string;
  fetchedAt: string;
}

export interface LessonCount {
  sc: number;
  lc: number;
  coc: number;
  ac: number;
  bc: number;
  cc: number;
}

export interface CountsSnapshot {
  fetchedAt: string;
  profileId: string;
  profileName: string;
  total: number;
  lessons: Record<string, LessonCount>;
}

export interface ElectionProfile {
  id: string;
  name: string;
}

export type OutputFormat = "json" | "jsonl" | "csv" | "txt";

export const outputFormats: readonly OutputFormat[] = ["json", "jsonl", "csv", "txt"];

export function isOutputFormat(value: string): value is OutputFormat {
  return (outputFormats as readonly string[]).includes(value);
}
