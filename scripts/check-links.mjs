// 逐个请求来源链接。用 curl 以便沿用系统代理设置。
// 结果分三类：可达、失效（站点返回错误）、无法判断（连不上，可能是本机网络限制）。
// 只有“失效”会让命令以非零退出。
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { loadData } from "./load-data.mjs";

const run = promisify(execFile);
const sources = Object.values(loadData().sources);
const results = [];
const queue = [...sources];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let s; (s = queue.shift());) {
    let code = "000";
    try {
      const r = await run("curl", ["-sS", "-L", "-m", "40", "-o", "/dev/null", "-w", "%{http_code}", "-A", "Mozilla/5.0 (compatible; link-check)", s.url]);
      code = r.stdout.trim();
    } catch (e) { code = (e.stdout || "").trim() || "000"; }
    results.push([code, s.url]);
  }
}));
const ok = results.filter(([c]) => c.startsWith("2"));
const unknown = results.filter(([c]) => c === "000");
const bad = results.filter(r => !ok.includes(r) && !unknown.includes(r));
for (const [c, u] of bad) console.log("失效", c, u);
for (const [, u] of unknown) console.log("无法判断", u);
console.log(`共 ${results.length} 个来源链接：可达 ${ok.length}，失效 ${bad.length}，无法判断 ${unknown.length}`);
process.exit(bad.length ? 1 : 0);
