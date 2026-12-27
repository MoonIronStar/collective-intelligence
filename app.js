(() => {
  const BC = window.BC, app = document.getElementById("app");
  const VOTES = ["我踩过", "学到了", "不一定"];
  const REASONS = ["过时了", "看情况", "说错了"];
  const MAX_DRAFT = 60;

  // ---- 本机存储：不可用时退回内存，并在界面上说明 ----
  let storageOk = true;
  const memory = {};
  const load = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { storageOk = false; return key in memory ? memory[key] : fallback; }
  };
  const store = (key, value) => {
    memory[key] = value;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { storageOk = false; }
  };
  const isObj = x => x && typeof x === "object" && !Array.isArray(x);
  try { localStorage.setItem("biecai:probe", "1"); localStorage.removeItem("biecai:probe"); } catch { storageOk = false; }
  let votes = load("biecai:votes", {}); if (!isObj(votes)) votes = {};
  let drafts = load("biecai:drafts", []); if (!Array.isArray(drafts)) drafts = [];

  // ---- 地区：只显示“通用 + 所选地区”，不同地区的规定不混在一起 ----
  const isRegion = r => BC.regions.some(x => x.id === r);
  function guessRegion() {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (zone.startsWith("Australia/")) return "au";
    if (["Asia/Shanghai", "Asia/Chongqing", "Asia/Harbin", "Asia/Urumqi"].includes(zone)) return "cn";
    return "all";
  }
  let region = load("biecai:region", null); if (!isRegion(region)) region = guessRegion();
  const setRegion = r => { region = r; store("biecai:region", r); };
  const regionName = id => BC.regions.find(r => r.id === id).name;
  const inRegion = i => i.region === "all" || i.region === region;
  const lists = () => BC.lists.map(l => ({ ...l, items: l.items.filter(inRegion) })).filter(l => l.items.length);
  const listById = id => lists().find(l => l.id === id);
  const sceneById = id => BC.scenes.find(s => s.id === id);
  const key = (l, i) => l.id + "." + i.id;

  // ---- DOM ----
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
    return n;
  };
  // 原生 append 会把 null 写成文字，页面内容一律经这里挂载
  const mount = (...kids) => app.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  const link = (href, text, cls) => el("a", { href, class: cls }, text);
  const levelTag = i => el("span", { class: "level" + (i.level === "危险" ? " danger" : "") }, "代价：" + i.level);

  // ---- 状态 ----
  const state = { list: null, tag: null, expanded: false, open: null, run: null, share: false, query: "", draft: { text: "", why: "", instead: "" } };
  let lastHash = null;

  function route() {
    const hash = location.hash || (document.body.dataset.list ? "#/list/" + document.body.dataset.list : "#/");
    const [path, qs] = hash.slice(1).split("?");
    const parts = path.split("/").filter(Boolean);
    return { hash, parts, params: new URLSearchParams(qs || "") };
  }
  const go = h => { location.hash = h; };

  // 危险项排最前；带情境标签的条目只在选中该情境时出现，且排在同级前面
  const visible = (l, tag) => l.items
    .filter(i => !i.tags.length || (tag && i.tags.includes(tag)))
    .sort((a, b) => (b.level === "危险") - (a.level === "危险") || (tag ? b.tags.includes(tag) - a.tags.includes(tag) : 0));
  const tagsOf = l => [...new Set(l.items.flatMap(i => i.tags))];

  // ---- 搜索 ----
  const norm = s => s.toLowerCase().replace(/\s+/g, "");
  function search(q) {
    const n = norm(q);
    if (!n) return { lists: [], items: [] };
    const hits = lists().filter(l => norm(l.title + l.keywords).includes(n) || n.includes(norm(l.title)));
    const items = [];
    for (const l of lists()) for (const i of l.items) if (norm(i.dont + i.why + i.instead).includes(n)) items.push([l, i]);
    return { lists: hits, items };
  }
  const grams = s => { const t = norm(s).replace(/[，。、别不要了的]/g, ""); const g = new Set(); for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2)); return g; };
  function similar(text) {
    const g = grams(text);
    if (!g.size) return [];
    const scored = [];
    for (const l of lists()) for (const i of l.items) {
      const h = grams(l.title + i.dont + i.why);
      let hit = 0; for (const x of g) if (h.has(x)) hit++;
      if (hit >= Math.min(2, g.size)) scored.push([hit, l, i]);
    }
    return scored.sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, l, i]) => [l, i]);
  }

  function addDraft(d) {
    drafts.push({ ...d, at: new Date().toISOString().slice(0, 10) });
    store("biecai:drafts", drafts);
  }

  // ---- 首页 ----
  function seasons(now = new Date()) {
    const d = now.toISOString().slice(0, 10), m = now.getUTCMonth() + 1, out = [];
    if (d <= "2027-02-23") out.push(["春节出行（春节是 2027 年 2 月 6 日）", ["rail", "flight", "drive"]]);
    if (region === "au") { if (m >= 12 || m <= 3) out.push(["澳洲夏天", ["aubeach", "ausun"]]); }
    else if (m >= 11 || m <= 2) out.push(["冰雪季", ["ski", "ice", "winterswim"]]);
    if (m === 1) out.push(["一月网球季", ["tennis"]]);
    return out;
  }
  const listLink = l => el("li", {}, el("a", { href: "#/list/" + l.id, class: "row" }, el("span", {}, l.title), el("span", { class: "meta" }, l.items.length + " 条")));
  const itemLink = ([l, i]) => el("li", {}, el("a", { href: `#/list/${l.id}/${i.id}`, class: "row" }, el("span", {}, i.dont), el("span", { class: "meta" }, l.title)));

  function homeBody() {
    const q = state.query.trim();
    if (q) {
      const r = search(q);
      if (!r.lists.length && !r.items.length) {
        const wished = drafts.some(d => d.kind === "wish" && d.text === q);
        return [el("div", { class: "empty" },
          el("p", {}, "还没人整理过。要不要许个愿？"),
          el("button", { "data-key": "wish", disabled: wished, onclick: () => { addDraft({ kind: "wish", text: q.slice(0, MAX_DRAFT) }); render(); } }, wished ? "已记在本机" : "记下这个愿望"),
          el("p", { class: "why" }, "本站没有服务器，愿望只存在你的设备上，不会自动提交。"),
          link("#/submit", "查看和导出我记下的内容"))];
      }
      return [
        r.lists.length ? el("section", {}, el("h2", {}, "清单"), el("ul", { class: "rows" }, r.lists.map(listLink))) : null,
        r.items.length ? el("section", {}, el("h2", {}, `相关的坑（${r.items.length}）`), el("ul", { class: "rows" }, r.items.slice(0, 20).map(itemLink))) : null
      ];
    }
    const all = lists();
    return [
      seasons().map(([name, ids]) => [name, ids.map(listById).filter(Boolean)]).filter(([, ls]) => ls.length)
        .map(([name, ls]) => el("section", { class: "season" }, el("h2", {}, name),
          el("div", { class: "chips" }, ls.map(l => link("#/list/" + l.id, l.title, "chip"))))),
      BC.scenes.map(s => [s, all.filter(l => l.scene === s.id)]).filter(([, ls]) => ls.length)
        .map(([s, ls]) => el("section", {}, el("h2", {}, s.name), el("ul", { class: "rows" }, ls.map(listLink))))
    ];
  }

  function homeView() {
    const results = el("div", { id: "results", "aria-live": "polite" });
    const fill = () => results.replaceChildren(...homeBody().flat().filter(Boolean));
    const input = el("input", { type: "search", "data-key": "search", "aria-label": "搜索清单和坑", placeholder: "你接下来要做什么？", value: state.query, enterkeyhint: "search", oninput: e => { state.query = e.target.value; fill(); } });
    fill();
    mount(
      el("h1", { tabindex: "-1" }, "别踩"),
      el("p", { class: "meta" }, "做一件事之前，花 30 秒看看别人栽在哪。"),
      el("div", { class: "chips", role: "group", "aria-label": "你在哪里" }, BC.regions.map(r =>
        el("button", { "data-key": "region" + r.id, "aria-pressed": String(region === r.id), onclick: () => { setRegion(r.id); state.list = null; render(); } }, r.name))),
      input, results,
      el("footer", {},
        el("p", {}, link("#/submit", "我踩过一个坑")),
        el("p", { class: "why" }, "内容为编辑整理：由 AI 起草并对照所列来源原文，未经人工审核。规定会变，出发或操作前以承运方、场地和产品说明为准；不构成医疗建议。"),
        storageOk ? null : el("p", { class: "why" }, "当前浏览器不允许本机存储，你的表态和记录关掉页面就会丢失。")));
    document.title = "别踩 · 避坑清单";
  }

  // ---- 清单页 ----
  function voteRow(k) {
    const mine = isObj(votes[k]) ? votes[k] : {};
    const set = v => { if (v.v) votes[k] = v; else delete votes[k]; store("biecai:votes", votes); render(); };
    return el("div", {},
      el("div", { class: "votes", role: "group", "aria-label": "你的表态" }, VOTES.map(v =>
        el("button", { "data-key": k + v, "aria-pressed": String(mine.v === v), onclick: () => set(mine.v === v ? {} : { v }) }, v))),
      mine.v === "不一定" ? el("div", { class: "votes", role: "group", "aria-label": "原因" }, REASONS.map(r =>
        el("button", { "data-key": k + r, "aria-pressed": String(mine.r === r), onclick: () => set({ v: mine.v, r }) }, r))) : null,
      el("p", { class: "why", role: "status" }, !mine.v ? "" : mine.v === "不一定" && !mine.r ? "选一个原因" : storageOk ? "已记录（只存在本机，再点一次撤销）" : "已记录（本次打开有效）"));
  }

  const basis = i => el("div", { class: "why" },
    el("p", {}, i.status === "已核对" && i.checked ? `依据：已对照来源原文（${i.checked}，未经人工审核）` : "依据：待核对"),
    el("ul", { class: "sources" }, i.src.map(id => BC.sources[id]).filter(Boolean).map(s =>
      el("li", {}, s.kind + "｜", el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer" }, s.name)))));

  function listView(l) {
    const scene = sceneById(l.scene), tags = tagsOf(l);
    const items = visible(l, state.tag);
    const openIndex = items.findIndex(i => i.id === state.open);
    const shown = state.expanded || openIndex >= 7 ? items : items.slice(0, 7);
    mount(
      el("nav", { class: "top" }, link("#/", "‹ " + scene.name), el("button", { "data-key": "share", "aria-expanded": String(state.share), onclick: () => { state.share = !state.share; render(); } }, "分享")),
      el("h1", { tabindex: "-1" }, l.title, el("br"), "别踩这些坑"),
      el("p", { class: "meta" }, `${items.length} 条 · ${region === "all" ? "通用" : "通用 + " + regionName(region)} · 编辑整理，等你验证 · ${l.updated} 更新`),
      state.share ? sharePanel(l) : null,
      tags.length ? el("div", { class: "chips", role: "group", "aria-label": "按情境筛选" }, [null, ...tags].map(t =>
        el("button", { "data-key": "tag" + t, "aria-pressed": String(state.tag === t), onclick: () => { state.tag = t; state.expanded = false; state.open = null; render(); } }, t || "通用"))) : null,
      el("ol", {}, shown.map((i, n) => el("li", { id: "item-" + i.id },
        el("span", { class: "num", "aria-hidden": "true" }, String(n + 1)),
        el("div", {},
          el("button", { class: "dont", "data-key": i.id, "aria-expanded": String(state.open === i.id), onclick: () => { state.open = state.open === i.id ? null : i.id; render(); } }, i.dont),
          levelTag(i), i.tags.map(t => el("span", { class: "level" }, " · " + t)),
          el("p", { class: "instead" }, "改成：" + i.instead),
          state.open === i.id ? [el("p", { class: "why" }, "后果：" + i.why), basis(i), voteRow(key(l, i))] : null)))),
      items.length > shown.length ? el("button", { class: "more", "data-key": "more", onclick: () => { state.expanded = true; render(); } }, `展开其余 ${items.length - shown.length} 条`) : null,
      el("p", { class: "more" }, link("#/submit?list=" + l.id, "我踩过别的坑")),
      el("div", { class: "bar" }, el("button", { class: "primary", "data-key": "start", onclick: () => go(`#/list/${l.id}/run`) }, `${scene.action} · 约 30 秒`)));
    document.title = `${l.title} · 别踩`;
  }

  // ---- 分享图 ----
  const pageUrl = l => /^https?:$/.test(location.protocol) ? new URL(`l/${l.id}.html${region === "all" ? "" : "?r=" + region}`, document.baseURI).href : null;

  function wrap(ctx, text, width) {
    const lines = [""];
    for (const ch of text) {
      if (ctx.measureText(lines[lines.length - 1] + ch).width > width && !"，。、；：）”".includes(ch)) lines.push("");
      lines[lines.length - 1] += ch;
    }
    return lines;
  }

  function drawShare(l, tag) {
    const W = 1080, H = 1620, P = 80;
    const c = el("canvas", { width: W, height: H, role: "img", "aria-label": `分享图：${l.title}，前 5 条` });
    const x = c.getContext("2d");
    const serif = '"Songti SC","Noto Serif CJK SC",Georgia,serif', sans = '-apple-system,"PingFang SC","Noto Sans CJK SC",sans-serif';
    x.fillStyle = "#faf6ef"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#23201c"; x.textBaseline = "top";
    x.font = `bold 76px ${serif}`; x.fillText(l.title, P, 80);
    x.fillText("别踩这些坑", P, 176);
    let y = 310;
    visible(l, tag).slice(0, 5).forEach((i, n) => {
      x.fillStyle = "#e4dccd"; x.fillRect(P, y - 22, W - 2 * P, 2);
      x.fillStyle = "#6f675c"; x.font = `52px ${serif}`; x.fillText(String(n + 1), P, y);
      x.fillStyle = "#23201c"; x.font = `bold 40px ${sans}`;
      for (const line of wrap(x, i.dont, W - 2 * P - 80)) { x.fillText(line, P + 80, y); y += 54; }
      x.fillStyle = "#6f675c"; x.font = `32px ${sans}`;
      for (const line of wrap(x, "改成：" + i.instead, W - 2 * P - 80)) { x.fillText(line, P + 80, y + 4); y += 44; }
      y += 52;
    });
    const url = pageUrl(l);
    if (url && window.qrcode) {
      const qr = window.qrcode(0, "M"); qr.addData(url); qr.make();
      const n = qr.getModuleCount(), cell = Math.floor(240 / (n + 8)), size = cell * (n + 8), ox = W - P - size, oy = H - 60 - size;
      x.fillStyle = "#fff"; x.fillRect(ox, oy, size, size);
      x.fillStyle = "#000";
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qr.isDark(r, k)) x.fillRect(ox + (k + 4) * cell, oy + (r + 4) * cell, cell, cell);
    }
    x.fillStyle = "#b93a24"; x.font = `bold 44px ${serif}`; x.fillText("别踩", P, H - 210);
    x.fillStyle = "#6f675c"; x.font = `28px ${sans}`;
    x.fillText(`适用：${region === "all" ? "通用" : "通用 + " + regionName(region)} · 未经人工审核`, P, H - 140);
    x.fillText(`更新于 ${l.updated}，规定以最新公告为准`, P, H - 96);
    return c;
  }

  function sharePanel(l) {
    const canvas = drawShare(l, state.tag), url = pageUrl(l);
    const note = el("p", { class: "why", role: "status" });
    const save = el("button", { "data-key": "save", onclick: () => canvas.toBlob(blob => {
      if (!blob) { note.textContent = "生成失败，请长按或截图保存。"; return; }
      const a = el("a", { href: URL.createObjectURL(blob), download: `别踩-${l.title}.png` });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }) }, "保存图片");
    const copy = url ? el("button", { "data-key": "copy", onclick: async () => {
      try { await navigator.clipboard.writeText(url); note.textContent = "链接已复制"; } catch { note.textContent = "复制不了，请手动复制：" + url; }
    } }, "复制链接") : null;
    return el("section", { class: "share", "aria-label": "分享" }, canvas, el("div", { class: "votes" }, save, copy), note);
  }

  // ---- 出发前模式 ----
  function newRun(l) { return { list: l.id, items: visible(l, state.tag).slice(0, 7), at: 0, kept: 0, busy: false }; }

  function answer(keep) {
    const run = state.run;
    if (!run || run.busy || run.at >= run.items.length) return;
    run.busy = true;
    const next = () => { if (state.run !== run) return; run.at++; run.busy = false; render(); };
    if (!keep) return next();
    run.kept++;
    app.querySelector(".card").classList.add("done");
    navigator.vibrate?.(15);
    setTimeout(next, 450);
  }

  function runView(l) {
    const run = state.run;
    const quit = link("#/list/" + l.id, "‹ 返回清单");
    document.title = `过一遍 · ${l.title} · 别踩`;
    if (run.at >= run.items.length) {
      const skipped = run.items.length - run.kept;
      mount(el("nav", { class: "top" }, quit),
        el("div", { class: "card" },
          el("h1", { tabindex: "-1" }, run.kept ? `这 ${run.kept} 个坑，你心里有数了。` : "这次没有要记的坑。"),
          el("p", { class: "why" }, skipped ? `另有 ${skipped} 条与你无关。` : "一路顺利。"),
          el("p", { class: "why" }, "回来之后，踩到新坑了吗？"),
          el("p", {}, link("#/submit?list=" + l.id, "记一个新坑"))),
        el("div", { class: "bar" }, el("button", { class: "primary", "data-key": "endshare", onclick: () => { state.share = true; go("#/list/" + l.id); } }, "存成图片")));
      return;
    }
    const i = run.items[run.at];
    let from = null;
    const card = el("div", { class: "card swipe", tabindex: "-1",
      onpointerdown: e => { from = [e.clientX, e.clientY]; },
      onpointercancel: () => { from = null; },
      onpointerup: e => {
        if (!from) return;
        const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)) answer(dx > 0);
      } },
      el("p", { class: "meta" }, `${run.at + 1} / ${run.items.length}`), levelTag(i),
      el("h1", {}, el("span", { class: "strike" }, i.dont)),
      el("p", {}, "改成：" + i.instead),
      el("p", { class: "why" }, i.why));
    mount(el("nav", { class: "top" }, quit), card,
      el("p", { class: "why center" }, "右划记住，左划无关"),
      el("div", { class: "bar" }, el("div", { class: "actions" },
        el("button", { "data-key": "skip", onclick: () => answer(false) }, "跟我无关"),
        el("button", { class: "primary", "data-key": "keep", onclick: () => answer(true) }, "记住了"))));
  }

  // ---- 投坑 ----
  const draftText = d => d.kind === "wish" ? `[想要的清单] ${d.text}` :
    [`[新坑] ${d.text}`, d.list && listById(d.list) ? `清单：${listById(d.list).title}` : "", d.why ? `后果：${d.why}` : "", d.instead ? `改成：${d.instead}` : ""].filter(Boolean).join("\n");
  const exportText = () => "别踩投稿（" + drafts.length + " 条）\n\n" + drafts.map(draftText).join("\n\n");

  function submitView(params) {
    const l = listById(params.get("list"));
    const d = state.draft;
    const sim = el("div", { id: "similar", "aria-live": "polite" });
    const fillSim = () => {
      const found = similar(d.text);
      sim.replaceChildren(...(found.length ? [el("p", { class: "why" }, "是不是这几条？"), el("ul", { class: "rows" }, found.map(([sl, i]) => {
        const k = key(sl, i), done = votes[k]?.v === "我踩过";
        return el("li", { class: "row" }, el("a", { href: `#/list/${sl.id}/${i.id}` }, i.dont),
          el("button", { "data-key": "me" + k, "aria-pressed": String(done), onclick: () => { if (done) delete votes[k]; else votes[k] = { v: "我踩过" }; store("biecai:votes", votes); fillSim(); } }, "我也踩过"));
      }))] : []));
    };
    const field = (name, label, rows) => el("label", {}, label, el("textarea", { rows, maxlength: MAX_DRAFT, "data-key": name, oninput: e => { d[name] = e.target.value; if (name === "text") { fillSim(); msg.textContent = ""; } } }, d[name]));
    const msg = el("p", { class: "why", role: "status" });
    const list = el("div", {});
    const fillList = () => list.replaceChildren(...(drafts.length ? [
      el("h2", {}, `我记下的（${drafts.length}）`),
      el("ul", { class: "rows" }, drafts.map((x, n) => el("li", { class: "row" }, el("span", { class: "pre" }, draftText(x)),
        el("button", { "aria-label": "删除：" + x.text, onclick: () => { drafts.splice(n, 1); store("biecai:drafts", drafts); fillList(); } }, "删除")))),
      el("div", { class: "votes" },
        el("button", { onclick: async () => {
          try { await navigator.clipboard.writeText(exportText()); msg.textContent = "已复制，可以发给邀请你试用的人。"; }
          catch { msg.textContent = "复制不了，请用“下载文本”。"; }
        } }, "复制全部"),
        el("button", { onclick: () => {
          const a = el("a", { href: URL.createObjectURL(new Blob([exportText()], { type: "text/plain;charset=utf-8" })), download: "别踩投稿.txt" });
          document.body.append(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        } }, "下载文本"))
    ] : []));
    const submit = () => {
      const text = d.text.trim();
      if (!text) { msg.textContent = "先写一句你吃过的亏。"; return; }
      addDraft({ kind: "pit", text, why: d.why.trim(), instead: d.instead.trim(), list: l ? l.id : null });
      state.draft = { text: "", why: "", instead: "" };
      render();
      app.querySelector("[role=status]").textContent = storageOk ? "记下了（只在本机，还没有提交给任何人）。" : "记下了，但浏览器不允许保存，请现在就复制或下载。";
    };
    fillSim(); fillList();
    mount(
      el("nav", { class: "top" }, link(l ? "#/list/" + l.id : "#/", "‹ 返回")),
      el("h1", { tabindex: "-1" }, "你在哪件事上吃过亏？"),
      el("p", { class: "why" }, "本站没有服务器：写下的内容只存在你的设备上，不会自动提交。想让别人看到，请复制或下载后发给邀请你试用的人。别写姓名、电话等个人信息。"),
      msg,
      field("text", "一句话（必填）", 2), sim,
      el("details", {}, el("summary", {}, "补充后果和改法（可不填）"), field("why", "后果", 2), field("instead", "改成这样", 2)),
      el("button", { class: "primary", "data-key": "submit", onclick: submit }, "记下来"),
      list);
    document.title = "投一个坑 · 别踩";
  }

  function notFound() {
    mount(el("h1", { tabindex: "-1" }, "没有这张清单"), el("p", {}, link("#/", "回首页")));
  }

  function render() {
    const focused = document.activeElement?.dataset?.key;
    const r = route(), [page, id, sub] = r.parts;
    const changed = r.hash !== lastHash;
    if (changed) {
      // 打开的清单或条目不属于当前地区时，切到它所在的地区
      const full = page === "list" ? BC.lists.find(l => l.id === id) : null;
      if (full) {
        const wanted = sub && full.items.find(i => i.id === sub);
        if (wanted && !inRegion(wanted)) setRegion(wanted.region);
        else if (!full.items.some(inRegion)) setRegion(full.items[0].region);
      }
      const l = page === "list" ? listById(id) : null;
      if (l) {
        if (state.list !== l.id) Object.assign(state, { list: l.id, tag: null, expanded: false, open: null, share: false, run: null });
        if (sub === "run") { state.share = false; state.run = newRun(l); }
        else {
          state.run = null;
          if (sub) {
            const item = l.items.find(i => i.id === sub);
            if (item) { state.open = item.id; state.tag = item.tags[0] || null; }
          }
        }
      }
    }
    lastHash = r.hash;
    app.replaceChildren();
    if (!page) homeView();
    else if (page === "submit") submitView(r.params);
    else if (page === "list" && listById(id)) (sub === "run" ? runView : listView)(listById(id));
    else notFound();

    if (changed) {
      const target = page === "list" && sub && sub !== "run" ? app.querySelector("#item-" + CSS.escape(sub)) : null;
      if (target) target.scrollIntoView(); else scrollTo(0, 0);
      if (render.booted) app.querySelector(".card.swipe, h1")?.focus({ preventScroll: true });
    } else if (focused) {
      app.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
    }
    if (!changed && state.run && !document.activeElement?.dataset?.key) app.querySelector(".card.swipe")?.focus({ preventScroll: true });
    render.booted = true;
  }

  // 分享链接带的地区优先于本机记录
  const shared = new URLSearchParams(location.search).get("r");
  if (isRegion(shared)) setRegion(shared);
  addEventListener("hashchange", render);
  addEventListener("keydown", e => {
    if (!state.run || e.target.matches("input, textarea")) return;
    if (e.key === "ArrowRight") answer(true);
    if (e.key === "ArrowLeft") answer(false);
  });
  render();

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
