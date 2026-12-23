import jpeg from "jpeg-js";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import QRCode from "qrcode";
import stringWidth from "string-width";
import { LoginError, type EamsProfile, type LoginStatus } from "./login.ts";

const output = process.stderr;
const paint = (code: number, value: string) =>
  process.stderr.isTTY && !process.env.NO_COLOR ? `\x1b[${code}m${value}\x1b[0m` : value;
const text: Record<LoginStatus, string> = {
  initializing: "正在打开 EAMS 和统一身份认证",
  restoring: "正在验证本地登录会话",
  "loading-qr": "正在加载微信二维码",
  waiting: "请用微信扫一扫",
  scanned: "已扫码 · 请在手机上确认",
  canceled: "已取消 · 可以重新扫码",
  returning: "微信已确认 · 正在返回 EAMS",
};
const spinner = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
const graphemes = new Intl.Segmenter("zh", { granularity: "grapheme" });

export interface DetailItem {
  label: string;
  value: string;
}

interface TaskState {
  label: string;
  done: number;
  total: number;
  detail?: string;
}

export class Terminal {
  private status = text.initializing;
  private qrLines = 0;
  private frame = 0;
  private timer?: NodeJS.Timeout;
  private taskState?: TaskState;

  constructor() {
    output.write(`\n  ${paint(36, "╭─────────────────╮")}\n`);
    output.write(`  ${paint(36, "│")}   ${paint(1, "UESTC NoXK")}    ${paint(36, "│")}\n`);
    output.write(`  ${paint(36, "╰─────────────────╯")}\n\n`);
  }

  update(status: LoginStatus): void {
    if (status === "returning") this.clearQr();
    this.progress(text[status]);
  }

  progress(message: string): void {
    this.taskState = undefined;
    this.status = message;
    if (output.isTTY) {
      this.startTimer();
      this.draw();
    } else {
      output.write(`  · ${message}\n`);
    }
  }

  task(label: string, done: number, total: number, detail?: string): void {
    const safeTotal = Math.max(0, total);
    const safeDone = Math.max(0, Math.min(done, safeTotal));
    this.taskState = { label, done: safeDone, total: safeTotal, detail };
    if (output.isTTY) {
      this.startTimer();
      this.draw();
    } else {
      output.write(`  · ${label} ${safeDone}/${safeTotal}${detail ? ` · ${detail}` : ""}\n`);
    }
  }

  showQr(image: Buffer): void {
    let pixels: { data: Buffer; width: number; height: number };
    try {
      pixels = image[0] === 0xff && image[1] === 0xd8
        ? jpeg.decode(image, { maxResolutionInMP: 4, maxMemoryUsageInMB: 32 })
        : PNG.sync.read(image);
    } catch (error) {
      throw new LoginError("无法读取微信二维码图像，请重新运行。", { cause: error });
    }
    const decoded = jsQR.default(new Uint8ClampedArray(pixels.data), pixels.width, pixels.height);
    if (!decoded?.data) {
      throw new LoginError("无法识别微信二维码图像，请重新运行。");
    }
    const { modules } = QRCode.create(decoded.data, { errorCorrectionLevel: "M" });
    const width = modules.size + 8;
    const lines = [
      paint(36, `  ╭${"─".repeat(width)}╮`),
    ];
    const isDark = (row: number, col: number) =>
      row >= 0 && row < modules.size && col >= 0 && col < modules.size && modules.get(row, col) === 1;

    for (let row = -4; row < modules.size + 4; row += 2) {
      let line = "";
      let style = "";
      for (let col = -4; col < modules.size + 4; col++) {
        const top = isDark(row, col);
        const bottom = isDark(row + 1, col);
        const nextStyle = `${top ? 30 : 97};${bottom ? 40 : 107}`;
        if (nextStyle !== style) {
          line += `\x1b[${nextStyle}m`;
          style = nextStyle;
        }
        line += "▀";
      }
      lines.push(`  ${paint(36, "│")}${line}\x1b[0m${paint(36, "│")}`);
    }
    lines.push(paint(36, `  ╰${"─".repeat(width)}╯`), "");
    if (output.isTTY && ((output.columns ?? 0) < width + 5 || (output.rows ?? 0) < lines.length + 2)) {
      throw new LoginError(`终端空间不足，请放大到至少 ${width + 5} 列、${lines.length + 2} 行后重试。`);
    }
    if (output.isTTY) {
      output.write(`\r\x1b[2K${lines.join("\n")}\n`);
    } else {
      output.write(`${lines.join("\n")}\n`);
    }
    this.qrLines = lines.length;
  }

  loginDone(resumed: boolean, profile?: EamsProfile): void {
    this.stopActivity();
    output.write(`  ${paint(32, "✓")} ${resumed ? "已恢复 EAMS 登录" : "EAMS 登录成功"}\n`);
    if (profile) {
      output.write(`  ${paint(36, "├─")} ${paint(90, "姓名")}  ${paint(1, profile.name)}\n`);
      output.write(`  ${paint(36, "╰─")} ${paint(90, "学号")}  ${profile.maskedStudentId}\n`);
    }
    output.write("\n");
  }

  finish(message: string, success: boolean, details: DetailItem[] = [], profile?: EamsProfile): void {
    this.stopActivity();
    output.write(`  ${paint(success ? 32 : 31, success ? "✓" : "×")} ${message}\n`);
    const items: DetailItem[] = [...details];
    if (profile) {
      items.push({ label: "姓名", value: paint(1, profile.name) });
      items.push({ label: "学号", value: profile.maskedStudentId });
    }
    items.forEach((item, index) => {
      const branch = index === items.length - 1 ? "╰─" : "├─";
      output.write(`  ${paint(36, branch)} ${paint(90, item.label)}  ${item.value}\n`);
    });
    output.write("\n");
  }

  showTable(
    title: string,
    subtitle: string,
    headings: string[],
    data: string[][],
    columnPriority: number[],
  ): void {
    this.stopActivity();
    output.write(`  ${paint(1, title)}${subtitle ? `  ${paint(90, subtitle)}` : ""}\n`);
    if (!data.length) {
      output.write("  暂无数据。\n\n");
      return;
    }

    const limits = headings.map((heading, col) => Math.max(stringWidth(heading), ...data.map(row => stringWidth(row[col] ?? ""))));
    const borderWidth = headings.length * 3 + 4;
    const budget = Math.max(headings.length * 4, Math.min(104, output.columns ?? 80) - borderWidth);
    const widths = headings.map(heading => Math.min(stringWidth(heading), Math.floor(budget / headings.length)));
    let remaining = budget - widths.reduce((sum, width) => sum + width, 0);
    while (remaining > 0 && widths.some((width, col) => width < limits[col])) {
      for (const col of columnPriority) {
        if (remaining > 0 && widths[col] < limits[col]) {
          widths[col]++;
          remaining--;
        }
      }
    }

    const border = (left: string, middle: string, right: string) =>
      output.write(`  ${paint(36, left + widths.map(width => "─".repeat(width + 2)).join(middle) + right)}\n`);
    const rule = paint(36, "│");
    const renderRow = (row: string[], header = false) => {
      const cells = row.map((value, col) => wrapCell(value ?? "", widths[col]));
      const height = Math.max(...cells.map(lines => lines.length));
      for (let line = 0; line < height; line++) {
        const parts = cells.map((lines, col) => {
          const content = lines[line] ?? "";
          const visible = header ? paint(96, content) : col === 0 ? paint(36, content) : content;
          return ` ${visible}${" ".repeat(widths[col] - stringWidth(content))} `;
        });
        output.write(`  ${rule}${parts.join(rule)}${rule}\n`);
      }
    };

    border("╭", "┬", "╮");
    renderRow(headings, true);
    border("├", "┼", "┤");
    for (const row of data) renderRow(row);
    border("╰", "┴", "╯");
    output.write("\n");
  }

  private startTimer(): void {
    if (this.timer) return;
    output.write("\x1b[?25l");
    this.timer = setInterval(() => {
      this.frame = (this.frame + 1) % spinner.length;
      this.draw();
    }, 90);
  }

  private draw(): void {
    if (this.taskState) this.drawTask(this.taskState);
    else this.drawStatus();
  }

  private drawStatus(): void {
    const columns = output.columns ?? 80;
    const available = Math.max(8, columns - 6);
    const visible = clipWidth(this.status, available);
    output.write(`\r\x1b[2K  ${paint(36, spinner[this.frame])} ${visible}`);
  }

  private drawTask(task: TaskState): void {
    const columns = output.columns ?? 80;
    const totalDigits = String(Math.max(task.total, 1)).length;
    const percent = task.total > 0 ? Math.floor(task.done * 100 / task.total) : 100;
    const barWidth = Math.max(6, Math.min(22, columns - stringWidth(task.label) - 26));
    const filled = task.total > 0 ? Math.min(barWidth, Math.round(task.done * barWidth / task.total)) : barWidth;
    const barPlain = "━".repeat(filled) + "─".repeat(barWidth - filled);
    const counts = `${String(task.done).padStart(totalDigits)}/${task.total}`;
    const percentText = `${String(percent).padStart(3)}%`;
    const bar = `${paint(32, "━".repeat(filled))}${paint(90, "─".repeat(barWidth - filled))}`;
    const prefixPlain = `  ${spinner[this.frame]} ${task.label}  ${barPlain} ${counts} ${percentText}`;
    const prefix = `  ${paint(36, spinner[this.frame])} ${task.label}  ${bar} ${paint(96, counts)} ${paint(96, percentText)}`;
    let detail = "";
    if (task.detail) {
      const space = columns - stringWidth(prefixPlain) - 2;
      if (space >= 4) detail = `  ${paint(90, clipWidth(task.detail, space))}`;
    }
    output.write(`\r\x1b[2K${prefix}${detail}`);
  }

  private stopActivity(): void {
    clearInterval(this.timer);
    this.timer = undefined;
    this.taskState = undefined;
    this.clearQr();
    if (output.isTTY) output.write("\r\x1b[2K\x1b[0m\x1b[?25h");
  }

  private clearQr(): void {
    if (!this.qrLines) return;
    if (output.isTTY) output.write(`\x1b[${this.qrLines}A\r\x1b[J`);
    else output.write("\n");
    this.qrLines = 0;
  }
}

function clipWidth(value: string, maxWidth: number): string {
  if (maxWidth <= 0) return "";
  if (stringWidth(value) <= maxWidth) return value;
  if (maxWidth === 1) return "…";
  let result = "";
  let used = 0;
  for (const { segment } of graphemes.segment(value)) {
    const size = stringWidth(segment);
    if (used + size > maxWidth - 1) break;
    result += segment;
    used += size;
  }
  return `${result}…`;
}

function wrapCell(value: string, width: number): string[] {
  const lines = [];
  let line = "";
  let used = 0;
  for (const { segment } of graphemes.segment(value)) {
    const size = stringWidth(segment);
    if (used + size > width && line) {
      lines.push(line.trimEnd());
      line = "";
      used = 0;
    }
    if (!line && segment === " ") continue;
    line += segment;
    used += size;
  }
  lines.push(line.trimEnd());
  return lines;
}
