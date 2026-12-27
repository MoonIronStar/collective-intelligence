// 内容注册表。清单内容在 data/travel.js、kitchen.js、sport.js。
// “已核对”= 整理者（AI）在 checked 日期打开并读过所列来源原文，原文支持该条说法。不代表人工审核过。
(() => {
  const CHECKED = "2026-12-26"; // 澳洲部分为 2026-12-27
  const AUTHORITY = ["官方", "专业机构"];
  const BC = {
    scenes: [
      { id: "life", name: "落地与生活", action: "办事前过一遍" },
      { id: "travel", name: "出行", action: "出发前过一遍" },
      { id: "money", name: "网络与消费", action: "下手前过一遍" },
      { id: "family", name: "老人与孩子", action: "在家过一遍" },
      { id: "health", name: "健康与急救", action: "先过一遍" },
      { id: "kitchen", name: "厨房与居家", action: "开火前过一遍" },
      { id: "sport", name: "运动与户外", action: "开练前过一遍" }
    ],
    // "all" 是通用内容；选了某个地区时显示“通用 + 该地区”。加新地区：在这里加一项，再给内容标地区。
    regions: [{ id: "all", name: "通用" }, { id: "cn", name: "中国大陆" }, { id: "au", name: "澳洲" }],
    sources: {},
    lists: [],
    // 还没有权威来源的条目：保留数据，不展示
    pending: [],
    // kind：官方（政府、监管、承运人）、专业机构、媒体（新华网等转载报道，单独不足以上页面）
    source(id, kind, name, url) { BC.sources[id] = { kind, name, url }; },
    list(id, scene, title, keywords, items) {
      const ok = i => i.src.some(k => AUTHORITY.includes(BC.sources[k]?.kind));
      for (const i of items) if (!ok(i)) BC.pending.push({ list: id, ...i, status: "待换来源" });
      const shown = items.filter(ok);
      // 只剩一条的清单不单独成页
      if (shown.length >= 2) BC.lists.push({ id, scene, title, keywords, updated: CHECKED, items: shown });
      else for (const i of shown) BC.pending.push({ list: id, ...i });
    },
    item(id, level, dont, why, instead, src, tags = []) {
      return { id, level, dont, why, instead, tags, region: "all", status: "已核对", checked: CHECKED, src };
    },
    // 标记地区："清单id" 整张，"清单id.条目id" 单条
    only(region, ...keys) {
      for (const k of keys) {
        const [l, i] = k.split(".");
        for (const list of BC.lists) if (list.id === l) for (const item of list.items) if (!i || item.id === i) item.region = region;
      }
    }
  };
  (typeof window === "undefined" ? globalThis : window).BC = BC;
})();
