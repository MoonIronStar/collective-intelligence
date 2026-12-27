// 通用常识类（食品安全、烫伤、运动）。来源是澳洲政府公开的健康信息，内容不依赖某地法规，所以标为通用。
(() => {
  const { source: s, list, item } = BC;
  const v = (...args) => ({ ...item(...args), checked: "2026-12-27" });
  s("hdfood", "官方", "澳洲政府 healthdirect：食品安全", "https://www.healthdirect.gov.au/food-safety");
  s("bhfood", "官方", "维州政府 Better Health：食品安全与储存", "https://www.betterhealth.vic.gov.au/health/healthyliving/food-safety-and-storage");
  s("hdburn", "官方", "澳洲政府 healthdirect：烧伤与烫伤", "https://www.healthdirect.gov.au/burns-and-scalds");
  s("bhmush", "官方", "维州政府 Better Health：蘑菇中毒", "https://www.betterhealth.vic.gov.au/health/healthyliving/mushroom-poisoning");
  s("bhtennis", "官方", "维州政府 Better Health：网球防伤", "https://www.betterhealth.vic.gov.au/health/healthyliving/tennis-preventing-injury");
  s("bhexercise", "官方", "维州政府 Better Health：运动安全", "https://www.betterhealth.vic.gov.au/health/healthyliving/exercise-safety");
  s("hdcold", "官方", "澳洲政府 healthdirect：低体温症", "https://www.healthdirect.gov.au/hypothermia");

  list("foodsafe", "kitchen", "食物存放与加热", "食品安全 冰箱 剩菜 解冻 加热 砧板 食物中毒 厨房", [
    v("twohours", "伤身", "熟食别在室温放超 2 小时", "高危食物在 5 到 60°C 之间细菌长得快。", "2 小时内放进冰箱。", ["hdfood", "bhfood"]),
    v("thaw", "伤身", "别在室温下解冻", "解冻时细菌可能大量繁殖。", "放冰箱里解冻，或用微波炉解冻后马上做。", ["hdfood", "bhfood"]),
    v("reheat", "伤身", "剩菜别只热到温", "没热透，细菌可能还在。", "确保各处热透，中心至少 75°C。", ["hdfood"]),
    v("fridge", "伤身", "冰箱别高于 5°C", "超过 5°C 就进入细菌易繁殖的温度区。", "用温度计核对，冷藏室保持 5°C 或以下。", ["bhfood"]),
    v("board", "伤身", "生熟别共用砧板和刀", "生肉上的细菌会交叉污染其他食物。", "处理生肉禽用单独的砧板和刀。", ["hdfood"]),
    v("refreeze", "伤身", "解冻过的别再冻回去", "解冻过程中细菌可能已经繁殖。", "按一顿的量分装冷冻。", ["bhfood"])
  ]);

  list("burns", "kitchen", "厨房烫伤与起火", "烫伤 烧伤 起火 做饭 火灾 急救 厨房", [
    v("cool", "伤身", "烫伤别只冲一下就算", "烫伤后需要持续降温。", "尽快用凉的流水冲至少 20 分钟。", ["hdburn"]),
    v("ice", "伤身", "烫伤别敷冰块或抹东西", "官方急救指引：不要敷冰、涂药膏乳液。", "流水降温后用不粘的敷料松松盖住。", ["hdburn"]),
    v("blister", "伤身", "水泡别挑破", "挑破水泡可能引起感染。", "保护好创面，严重时就医。", ["hdburn"]),
    v("leave", "危险", "开着火别离开厨房", "无人看管的烹饪是居家起火的常见原因。", "做饭时人留在厨房。", ["hdfire"])
  ]);

  list("mush", "kitchen", "野蘑菇", "野蘑菇 采蘑菇 中毒 毒蘑菇", [
    v("wild", "危险", "不是行家别采野蘑菇吃", "有些野蘑菇有毒，甚至致命。", "只吃正规渠道买的蘑菇。", ["bhmush"]),
    v("test", "危险", "别信土办法辨毒蘑菇", "没有在家能分辨有毒无毒的测试。", "需要鉴定就找蘑菇专家。", ["bhmush"]),
    v("wait", "危险", "怀疑误食别等症状出现", "症状可能几小时后才出现。", "马上就医；在澳洲打毒物中心 13 11 26。", ["bhmush"])
  ]);

  list("tennisbasic", "sport", "打网球防受伤", "网球 打球 热身 球拍 球鞋 网球肘", [
    v("warmup", "伤身", "别不热身就上场", "不热身和放松会增加肌肉关节受伤风险。", "打前热身，打后放松。", ["bhtennis"]),
    v("arm", "伤身", "别只靠手臂抡拍", "动作不对容易伤到肘和腕。", "找合格教练学发球和击球动作。", ["bhtennis"]),
    v("racquet", "费时", "有肩臂旧伤别随便挑拍", "球拍和线的磅数会影响手臂。", "选拍和定磅数时找专业人士帮忙。", ["bhtennis"]),
    v("shoes", "伤身", "别穿不合场地的鞋", "鞋要适合脚型和场地。", "按脚型和场地类型选网球鞋。", ["bhtennis"]),
    v("wet", "伤身", "场地湿滑别硬打", "地滑加上湿重的球，容易受伤。", "改室内或换个时间。", ["bhtennis"]),
    v("drink", "伤身", "别等打完才想起喝水", "打球过程中一直在丢失水分。", "打前、打中、打后都补水。", ["bhtennis"])
  ]);

  list("workout", "sport", "运动别硬撑", "运动 健身 跑步 胸痛 受伤 锻炼", [
    v("chest", "危险", "胸痛时别继续练", "胸、颈、下颌或手臂疼痛可能是心脏病发作信号。", "立刻停止并呼叫急救。", ["bhexercise"]),
    v("pain", "伤身", "别忍着疼继续练", "带伤硬练会加重软组织损伤、拖慢恢复。", "停下休息，恢复运动前先问医生。", ["bhexercise"])
  ]);

  list("cold", "sport", "天冷别失温", "失温 低体温 爬山 徒步 滑雪 冬天 寒冷", [
    v("wetclothes", "危险", "湿衣服别继续穿着", "身体散热快过产热就会低体温。", "移到干燥温暖处，脱掉湿衣服。", ["hdcold"]),
    v("drinkwarm", "危险", "别靠喝酒取暖", "预防低体温要避免酒精。", "穿够、补水、定时进室内休息。", ["hdcold"]),
    v("shiver", "危险", "发抖变笨拙别硬扛", "这是低体温的早期信号。", "马上取暖并求助；严重时打急救电话。", ["hdcold"])
  ]);
})();
