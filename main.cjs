#!/usr/bin/env node
// 兼容 `node main.cjs ...` 的入口；实际实现位于构建产物 main.mjs。
import("./main.mjs").catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
