(() => {
  const L = window.LIST, app = document.getElementById("app");
  const KEY = "biecai:votes";
  const VOTES = ["我踩过", "学到了", "不一定"];
  const REASONS = ["过时了", "看情况", "说错了"];
  let votes = {};
  try { votes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(votes)); } catch {} };

  let tag = null, expanded = false, open = null, run = null;

  const el = (tagName, attrs = {}, ...kids) => {
    const n = document.createElement(tagName);
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== null && v !== undefined) n.setAttribute(k, v);
    }
    n.append(...kids.filter(Boolean));
    return n;
  };
  // 带情境标签的条目只在选中该情境时出现；危险项排最前
  const visible = () => L.items
    .filter(i => !i.tags.length || (tag && i.tags.includes(tag)))
    .sort((a, b) => (b.level === "危险") - (a.level === "危险") || (tag ? b.tags.includes(tag) - a.tags.includes(tag) : 0));
  const level = i => el("span", { class: "level" + (i.level === "危险" ? " danger" : "") }, "代价：" + i.level);

  function voteRow(i) {
    const mine = votes[i.id] || {};
    const set = v => { votes[i.id] = v; save(); render(); };
    const row = el("div", { class: "votes" }, ...VOTES.map(v =>
      el("button", { "aria-pressed": String(mine.v === v), onclick: () => set(mine.v === v ? {} : { v }) }, v)));
    const reasons = mine.v === "不一定" && el("div", { class: "votes" }, ...REASONS.map(r =>
      el("button", { "aria-pressed": String(mine.r === r), onclick: () => set({ v: mine.v, r }) }, r)));
    const note = mine.v && el("p", { class: "why" }, mine.v === "不一定" && !mine.r ? "选一个原因" : "已记录（原型阶段只存在本机）");
    return el("div", {}, row, reasons, note);
  }

  const basis = i => el("div", { class: "why" },
    el("p", {}, "依据：" + i.status + (i.sources.length ? "（以下链接尚未读原文确认）" : "（暂无来源）")),
    ...i.sources.map(s => el("p", {}, el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer" }, s.name))));

  function listView() {
    const items = visible(), shown = expanded ? items : items.slice(0, 7);
    app.append(
      el("h1", {}, L.title, el("br"), "别踩这些坑"),
      el("p", { class: "meta" }, `${items.length} 条 · 编辑整理，待核对 · ${L.updated}`),
      el("div", { class: "chips" }, ...[null, ...L.tags].map(t =>
        el("button", { "aria-pressed": String(tag === t), onclick: () => { tag = t; expanded = false; render(); } }, t || "通用"))),
      el("ol", {}, ...shown.map((i, n) => el("li", {},
        el("span", { class: "num" }, String(n + 1)),
        el("div", {},
          el("button", { class: "dont", "aria-expanded": String(open === i.id), onclick: () => { open = open === i.id ? null : i.id; render(); } }, i.dont),
          level(i),
          el("p", { class: "instead" }, "改成：" + i.instead),
          open === i.id && el("p", { class: "why" }, "后果：" + i.why),
          open === i.id && basis(i),
          open === i.id && voteRow(i))))),
      items.length > shown.length && el("button", { class: "more", onclick: () => { expanded = true; render(); } }, `展开其余 ${items.length - shown.length} 条`),
      el("div", { class: "bar" }, el("button", { class: "primary", onclick: start }, "出发前过一遍"))
    );
  }

  function start() { run = { items: visible().slice(0, 7), at: 0, kept: 0, busy: false }; render(); scrollTo(0, 0); }

  function answer(keep) {
    if (run.busy) return;
    run.busy = true;
    const next = () => { run.at++; run.busy = false; render(); };
    if (!keep) return next();
    run.kept++;
    app.querySelector(".card").classList.add("done");
    navigator.vibrate?.(15);
    const current = run;
    setTimeout(() => { if (run === current) next(); }, 450);
  }

  function runView() {
    const quit = el("button", { onclick: () => { run = null; render(); } }, "返回清单");
    if (run.at >= run.items.length) {
      const skipped = run.items.length - run.kept;
      app.append(el("div", { class: "card" },
        el("h2", {}, run.kept ? `这 ${run.kept} 个坑，你心里有数了。` : "这次没有要记的坑。"),
        el("p", { class: "why" }, skipped ? `另有 ${skipped} 条与你无关。` : "一路顺利。")), quit);
      return;
    }
    const i = run.items[run.at];
    let x = null;
    const card = el("div", { class: "card",
      onpointerdown: e => { x = e.clientX; },
      onpointercancel: () => { x = null; },
      onpointerup: e => { if (x !== null && Math.abs(e.clientX - x) > 70) answer(e.clientX > x); x = null; } },
      el("p", { class: "meta" }, `${run.at + 1} / ${run.items.length}`), level(i),
      el("h2", {}, el("span", { class: "strike" }, i.dont)),
      el("p", {}, "改成：" + i.instead),
      el("p", { class: "why" }, i.why));
    app.append(quit, card,
      el("div", { class: "bar" }, el("div", { class: "actions" },
        el("button", { onclick: () => answer(false) }, "跟我无关"),
        el("button", { class: "primary", onclick: () => answer(true) }, "记住了"))));
  }

  function render() { app.replaceChildren(); run ? runView() : listView(); }
  render();
})();
