// “坐飞机”清单初稿。编辑整理，依据尚未逐条核对；不含任何票数。
// sources 是候选链接：2026-12-26 经网页搜索找到，原文未打开读过。读过原文并确认后，才把 status 改为“已核对”并加 checked 日期。
// note 是给编辑的备注，不在页面上显示。
window.LIST = {
  title: "坐飞机",
  updated: "2026-12-26",
  tags: ["国际", "带娃", "红眼"],
  items: [
    { id: "powerbank", level: "危险", dont: "别把充电宝放进托运行李", why: "锂电池起火在货舱里很难处置，安检会拦下。", instead: "随身带，出发前看清容量标识；中国境内航班还要看 3C 标识。", tags: [], status: "待核对", sources: [{"name": "FAA PackSafe：旅客与电池", "url": "https://www.faa.gov/hazmat/packsafe/airline-passengers-and-batteries"}, {"name": "TSA：Power Banks", "url": "https://www.tsa.gov/travel/security-screening/whatcanibring/items/power-banks"}, {"name": "新华网：3C 标识通知报道（媒体，非民航局原文）", "url": "https://www.news.cn/fortune/20250626/b6d0700fd15d451bb184933b52ea8b3f/c.html"}], note: "二手来源称 2026 年 3 月起另有限带 2 个、机上不得给充电宝充电的规定，需读 ICAO 或航司原文后决定是否加入。" },
    { id: "meds", level: "伤身", dont: "别把常用药放进托运行李", why: "行李延误或丢失时，药拿不到。", instead: "药放随身包，保留原包装，国际行程带上处方。", tags: [], status: "待核对", sources: [{"name": "TSA：带药乘机问答", "url": "https://www.tsa.gov/travel/frequently-asked-questions/i-am-traveling-medication-are-there-any-requirements-i-should-be"}, {"name": "美国交通部 Air Travel Tips", "url": "https://www.transportation.gov/airconsumer/air-travel-tips"}], note: "搜索摘要称 TSA 不强制原包装，只是建议；处方要求因目的地而异。" },
    { id: "passport", level: "花钱", dont: "别临出发才查护照和签证", why: "有效期不足或缺过境签，可能当场无法登机。", instead: "出发前几周核对目的地和中转地的要求。", tags: ["国际"], status: "待核对", sources: [{"name": "美国国务院：出行前清单", "url": "https://travel.state.gov/content/travel/en/international-travel/before-you-go/travelers-checklist.html"}], note: "现有候选面向美国护照持有人，需补中国领事服务网或目的地官方页面。" },
    { id: "late", level: "花钱", dont: "别掐着点到机场", why: "值机和登机口都有截止时间，过了就不让上。", instead: "按航司建议时间到，节假日再多留一些。", tags: [], status: "待核对", sources: [{"name": "美国交通部 Fly Rights", "url": "https://www.transportation.gov/airconsumer/fly-rights"}, {"name": "东航：柜台及登机口关闭时间", "url": "https://www.ceair.com/global/static/Announcement/TravelTips/AirportInformation/checkinandaport/"}] },
    { id: "liquid", level: "费时", dont: "别随身带大瓶液体", why: "安检会要求丢弃或回头托运。", instead: "大瓶托运；随身液体按出发机场的规定准备。", tags: [], status: "待核对", sources: [{"name": "中国政府网：2008 年国内航班液态物品公告", "url": "https://www.gov.cn/zwgk/2008-03/18/content_922935.htm"}, {"name": "东航：随身携带行李", "url": "https://www.ceair.com/global/zh_EUR/Announcement/BaggageService/CarryonBaggage/"}], note: "搜索摘要显示中国国内航班原则上禁止随身带液体（少量自用化妆品等除外），比本条写法严格；核对后应改文案。2008 年公告是否仍有效也要确认。" },
    { id: "transfer", level: "花钱", dont: "别分开买票却只留很短的中转", why: "前段晚点，后段通常不会为你改签。", instead: "尽量买联程票；分开买就留足缓冲。", tags: ["国际"], status: "待核对", sources: [{"name": "英国民航局：错过转机时的权利", "url": "https://www.caa.co.uk/Passengers/Resolving-travel-problems/Delays-cancellations/Your-rights/Your-rights-when-you-miss-a-connection/"}], note: "候选只反映英国/欧盟规则。" },
    { id: "valuables", level: "花钱", dont: "别把证件和贵重物品托运", why: "丢失后很难追回，赔偿有限。", instead: "放进不离身的小包。", tags: [], status: "待核对", sources: [{"name": "美国交通部 Air Travel Tips", "url": "https://www.transportation.gov/airconsumer/air-travel-tips"}, {"name": "美国交通部：行李延误、丢失、损坏", "url": "https://www.transportation.gov/lost-delayed-or-damaged-baggage"}] },
    { id: "legs", level: "伤身", dont: "别长途飞行全程不动", why: "久坐会增加下肢血栓的风险。", instead: "隔一阵活动脚踝、起身走走；有风险因素先问医生。", tags: ["国际", "红眼"], status: "待核对", sources: [{"name": "CDC：旅行与血栓风险", "url": "https://www.cdc.gov/blood-clots/risk-factors/travel.html"}] },
    { id: "kidear", level: "伤身", dont: "别让宝宝在起降时干熬", why: "气压变化会让耳朵不舒服。", instead: "起降时喂奶、喂水或用安抚奶嘴。", tags: ["带娃"], status: "待核对", sources: [{"name": "美国儿科学会 HealthyChildren：带宝宝乘机（非监管机构）", "url": "https://www.healthychildren.org/English/safety-prevention/on-the-go/Pages/Flying-With-Baby.aspx"}], note: "搜索摘要未能确认该页原文包含本条说法。" },
    { id: "kidbag", level: "费时", dont: "别把娃的换洗衣物全托运", why: "机上弄脏或行李延误就没得换。", instead: "随身带一套换洗和足量尿布。", tags: ["带娃"], status: "待核对", sources: [], note: "没找到航司或监管机构的依据。" },
    { id: "redeye", level: "费时", dont: "别下红眼航班就安排要紧事", why: "没睡好，反应和判断都会变差。", instead: "重要安排往后放，先休息。", tags: ["红眼"], status: "待核对", sources: [{"name": "CDC Yellow Book：时差反应", "url": "https://www.cdc.gov/yellow-book/hcp/travel-air-sea/jet-lag-disorder.html"}], note: "搜索摘要支持“没睡好影响判断”；“要紧事往后放”这一建议本身没找到依据。" }
  ]
};
