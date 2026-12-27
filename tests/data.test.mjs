import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { loadData } from "../scripts/load-data.mjs";
import { outputs } from "../scripts/build.mjs";

const BC = loadData();
const items = BC.lists.flatMap(l => l.items.map(i => ({ ...i, list: l.id })));
const len = s => [...s].length;
const unique = (xs, what) => assert.deepEqual(xs.filter((x, i) => xs.indexOf(x) !== i), [], what + " 重复");
const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && new Date(d).toISOString().startsWith(d);

test("清单字段齐全、ID 唯一", () => {
  unique(BC.lists.map(l => l.id), "清单 ID");
  unique(BC.lists.map(l => l.title), "清单名");
  for (const l of BC.lists) {
    assert.match(l.id, /^[a-z][a-z0-9]*$/, l.id);
    assert.ok(BC.scenes.some(s => s.id === l.scene), l.id + " 场景");
    assert.ok(l.title && l.keywords && isDate(l.updated), l.id + " 字段");
    assert.ok(l.items.length >= 2, l.id + " 至少 2 条");
    assert.ok(l.items.some(i => !i.tags.length), l.id + " 需要有通用条目");
  }
});

test("条目字段齐全、字数合规、ID 唯一", () => {
  unique(items.map(i => i.list + "." + i.id), "条目 ID");
  unique(items.map(i => i.dont), "标题");
  for (const i of items) {
    const at = i.list + "." + i.id;
    for (const f of ["id", "level", "dont", "why", "instead", "status"]) assert.ok(typeof i[f] === "string" && i[f].trim(), `${at} 缺 ${f}`);
    assert.match(i.id, /^[a-z0-9]+$/, at);
    assert.ok(["费时", "花钱", "伤身", "危险"].includes(i.level), at + " 代价等级");
    assert.ok(len(i.dont) <= 20, `${at} 标题 ${len(i.dont)} 字`);
    assert.ok(len(i.why) <= 45, `${at} 后果 ${len(i.why)} 字`);
    assert.ok(len(i.instead) <= 45, `${at} 改法 ${len(i.instead)} 字`);
    assert.ok(Array.isArray(i.tags) && Array.isArray(i.src), at);
    assert.ok(!("votes" in i) && !("count" in i), at + " 不允许预填票数");
  }
});

test("已核对必有来源和日期；健康与安全类必须已核对", () => {
  for (const i of items) {
    const at = i.list + "." + i.id;
    assert.ok(["已核对", "待核对"].includes(i.status), at);
    for (const s of i.src) assert.ok(BC.sources[s], `${at} 引用了不存在的来源 ${s}`);
    if (i.status === "已核对") {
      assert.ok(i.src.length > 0, at + " 没有来源");
      assert.ok(isDate(i.checked), at + " 没有核对日期");
    }
    if (["伤身", "危险"].includes(i.level)) assert.equal(i.status, "已核对", at);
  }
});

test("页面上每一条都有权威来源；只有媒体来源的放在待换区", () => {
  const ok = i => i.src.some(k => ["官方", "专业机构"].includes(BC.sources[k].kind));
  for (const i of items) assert.ok(ok(i), i.list + "." + i.id);
  for (const i of BC.pending) if (i.status === "待换来源") assert.ok(!ok(i), i.list + "." + i.id);
});

test("地区标记合法；澳洲清单整张标为澳洲", () => {
  const ids = BC.regions.map(r => r.id);
  for (const i of items) assert.ok(ids.includes(i.region), i.list + "." + i.id);
  for (const l of BC.lists) if (l.id.startsWith("au")) assert.ok(l.items.every(i => i.region === "au"), l.id);
  for (const id of ["rail", "drive", "tour"]) assert.ok(BC.lists.find(l => l.id === id).items.every(i => i.region === "cn"), id);
});

test("来源齐全且都被使用", () => {
  const used = new Set([...items, ...BC.pending].flatMap(i => i.src));
  for (const [id, s] of Object.entries(BC.sources)) {
    assert.ok(used.has(id), "没人用的来源 " + id);
    assert.ok(["官方", "专业机构", "媒体"].includes(s.kind), id);
    assert.ok(s.name, id);
    assert.match(s.url, /^https?:\/\/[\w.-]+\//, id);
  }
});

test("页面文案不声称经过人工审核", () => {
  for (const f of ["index.html", "app.js", "README.md", ...BC.lists.map(l => `l/${l.id}.html`)]) {
    const text = readFileSync(new URL("../" + f, import.meta.url), "utf8");
    assert.doesNotMatch(text.replace(/(未经|没有经过|未做|不是|不代表)人工(审核|核对)/g, ""), /(已|经过|经)人工(审核|核对)/, f);
  }
});

test("生成文件与数据一致（改完请 npm run build）", () => {
  const out = outputs();
  for (const [f, text] of Object.entries(out)) {
    const url = new URL("../" + f, import.meta.url);
    assert.ok(existsSync(url), f);
    assert.equal(readFileSync(url, "utf8"), text, f + " 过期");
  }
  assert.equal(readdirSync(new URL("../l/", import.meta.url)).length, BC.lists.length);
});
