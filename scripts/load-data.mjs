import { readFileSync } from "node:fs";
import vm from "node:vm";

export const DATA_FILES = ["data/core.js", "data/travel.js", "data/kitchen.js", "data/sport.js", "data/au.js", "data/basics.js", "data/daily.js"];
export function loadData(root = new URL("../", import.meta.url)) {
  const ctx = {};
  vm.createContext(ctx);
  for (const f of DATA_FILES) vm.runInContext(readFileSync(new URL(f, root), "utf8"), ctx, { filename: f });
  // 转成本进程的普通对象，方便断言
  return JSON.parse(JSON.stringify(ctx.BC));
}
