## NoXK

> 电子科技大学 EAMS 选课助手喵

一个带登录门禁（微信扫码 / 本地会话复用）和终端 TUI 的 EAMS 命令行工具。每次执行业务命令前都会先检查 EAMS 登录状态，本地会话无效时自动展示微信二维码。

### 快速开始

```bash
npm install
npm run build

# 爬取指定课程详情（支持 --ids 或 --file）
node main.cjs lessons --ids 677784,658023 --format json --out ./out

# 从 JSON 文件读取 id 数组，如 [677784, 658023]
node main.cjs lessons --file ids.json --format csv --out ./out

# 获取全部课程实时人数信息
node main.cjs counts --out ./out/counts.json
```

也可以使用 `node main.mjs ...` 或 `npm start -- ...`。`main.cjs` 只是兼容包装入口，实际入口是构建后的 `main.mjs`。

### 命令

#### `lessons`

爬取指定课程（教学班）详细信息，输出文件为 `<out>/lessons-<时间>.<格式>`。

| 选项 | 说明 |
| --- | --- |
| `--ids, --lesson-ids <ids>` | 课程 lesson id，逗号分隔，如 `1,2,3,4` |
| `--file <path>` | 从 JSON 文件读取 id 数组，格式 `[1,2,3,4,5]` |
| `--format, -f <fmt>` | `json`（默认）、`jsonl`、`csv`、`txt` |
| `--out, -o, --output <dir>` | 输出目录，默认 `./output` |
| `--workers, -w <n>` | 并发请求数 1-8，默认 3 |

位置参数也可以直接写 id：`node main.cjs lessons 677784 658023`。

#### `counts`

获取全部课程实时人数信息（`sc/lc/coc/ac/bc/cc`）。

| 选项 | 说明 |
| --- | --- |
| `--profile-id <id>` | 选课轮次 id；不填自动从选课首页选择第一个轮次 |
| `--format, -f <fmt>` | `json`（默认）、`jsonl`、`csv`、`txt` |
| `--out, -o, --output <path>` | 输出文件；若为已存在目录或 `/` 结尾则自动生成文件名。默认 `./output/lesson-counts-<时间>.<格式>` |

### 通用选项

| 选项 | 说明 |
| --- | --- |
| `--fresh-login` | 忽略本地会话缓存，重新微信扫码登录 |
| `--no-color` | 关闭彩色输出 |
| `-h, --help` | 显示帮助，`node main.cjs lessons --help` 查看子命令帮助 |

所有命令都会先经过统一的登录检查：优先验证 `.eams-session.json` 中的本地会话，有效则直接复用，失效或缺失时展示微信二维码等待扫码。会话缓存和导出目录已列入 `.gitignore`。

### 目录结构

- `src/login.ts`、`src/https-session.ts`、`src/session-cache.ts`、`vendor/rs-core.cjs`：来自 nopj 的 EAMS 登录、瑞数动态验证求解与会话缓存
- `src/auth.ts`：统一登录门禁
- `src/terminal.ts`：TUI（二维码、旋转状态、进度条、表格与结果摘要）
- `src/lessons.ts`：课程详情抓取与解析（含限制条件 AJAX 补全）
- `src/counts.ts`：选课轮次识别与实时人数抓取
- `src/output.ts`：`json` / `jsonl` / `csv` / `txt` 输出
- `src/main.ts`：CLI 参数解析与命令调度
