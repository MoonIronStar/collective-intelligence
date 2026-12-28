import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { serve } from "./server.mjs";
import { loadData } from "../scripts/load-data.mjs";

const require = createRequire(import.meta.url);
// 优先用项目里装的 playwright，没有就用全局的
function playwright() {
  try { return require("playwright"); }
  catch { return require(execSync("npm root -g").toString().trim() + "/playwright"); }
}
const { chromium, devices } = playwright();
const BC = loadData();
// 网站按设备时区猜默认地区；测试固定用 UTC，结果不随跑测试的机器变。要测地区的用例自己覆盖 timezoneId
const PHONE = { ...devices["iPhone 13"], timezoneId: "UTC" };
const NARROW = { ...PHONE, viewport: { width: 320, height: 568 } };
let server, base, browser;
before(async () => { ({ server, url: base } = await serve()); browser = await chromium.launch(); });
after(async () => { await browser?.close(); server?.close(); });

// 每个用例独立上下文；结束时要求控制台零错误零警告
async function withPage(opts, fn) {
  const { init, ...ctxOpts } = opts;
  const context = await browser.newContext({ ...PHONE, ...ctxOpts });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const errors = [];
  context.on("console", m => { if (["error", "warning"].includes(m.type())) errors.push(m.text()); });
  context.on("weberror", e => errors.push(String(e.error())));
  context.on("requestfailed", r => errors.push("请求失败 " + r.url() + " " + r.failure()?.errorText));
  context.on("response", r => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
  try { await fn(page, context); assert.deepEqual(errors, [], "控制台应当零错误"); }
  finally { await context.close(); }
}
const noOverflow = async page => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "页面横向溢出：" + page.url());
const h1 = page => page.locator("h1").first().innerText();
const card = page => page.locator(".card .meta").innerText();

async function swipe(page, context, dx, dy = 0) {
  const box = await page.locator(".card").boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let n = 1; n <= 8; n++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + dx * n / 8, y: y + dy * n / 8 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

test("首页：场景分类、清单入口、不显示任何票数", () => withPage({}, async page => {
  await page.goto(base);
  for (const s of BC.scenes.filter(x => BC.lists.some(l => l.scene === x.id && l.items.some(i => i.region === "all")))) await page.getByRole("heading", { name: s.name, exact: true }).waitFor();
  assert.equal(await page.locator(".rows a").count(), BC.lists.filter(l => l.items.some(i => i.region === "all")).length);
  assert.doesNotMatch(await page.locator("body").innerText(), /\d+\s*人|票/);
  await noOverflow(page);
}));

test("搜索：找到清单和坑，点进去定位到那一条", () => withPage({}, async page => {
  await page.goto(base);
  await page.getByRole("searchbox").fill("充电宝");
  await page.getByRole("link", { name: /别把充电宝放进托运行李/ }).click();
  await page.getByText("后果：").waitFor();
  assert.match(await h1(page), /坐飞机/);
  await page.getByText(/依据：已对照来源原文/).waitFor();
}));

test("搜不到：许愿只存本机，明说不会自动提交", () => withPage({}, async page => {
  await page.goto(base);
  await page.getByRole("searchbox").fill("装修房子");
  await page.getByText("还没人整理过").waitFor();
  await page.getByText("不会自动提交").waitFor();
  await page.getByRole("button", { name: "记下这个愿望" }).click();
  await page.getByRole("button", { name: "已记在本机" }).waitFor();
  assert.equal(await page.getByRole("searchbox").inputValue(), "装修房子");
  const d = await page.evaluate(() => JSON.parse(localStorage.getItem("biecai:drafts")));
  assert.equal(d[0].kind, "wish");
}));

test("清单页：危险排最前、默认最多 7 条、展开、情境筛选", () => withPage({}, async page => {
  const flight = BC.lists.find(l => l.id === "flight");
  const shown = flight.items.filter(i => i.region === "all");
  const count = () => page.locator("ol > li").count();
  const expand = async () => { const b = page.getByRole("button", { name: /展开其余/ }); if (await b.count()) await b.click(); };
  await page.goto(base + "#/list/flight");
  const general = shown.filter(i => !i.tags.length).length;
  assert.equal(await count(), Math.min(7, general));
  assert.match(await page.locator("ol > li").first().innerText(), /危险/);
  await expand();
  assert.equal(await count(), general);
  await page.getByRole("button", { name: "带娃" }).click();
  await expand();
  assert.equal(await count(), general + shown.filter(i => i.tags.includes("带娃")).length);
}));

test("三种表态：记录、选原因、撤销、刷新后保留", () => withPage({}, async page => {
  await page.goto(base + "#/list/flight/powerbank");
  const item = page.locator("#item-powerbank");
  const btn = name => item.getByRole("button", { name, exact: true });
  await btn("我踩过").click();
  assert.equal(await btn("我踩过").getAttribute("aria-pressed"), "true");
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "我踩过", "重绘后焦点不丢");
  await btn("不一定").click();
  await item.getByText("选一个原因").waitFor();
  await btn("过时了").click();
  await item.getByText("已记录").waitFor();
  await page.reload();
  assert.equal(await btn("过时了").getAttribute("aria-pressed"), "true");
  await btn("不一定").click();
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("biecai:votes"))), {});
}));

test("过一遍：触摸右划记住、左划无关、短划和竖划不算", () => withPage({}, async (page, context) => {
  await page.goto(base + "#/list/flight");
  await page.getByRole("button", { name: /出发前过一遍/ }).click();
  assert.equal(await card(page), "1 / 7");
  await swipe(page, context, 40);
  await swipe(page, context, 0, -150);
  assert.equal(await card(page), "1 / 7");
  await swipe(page, context, 150);
  await page.getByText("2 / 7").waitFor();
  await swipe(page, context, -150);
  await page.getByText("3 / 7").waitFor();
  for (let n = 3; n <= 7; n++) {
    await page.getByRole("button", { name: "记住了" }).click();
    if (n < 7) await page.getByText(`${n + 1} / 7`).waitFor();
  }
  await page.getByText("这 6 个坑，你心里有数了。").waitFor();
  await page.getByText("另有 1 条与你无关。").waitFor();
  await page.getByRole("button", { name: "存成图片" }).click();
  await page.locator("canvas").waitFor();
}));

test("过一遍：连点只算一次、键盘可操作、浏览器后退回清单", () => withPage({}, async page => {
  await page.goto(base + "#/list/foodsafe");
  await page.getByRole("button", { name: /开火前过一遍/ }).click();
  const total = BC.lists.find(l => l.id === "foodsafe").items.length;
  await page.getByText(`1 / ${total}`).waitFor();
  await page.evaluate(() => { const b = document.querySelector('[data-key="keep"]'); b.click(); b.click(); });
  await page.getByText(`2 / ${total}`).waitFor();
  await page.waitForTimeout(600);
  assert.equal(await card(page), `2 / ${total}`);
  await page.keyboard.press("ArrowLeft");
  await page.getByText(`3 / ${total}`).waitFor();
  await page.goBack();
  await page.getByRole("button", { name: /开火前过一遍/ }).waitFor();
}));

test("投坑：相似提示、我也踩过、存本机、导出、删除", () => withPage({ acceptDownloads: true }, async page => {
  await page.goto(base + "#/list/flight");
  await page.getByRole("link", { name: "我踩过别的坑" }).click();
  await page.getByText("不会自动提交").waitFor();
  await page.getByRole("button", { name: "记下来" }).click();
  await page.getByText("先写一句").waitFor();
  await page.getByLabel("一句话").fill("充电宝放进托运行李被拦了");
  await page.locator("#similar").getByText("别把充电宝放进托运行李").waitFor();
  await page.getByRole("button", { name: "我也踩过" }).first().click();
  assert.ok(Object.values(await page.evaluate(() => JSON.parse(localStorage.getItem("biecai:votes")))).some(v => v.v === "我踩过"));
  await page.getByText("补充后果和改法").click();
  await page.getByLabel("后果").fill("耽误半小时");
  await page.getByRole("button", { name: "记下来" }).click();
  await page.getByText("还没有提交给任何人").waitFor();
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "下载文本" }).click()]);
  const text = readFileSync(await download.path(), "utf8");
  assert.match(text, /充电宝放进托运行李被拦了[\s\S]*清单：坐飞机[\s\S]*后果：耽误半小时/);
  await page.reload();
  await page.getByText("我记下的（1）").waitFor();
  await page.getByRole("button", { name: /^删除/ }).click();
  assert.equal(await page.getByText("我记下的").count(), 0);
}));

test("用户输入按纯文本显示，不会变成 HTML", () => withPage({}, async page => {
  await page.goto(base + "#/submit");
  await page.getByLabel("一句话").fill('<img src=x onerror="window.pwned=1">');
  await page.getByRole("button", { name: "记下来" }).click();
  await page.getByText("<img src=x").first().waitFor();
  assert.equal(await page.evaluate(() => window.pwned), undefined);
  assert.equal(await page.locator("main img").count(), 0);
}));

test("分享图：竖版、可下载、二维码指向本清单", () => withPage({ acceptDownloads: true }, async page => {
  await page.goto(base + "#/list/tennisbasic");
  await page.getByRole("button", { name: "分享" }).click();
  await page.addScriptTag({ path: require.resolve("jsqr") });
  const img = await page.locator("canvas").evaluate(c => ({ w: c.width, h: c.height, qr: window.jsQR(c.getContext("2d").getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data }));
  assert.ok(img.h > img.w);
  assert.equal(img.qr, base + "l/tennisbasic.html");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "保存图片" }).click()]);
  assert.equal(readFileSync(await download.path()).subarray(1, 4).toString(), "PNG");
}));

test("每张清单的静态页：能打开、有标题和条目；禁用脚本也可读", async () => {
  await withPage({}, async page => {
    for (const l of BC.lists) {
      await page.goto(`${base}l/${l.id}.html`);
      assert.match(await h1(page), new RegExp(l.title), l.id);
      assert.ok(await page.locator("ol > li").count() > 0, l.id);
      await noOverflow(page);
    }
    await page.getByRole("link", { name: /^‹/ }).click();
    await page.getByRole("searchbox").waitFor();
  });
  await withPage({ javaScriptEnabled: false }, async page => {
    await page.goto(base + "l/flight.html");
    await page.getByRole("heading", { name: "别把充电宝放进托运行李" }).waitFor();
  });
});

test("320px 窄屏：各页面不横向溢出，按钮够大", () => withPage(NARROW, async page => {
  for (const hash of ["", "#/list/flight/powerbank", "#/list/flight/run", "#/submit"]) {
    await page.goto(base + hash);
    await noOverflow(page);
    const small = await page.evaluate(() => [...document.querySelectorAll("button, input, textarea, nav a")]
      .filter(e => e.offsetParent || e.closest(".bar")).filter(e => e.getBoundingClientRect().height < 43.5).map(e => e.textContent || e.tagName));
    assert.deepEqual(small, [], hash + " 点击区域太小");
  }
  await page.goto(base + "#/list/flight");
  await page.getByRole("button", { name: "分享" }).click();
  await noOverflow(page);
}));

const contrast = (a, b) => {
  const lum = c => { const [r, g, bl] = c.match(/\d+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * bl; };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + .05) / (y + .05);
};
for (const scheme of ["light", "dark"]) {
  test(`${scheme} 模式：文字对比度达到 WCAG AA`, () => withPage({ colorScheme: scheme }, async page => {
    await page.goto(base + "#/list/flight/powerbank");
    const c = await page.evaluate(() => {
      const probe = v => { const e = document.createElement("i"); e.style.color = `var(${v})`; document.body.append(e); const r = getComputedStyle(e).color; e.remove(); return r; };
      return Object.fromEntries(["--bg", "--ink", "--quiet", "--red", "--on-red"].map(v => [v, probe(v)]));
    });
    for (const [fg, bg] of [["--ink", "--bg"], ["--quiet", "--bg"], ["--red", "--bg"], ["--on-red", "--red"]])
      assert.ok(contrast(c[fg], c[bg]) >= 4.5, `${fg} / ${bg} = ${contrast(c[fg], c[bg]).toFixed(2)}`);
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    assert.equal(bg, c["--bg"]);
  }));
}

test("尊重“减少动态效果”", () => withPage({ reducedMotion: "reduce" }, async page => {
  await page.goto(base + "#/list/flight/run");
  assert.equal(await page.locator(".strike").evaluate(e => getComputedStyle(e).transitionDuration), "0s");
}));

test("localStorage 不可用：照常能看能表态能记，并说明不会保存", () => withPage({
  init: () => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("denied", "SecurityError"); } })
}, async page => {
  await page.goto(base);
  await page.getByText("不允许本机存储").waitFor();
  await page.goto(base + "#/list/flight/powerbank");
  await page.locator("#item-powerbank").getByRole("button", { name: "学到了" }).click();
  await page.getByText("本次打开有效").waitFor();
  await page.goto(base + "#/submit");
  await page.getByLabel("一句话").fill("测试一条");
  await page.getByRole("button", { name: "记下来" }).click();
  await page.getByText("浏览器不允许保存").waitFor();
  await page.getByText("我记下的（1）").waitFor();
}));

test("本机存了损坏的数据也能打开", () => withPage({
  init: () => { localStorage.setItem("biecai:votes", "{oops"); localStorage.setItem("biecai:drafts", '{"a":1}'); }
}, async page => {
  await page.goto(base + "#/list/flight/powerbank");
  await page.locator("#item-powerbank").getByRole("button", { name: "学到了" }).click();
  await page.goto(base + "#/submit");
  await page.getByRole("heading", { name: "你在哪件事上吃过亏？" }).waitFor();
}));

test("不存在的清单给出回首页入口", () => withPage({}, async page => {
  await page.goto(base + "#/list/nope");
  await page.getByRole("link", { name: "回首页" }).click();
  await page.getByRole("searchbox").waitFor();
}));

test("离线可看：缓存好后断网，首页、清单和静态页都能打开", async () => {
  const context = await browser.newContext(PHONE);
  const page = await context.newPage();
  const errors = [];
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", e => errors.push(e.message));
  try {
    await page.goto(base);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    await page.getByRole("searchbox").waitFor();
    await page.getByRole("link", { name: /打网球/ }).first().click();
    await page.getByRole("button", { name: /开练前过一遍/ }).waitFor();
    await page.goto(base + "l/rail.html");
    assert.match(await h1(page), /坐火车/);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});

test("直接双击打开 index.html（file://）也能用", () => withPage({}, async page => {
  await page.goto(pathToFileURL(fileURLToPath(new URL("../index.html", import.meta.url))).href + "#/list/flight");
  await page.getByRole("button", { name: "分享" }).click();
  await page.locator("canvas").waitFor();
  assert.equal(await page.getByRole("button", { name: "复制链接" }).count(), 0);
}));

test("任何页面都不把空值写成文字", () => withPage({}, async page => {
  const check = async hash => {
    await page.goto(base + hash);
    await page.locator("h1, .card").first().waitFor();
    assert.doesNotMatch(await page.locator("body").innerText(), /(^|\n)\s*(null|undefined|false|NaN)|\[object /, hash);
  };
  await check("#/");
  await check("#/submit");
  await check("#/nope");
  for (const l of BC.lists) {
    await check("#/list/" + l.id);
    await check("#/list/" + l.id + "/run");
    await check("#/submit?list=" + l.id);
  }
}));

// ---- 地区 ----
const at = timezoneId => ({ timezoneId });
const visibleTitles = page => page.locator("ol .dont").allInnerTexts();

test("地区：按时区猜默认值，可切换并记住，内容不混用", () => withPage(at("Australia/Melbourne"), async page => {
  await page.goto(base);
  const chip = name => page.getByRole("group", { name: "你在哪里" }).getByRole("button", { name, exact: true });
  assert.equal(await chip("澳洲").getAttribute("aria-pressed"), "true");
  await page.getByRole("link", { name: /入境澳洲/ }).first().waitFor();
  assert.equal(await page.getByRole("link", { name: /坐火车/ }).count(), 0);
  await chip("中国大陆").click();
  await page.getByRole("link", { name: /坐火车/ }).first().waitFor();
  assert.equal(await page.getByRole("link", { name: /入境澳洲/ }).count(), 0);
  await page.reload();
  assert.equal(await chip("中国大陆").getAttribute("aria-pressed"), "true");
  await chip("通用").click();
  assert.equal(await page.getByRole("link", { name: /坐火车|入境澳洲/ }).count(), 0);
}));

test("地区：国内液体和 3C 规定不出现在澳洲版", () => withPage(at("Australia/Sydney"), async page => {
  await page.goto(base + "#/list/flight");
  const more = page.getByRole("button", { name: /展开其余/ });
  if (await more.count()) await more.click();
  const titles = (await visibleTitles(page)).join();
  assert.doesNotMatch(titles, /3C|国内航班/);
  assert.match(titles, /充电宝放进托运/);
}));

test("地区：分享链接带地区，打开后按链接显示", () => withPage(at("Asia/Shanghai"), async page => {
  await page.goto(base + "l/flight.html?r=au");
  await page.getByText("通用 + 澳洲").waitFor();
  await page.getByRole("button", { name: "分享" }).click();
  await page.addScriptTag({ path: require.resolve("jsqr") });
  const qr = await page.locator("canvas").evaluate(c => window.jsQR(c.getContext("2d").getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data);
  assert.equal(qr, base + "l/flight.html?r=au");
}));

test("地区：打开别的地区的清单会自动切过去", () => withPage(at("Asia/Shanghai"), async page => {
  await page.goto(base + "#/list/aurent");
  await page.getByText("通用 + 澳洲").waitFor();
}));

test("地区：每张清单在其地区里能走完过一遍", () => withPage({}, async page => {
  for (const l of BC.lists) {
    await page.goto(`${base}#/list/${l.id}/run`);
    await page.getByRole("button", { name: "记住了" }).waitFor();
    await noOverflow(page);
  }
}));
