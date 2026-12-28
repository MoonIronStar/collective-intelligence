// 澳洲内容。只写读过来源原文的说法；州与州之间规定不同的，条目里写明是哪个州。
(() => {
  const { source: s, list, item } = BC;
  const v = (...args) => ({ ...item(...args), checked: "2026-12-27" });
  s("auipc", "官方", "澳洲边境执法局 ABF：入境旅客卡样本（英文 PDF）", "https://www.abf.gov.au/entering-leaving-australia/files/ipc-sample-english.pdf");
  s("aufood", "官方", "ABF：哪些食品可以带入境", "https://www.abf.gov.au/entering-and-leaving-australia/can-you-bring-it-in/categories/food");
  s("auduty", "官方", "ABF：免税额度", "https://www.abf.gov.au/entering-and-leaving-australia/duty-free");
  s("nswdrive", "官方", "新州政府：持海外或外州驾照开车", "https://www.nsw.gov.au/driving-boating-and-transport/driving-nsw/driver-and-rider-licences/visiting-or-moving-to-nsw/visiting-from-overseas-or-interstate");
  s("vicbond", "官方", "维州消费者事务局：押金金额与支付", "https://www.consumer.vic.gov.au/housing/renting/rent-bond-bills-and-condition-reports/bond/bond-amounts-and-paying-a-bond");
  s("viclodge", "官方", "维州消费者事务局：向 RTBA 存押金", "https://www.consumer.vic.gov.au/housing/renting/rent-bond-bills-and-condition-reports/bond/lodging-the-bond-with-the-rtba");
  s("viccond", "官方", "维州消费者事务局：房屋状况报告", "https://www.consumer.vic.gov.au/housing/renting/rent-bond-bills-and-condition-reports/condition-reports");
  s("hdbeach", "官方", "澳洲政府 healthdirect：海滩安全", "https://www.healthdirect.gov.au/healthy-living/weather-and-environment/beach-safety");
  s("bhswim", "官方", "维州政府 Better Health：游泳防伤害", "https://www.betterhealth.vic.gov.au/health/healthyliving/swimming-preventing-injury");
  s("sunsmart", "专业机构", "SunSmart（维州癌症委员会）：保护皮肤", "https://www.sunsmart.com.au/protect-your-skin");
  s("bhheat", "官方", "维州政府 Better Health：高温相关健康问题", "https://www.betterhealth.vic.gov.au/health/healthyliving/heat-stress-and-heat-related-illness");
  s("bhgas", "官方", "维州政府 Better Health：燃气取暖的健康与安全", "https://www.betterhealth.vic.gov.au/health/healthyliving/gas-heating-health-and-safety-issues");
  s("hdfire", "官方", "澳洲政府 healthdirect：居家防火", "https://www.healthdirect.gov.au/fire-safety-in-your-home");
  s("hd000", "官方", "澳洲政府 healthdirect：拨打 000", "https://www.healthdirect.gov.au/healthcare-and-services/emergency-and-urgent-care/calling-triple-zero");
  s("cnausc", "官方", "中国驻澳大利亚使领馆：警惕电信网络诈骗（2025-01-23）", "https://au.china-embassy.gov.cn/lsfw/zggmlsxz/202501/t20250123_11543326.htm");

  const HD = "https://www.healthdirect.gov.au";
  s("aubring", "官方", "ABF：能带什么入境", "https://www.abf.gov.au/entering-and-leaving-australia/can-you-bring-it-in");
  s("nswfaq", "官方", "新州政府：海外驾照新规问答", "https://www.nsw.gov.au/driving-boating-and-transport/driver-and-rider-licences/visiting-moving-nsw/visiting-from-overseas-or-interstate/new-rules-faqs");
  s("nswshare", "官方", "新州政府：合租与分租", "https://www.nsw.gov.au/housing-and-construction/rules/sharing-a-residential-rental-property");
  s("nswtu", "专业机构", "新州租客工会：新南威尔士州租房简介（中文）", "https://www.tenants.org.au/chinese-simplified");
  s("hdpay", "官方", "澳洲政府 healthdirect：看病怎么付费", HD + "/how-do-i-pay-for-healthcare");
  s("hdbulk", "官方", "澳洲政府 healthdirect：Bulk billing", HD + "/healthcare-and-services/costs-and-financial-support/bulk-billing-for-medical-services");
  s("hducc", "官方", "澳洲政府 healthdirect：紧急护理诊所", HD + "/healthcare-and-services/emergency-and-urgent-care/urgent-care-clinics");
  s("hdsnake", "官方", "澳洲政府 healthdirect：蛇咬伤", HD + "/snake-bites");

  list("auentry", "life", "入境澳洲", "澳洲 澳大利亚 入境 海关 申报 检疫 食品 现金 免税 中药 回澳", [
    v("food", "花钱", "别带了食物不申报", "很多食品哪怕少量、只是烹饪配料，也必须申报。", "带了就在入境卡上勾“是”，交给检疫人员看。", ["aufood", "auipc"]),
    v("home", "花钱", "别把家里做的吃食塞进行李", "自制饭菜、糕点一般不能带入境。", "想吃的到了再做或买；带了就申报。", ["aubring"]),
    v("herbs", "花钱", "别忘了中药材和木制品也要报", "入境卡单列了种子、坚果、植物、传统药材和木制品。", "带了这些就勾“是”；拿不准的干脆别带。", ["auipc"]),
    v("cash", "花钱", "带 1 万澳元现金别不申报", "1 万澳元或等值外币及以上，入境卡上要申报。", "数清所有币种的现金，达到就勾“是”。", ["auipc"]),
    v("meds", "花钱", "带药入境别当普通行李", "入境卡会问是否携带药品等可能受限的物品。", "如实勾选，备好处方或医生说明。", ["auipc"]),
    v("soil", "花钱", "鞋上带泥别不申报", "泥土、沾泥物品、是否接触过农场，入境卡都会问。", "出发前刷净鞋和户外装备，如实回答。", ["auipc"]),
    v("alcohol", "花钱", "别超量带酒", "18 岁以上免税酒 2.25 升；超额后该类全部要交税。", "控制在额度内，超了就主动申报。", ["auduty"]),
    v("goods", "花钱", "别把超额礼品藏着不报", "成人一般物品免税额 900 澳元，未成年人 450 澳元。", "超过就申报；不报可能受罚甚至被取消签证。", ["auduty"])
  ]);

  list("audrive", "life", "在澳开车（新州）", "澳洲 开车 驾照 换驾照 海外驾照 翻译件 新州 悉尼", [
    v("trans", "花钱", "非英文驾照别单独拿着开车", "新州要求同时带英文翻译件或国际驾驶许可。", "上路前备好翻译件或许可，和原驾照一起带。", ["nswdrive"]),
    v("pr", "花钱", "拿了 PR 别超 3 个月不换照", "新州永久居民持海外驾照最多开 3 个月。", "3 个月内换新州驾照。", ["nswdrive"]),
    v("temp", "花钱", "长住超半年别一直用海外照", "2023-07 后抵达、打算住超半年的临时访客，须在半年内换照。", "在新州住满半年前换好。", ["nswdrive"]),
    v("points", "花钱", "别以为扣分影响不到海外驾照", "新州累计 13 分，会被永久取消访客驾驶资格。", "按本地规则开车；取消后要考新州驾照。", ["nswfaq"]),
    v("otherstate", "费时", "别把新州规定套到别的州", "换照期限和条件由各州规定。", "到所在州的交通部门网站查清楚。", ["nswdrive"])
  ]);

  list("aurent", "life", "租房押金（维州）", "澳洲 租房 押金 bond 维州 墨尔本 中介 房东 RTBA", [
    v("maxbond", "花钱", "别默认房东要多少押金都行", "维州多数情况下押金不得超过一个月房租。", "超过一个月房租时先查是否属于例外。", ["vicbond"]),
    v("lodge", "花钱", "别不核实押金有没有存进 RTBA", "房东收到押金后须在 14 天内存入 RTBA。", "留意 RTBA 邮件，登录确认并核对金额。", ["viclodge"]),
    v("report", "花钱", "别超时不交房屋状况报告", "入住后 5 个工作日内要把签好的报告交回。", "逐项核对，写上异议，自己留一份。", ["viccond"]),
    v("photos", "花钱", "别入住时不拍照", "状况报告和照片是押金纠纷时的重要证据。", "入住时拍照，标上日期附在报告后。", ["viccond"])
  ]);

  list("aushare", "life", "分租房间（新州）", "澳洲 分租 二房东 合租 押金 bond 新州 悉尼 租房", [
    { ...v("cap", "花钱", "二房东要超过 4 周押金别给", "分租押金上限 4 周租金。房东或管家对房屋有重大控制权的，你可能算单间租客。", "限有书面协议的转租；寄宿者、单间租客不适用。超 4 周就拒绝。", ["nswshare", "nswtu"]), checked: "2026-12-28" },
    { ...v("online", "花钱", "押金别让二房东自己留着", "二房东须在 10 天内交给 Fair Trading。", "用 Rental Bonds Online 缴；限书面协议转租，寄宿者、单间租客除外。", ["nswshare", "nswtu"]), checked: "2026-12-28" }
  ]);

  list("audoctor", "life", "在澳看病", "澳洲 看病 医生 GP 急诊 救护车 Medicare 医保 牙医 bulk billing", [
    v("ambulance", "花钱", "别以为叫救护车 Medicare 会付", "昆州和塔州免费，其他地方没保险要自付。", "查清本州收费，考虑救护车保险；急症照样打 000。", ["hdpay"]),
    v("bulk", "花钱", "看 GP 前别不问费用", "不是每家都 bulk bill，可能要自己补差价。", "预约时问清是否 bulk bill、要自付多少。", ["hdbulk"]),
    v("ucc", "费时", "小急症别只会去急诊", "紧急护理诊所免预约，看轻伤和小感染。", "不危及生命的去 Medicare 紧急护理诊所。", ["hducc"]),
    v("visitor", "花钱", "没有 Medicare 别不买保险", "来自无互惠协议国家的访客不能用 Medicare。", "先查资格，不符合就考虑私人保险。", ["hdpay"]),
    v("dental", "花钱", "别指望 Medicare 报销看牙", "看牙一般要自己付，少数情况例外。", "看牙前问价，看看私人保险是否覆盖。", ["hdpay"])
  ]);

  list("ausnake", "sport", "被蛇咬了（澳洲）", "澳洲 蛇 蛇咬伤 徒步 露营 急救", [
    v("tourniquet", "危险", "被蛇咬别扎止血带", "蛇咬伤都要按可能致命处理。", "打 000，让伤者不动，用压迫绷带包扎。", ["hdsnake"]),
    v("wash", "危险", "别清洗蛇咬的伤口", "残留的毒液有助于辨认蛇种。", "不洗，直接包扎等救护车。", ["hdsnake"]),
    v("catch", "危险", "别去抓蛇或打蛇", "很多蛇受保护。", "远离它，记住大致样子就够了。", ["hdsnake"])
  ]);

  list("aubeach", "sport", "去海边（澳洲）", "澳洲 海滩 游泳 离岸流 旗帜 红黄旗 冲浪 海边", [
    v("flags", "危险", "没有红黄旗的海滩别下水", "没有红黄旗表示无人看护。", "只在红黄旗之间游；红旗表示海滩关闭。", ["hdbeach"]),
    v("rip", "危险", "被离岸流带走别硬拼体力", "离岸流是澳洲海滩的主要危险。", "保持冷静，仰浮随流保存体力，呼救。", ["hdbeach"]),
    v("alcohol", "危险", "喝了酒别下海", "饮酒或用药后不应下水游泳。", "当天喝了酒就只在岸上。", ["hdbeach", "bhswim"]),
    v("alone", "危险", "别一个人下水", "出事时需要有人发现和呼救。", "结伴游；孩子保持在伸手可及的距离。", ["hdbeach"]),
    v("jumpin", "危险", "有人被卷走别跟着跳下去", "贸然下水施救，自己也可能出事。", "打 000 或立刻找救生员求助。", ["hdbeach"])
  ]);

  list("ausun", "sport", "澳洲防晒防暑", "澳洲 防晒 紫外线 UV 高温 中暑 热浪 夏天", [
    v("uv", "伤身", "UV 到 3 别不防护", "紫外线指数 3 及以上就需要保护皮肤。", "看当天 UV 指数，穿遮挡衣物、戴帽子和墨镜。", ["sunsmart"]),
    v("spf", "伤身", "防晒霜别只涂一次", "露在外面的皮肤需要持续保护。", "用 SPF50 或 50+，至少每两小时补涂。", ["sunsmart"]),
    v("makeup", "伤身", "别指望带 SPF 的彩妆防晒", "多数带 SPF 的化妆品防护不够。", "先涂 SPF50 防晒霜，再化妆。", ["sunsmart"]),
    v("heatstroke", "危险", "热射病别等一等再说", "热射病是需要急救的紧急情况。", "立刻打 000，同时想办法给人降温。", ["bhheat"])
  ]);

  list("auhome", "kitchen", "澳洲居家安全", "澳洲 取暖 燃气 一氧化碳 烧烤 BBQ 烟雾报警器 火灾 冬天", [
    v("outdoorgas", "危险", "户外烧烤炉别拿进屋", "户外燃具（含烧烤炉、户外取暖器）不可在室内用。", "只在室外使用；气罐不放室内。", ["bhgas"]),
    v("heaterservice", "危险", "燃气取暖器别长年不检修", "故障取暖器可能产生无色无味的一氧化碳。", "至少每两年请持牌燃气技工检修。", ["bhgas"]),
    v("oven", "危险", "别开烤箱或灶头取暖", "燃气烤箱和灶具不能当取暖器。", "用合规的取暖设备。", ["hdfire"]),
    v("alarm", "危险", "烟雾报警器别装了就不管", "报警器失灵，起火时发现就晚了。", "每月测试一次，每年换一次电池。", ["hdfire"])
  ]);

  list("ausafe", "life", "澳洲求助与防诈", "澳洲 000 报警 急救 诈骗 使馆 领事 电话诈骗 快递 留学生", [
    v("e000", "危险", "紧急时别因英语不好不打 000", "接通后紧急服务会安排免费翻译。", "先说要警察、消防还是救护车，手机也可打 112。", ["hd000"]),
    v("non", "费时", "非紧急情况别打 000", "占用线路可能耽误别人的救护车。", "非紧急报警打 131 444。", ["hd000", "cnausc"]),
    v("embassy", "花钱", "自称使领馆来电别照做", "使领馆不会打电话或发邮件通知“涉案”或要求转账。", "挂断，从官网找号码自己打回去核实。", ["cnausc"]),
    v("parcel", "花钱", "“包裹违法”电话别接着聊", "假快递把人引向假“警方”是常见套路。", "直接挂断，不提供任何个人信息。", ["cnausc"]),
    v("paid", "花钱", "转了账别只顾着自责", "尽快行动才有机会止付。", "打 000 或 131 444 报警，立刻联系银行。", ["cnausc"])
  ]);

  for (const l of BC.lists) if (l.id.startsWith("au")) l.updated = l.id === "aushare" ? "2026-12-28" : "2026-12-27";
  BC.only("au", "auentry", "audrive", "aurent", "aushare", "audoctor", "ausnake", "aubeach", "ausun", "auhome", "ausafe");
})();
