// 内容注册表。清单内容在 data/travel.js、kitchen.js、sport.js。
// “已核对”= 整理者（AI）在 checked 日期打开并读过所列来源原文，原文支持该条说法。不代表人工审核过。
(() => {
  const CHECKED = "2026-12-26";
  const BC = {
    scenes: [
      { id: "travel", name: "出行", action: "出发前过一遍" },
      { id: "kitchen", name: "厨房家电", action: "开火前过一遍" },
      { id: "sport", name: "运动", action: "开练前过一遍" }
    ],
    sources: {},
    lists: [],
    // kind：官方（政府、监管、承运人）、专业机构、媒体（新华网等转载报道）
    source(id, kind, name, url) { BC.sources[id] = { kind, name, url }; },
    list(id, scene, title, keywords, items) { BC.lists.push({ id, scene, title, keywords, updated: CHECKED, items }); },
    item(id, level, dont, why, instead, src, tags = []) {
      return { id, level, dont, why, instead, tags, status: "已核对", checked: CHECKED, src };
    }
  };
  (typeof window === "undefined" ? globalThis : window).BC = BC;
})();
