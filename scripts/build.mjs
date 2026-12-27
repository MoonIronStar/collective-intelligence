// 生成每个清单的静态页（给搜索收录和分享链接用）、离线缓存脚本和站点地图。
// 改了 data/、app.js、style.css 之后运行 `npm run build`，并把生成结果一起提交。
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { loadData, DATA_FILES } from "./load-data.mjs";

export const SITE = "https://moonironstar.github.io/collective-intelligence/";
const root = new URL("../", import.meta.url);
const read = f => readFileSync(new URL(f, root), "utf8");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function page(BC, l) {
  const shell = read("index.html");
  const tagOf = i => i.region === "all" ? "" : " · 适用：" + BC.regions.find(r => r.id === i.region).name;
  const desc = `${l.title}别踩这些坑：${l.items.filter(i => i.region === l.items[0].region).slice(0, 3).map(i => i.dont).join("；")}`;
  const body = `<h1>${esc(l.title)}<br>别踩这些坑</h1>
<p class="meta">${l.items.length} 条 · 编辑整理，对照来源原文，未经人工审核 · ${l.updated} 更新</p>
<ol>
${l.items.map((i, n) => `<li><span class="num">${n + 1}</span><div><h2>${esc(i.dont)}</h2><p class="level">代价：${esc(i.level)}${i.tags.map(t => " · " + esc(t)).join("")}${esc(tagOf(i))}</p><p>改成：${esc(i.instead)}</p><p class="why">后果：${esc(i.why)}</p><p class="why">来源：${i.src.map(id => `<a href="${esc(BC.sources[id].url)}" rel="noopener noreferrer">${esc(BC.sources[id].name)}</a>`).join("；")}</p></div></li>`).join("\n")}
</ol>
<p><a href="index.html">回首页</a></p>`;
  return shell
    .replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="../">`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(desc)}">\n<meta property="og:title" content="${esc(l.title)} · 别踩">\n<meta property="og:description" content="${esc(desc)}">\n<link rel="canonical" href="${SITE}l/${l.id}.html">`)
    .replace(/<title>.*<\/title>/, `<title>${esc(l.title)}注意事项 · 别踩</title>`)
    .replace("<body>", `<body data-list="${l.id}">`)
    .replace(/<main id="app">.*<\/main>/, () => `<main id="app">\n${body}\n</main>`);
}

export function outputs() {
  const BC = loadData(root);
  const out = {};
  for (const l of BC.lists) out[`l/${l.id}.html`] = page(BC, l);
  const assets = ["index.html", "style.css", "app.js", "vendor/qrcode.js", ...DATA_FILES, "manifest.webmanifest", "icon.svg", ...Object.keys(out)];
  const hash = createHash("sha256");
  for (const a of assets) hash.update(a).update(out[a] ?? read(a));
  out["sw.js"] = `// 由 scripts/build.mjs 生成，请勿手改
const CACHE = "biecai-${hash.digest("hex").slice(0, 12)}";
const ASSETS = ${JSON.stringify(["./", ...assets])};
${read("scripts/sw-body.js")}`;
  out["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["", ...BC.lists.map(l => `l/${l.id}.html`)].map(p => `<url><loc>${SITE}${p}</loc></url>`).join("\n")}
</urlset>
`;
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(new URL("l/", root), { recursive: true });
  const out = outputs();
  for (const f of readdirSync(new URL("l/", root))) if (!out["l/" + f]) rmSync(new URL("l/" + f, root));
  for (const [f, text] of Object.entries(out)) writeFileSync(new URL(f, root), text);
  console.log(`写入 ${Object.keys(out).length} 个文件`);
}
