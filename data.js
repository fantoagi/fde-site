// =========================================================================
    // 1. BOUNDARY TABLE DATA (Research Doc 1.4)
    // =========================================================================
    const BOUNDARY_ROWS = [
      ["核心使命", "深入单一客户现场，端到端打通「问题定义 → 生产代码 → 业务结果」", "构建面向全量客户的通用底层产品与核心功能", "协助签单，完成架构宣讲、PoC 演示与投标", "战略诊断、流程规划与数字化路线图", "按既定规格说明书完成配置、定制或运维"],
      ["工作重心", "「单客多能力」；直面模糊需求并重新定义问题，覆盖上线与演进", "「单能力多客」；聚焦高内聚架构与代码通用性", "售前为主，多用脱敏样本或沙盒演示", "上游咨询，报告交付后移交第三方或自建", "售后实施，被动承接甲方明确拆解的工单"],
      ["生产代码权责", "硬性要求：客户生产环境编写调试上线，且可向核心库回流", "专职高标准核心产品代码，极少介入单客运维", "原型脚本与架构蓝图，不承担生产运行兜底", "极少写生产代码，交付分析报告与治理方案", "既有框架内打一次性补丁，不向主产品回流"],
      ["考核 KPI", "客户真实业务 KPI 改善、持续采纳、客户自走能力与产品回流", "功能按期上线、系统稳定性与跨客户通用性", "商机转化率、合同成单额（多背销售 Quota）", "提言采纳率、咨询合同额与计费工时", "人月饱和度、按期验收率、SLA 响应时长"],
      ["商业计价", "高客单软件订阅/用量/结果分成的前置投资，追求复利扩展", "归入研发费用，依托标准化许可释放高毛利", "归入销售费用，服务于新签 ARR", "按人天/项目制收取高溢价专业服务费", "严格按人月/人天出售工时，营收与人数线性锁定"],
      ["知识归宿", "脱敏抽象后回流厂商平台（本体/Skills/模型），惠及下一客户", "沉淀于厂商自有代码仓库与通用平台", "沉淀为销售话术与标准演示 Demo", "沉淀为方法论模板，难直接转可执行软件", "留存于单一客户现场，项目结束沦为孤岛代码"]
    ];

    // =========================================================================
    // 2. CHINA 4 SCHOOLS (Research Doc 3.2)
    // =========================================================================
    const CHINA_SCHOOLS = [
      {
        name: "云与大厂 AI 办公生态派", color: "cyan",
        players: "火山引擎/字节（豆包/飞书/Coze）· 阿里云（千问/百炼）· 腾讯云（ADP 认证/WorkBuddy）· 华为（昇腾 Bootcamp）",
        model: "不靠 FDE 人力直接赚钱，定位为产品「黏合剂」，考核驱动云与模型深度采纳。",
        challenge: "头部大厂驻场报价高达 1 万元/人天，腰部客户难承担；部分岗位出现技术招人、销售考核的错位。"
      },
      {
        name: "模型独角兽轻资产生态派", color: "indigo",
        players: "月之暗面 Kimi（「登月计划」签约中软国际、金山云、华胜天成等 5 家上市 SI）· 智谱 AI（强基座+标准 API）",
        model: "模型原厂控技术与标准 + 系统集成商出驻场人力 + Token 调用收入分成。",
        challenge: "规避自养实施团队拉低毛利；考验跨公司交付质量管控与长期 Token 分成议价权。"
      },
      {
        name: "企业级厂商与大型 SI 转型派", color: "emerald",
        players: "明略科技（30% 交付转 FDE，沉淀 359 Skills）· 商汤大装置（AI123）· 软通动力（500+ FDE）· 金蝶/致远",
        model: "咨询定场景 → FDE 驻场实施 → Skills/模板沉淀 → 规模化复用，向产品化跃迁。",
        challenge: "坐拥深厚行业 Know-how 与政企关系；需打破旧有「按人天结算」惯性防止换皮外包。"
      },
      {
        name: "精益创业与超级个体（OPC）派", color: "amber",
        players: "钥蚀科技（3 人团队专攻 50–300 人企业）及十年资深单人 FDE（30% 架构 + 70% AI 编程执行）",
        model: "轻量明码标价：单流程重构约 5.8 万，双流程+陪跑年包 12.9–15.9 万。",
        challenge: "决策链极短、贴合中小企业预算；瓶颈在于强依赖核心个人能力，单客天花板受限。"
      }
    ];

    // =========================================================================
    // 3. UNIFIED VERIFIED CASES (Research Doc 10 Benchmarks + fde-site Cases & Interviews)
    // =========================================================================
    
    const DEPLOYMENT_PARADIGMS = [
      { id: "ontology", name: "范式一 · 深水区本体构建", tag: "强物理约束 / 工业医疗", desc: "保留原核心记录系统，以语义本体与多方权限隔离撬动十年复利（李尔 / TGH / 空客）。", color: "cyan" },
      { id: "lab", name: "范式二 · 模型原厂双向闭环", tag: "前线反哺底层模型", desc: "前线严苛 Evals 联动研究团队定向进化模型，并借平台方摊销触达长尾（OpenAI / Anthropic / AWS）。", color: "indigo" },
      { id: "vertical", name: "范式三 · 垂直应用深度内嵌", tag: "高壁垒专业流 / 结果计费", desc: "行业专家与工程深扎客户工作流，以按结果计费倒逼交付质量并用自动化工具降本（Harvey / Sierra）。", color: "emerald" },
      { id: "china", name: "范式四 · 中国本土突围路径", tag: "项目制 / Skills / 生态分润", desc: "依托 Skills 资产沉淀、工业并行交付、团队级 Shared Agent 与 SI 生态分润跨越低毛利泥潭。", color: "amber" }
    ];

    const BUILTIN_CASES = [
      // --- 调研文档十大可核验标杆 (verified) ---
      {
        id: "ver-lear", paradigm: "ontology", category: "verified", grade: "A", title: "李尔公司（Lear）× Palantir：汽车制造与供应链智能化",
        org: "Lear (NYSE: LEA) × Palantir", date: "2025-08-01", industry: "制造与工业",
        approach: "2024 Q2 起全面部署 Foundry/AIP（IDEA by Lear），覆盖关税自动化管理、动态产线平衡与实时排产，推动本体民主化让一线员工自主建用例。",
        outcome: "11,000+ 员工使用 175+ 活跃用例；仅 2025 上半年实现逾 3,000 万美元直接成本节约。",
        url: "https://www.lear.com/newsroom/palantir-and-lear-announce-five-year-partnership-expansion-to-accelerate-automotive-technology-transformation-ybzjj"
      },
      {
        id: "ver-tgh", paradigm: "ontology", category: "verified", grade: "A", title: "坦帕综合医院（TGH）× Palantir：全院护理协同与败血症预警",
        org: "Tampa General Hospital × Palantir", date: "2026-10-22", industry: "医疗与政务",
        approach: "严守「运营优先、临床审慎」边界：保留 EHR 作为法定记录系统，通过本体层打通床位、排班、转运与 Sepsis Hub，临床决策权归属医生。",
        outcome: "床位分配耗时降 83%、麻醉复苏滞留降 28%、败血症住院时长缩 30%、2022 年以来 48 小时死亡率降近 68%。",
        url: "https://www.tgh.org/news/tgh-press-releases/2024/june/tgh-selects-palantir-ai-software-connected-care-coordination"
      },
      {
        id: "ver-airbus", paradigm: "ontology", category: "verified", grade: "A", title: "空中客车（Airbus）× Palantir：A350 产线 → Skywise 开放平台",
        org: "Airbus × Palantir", date: "2026-04-01", industry: "制造与工业",
        approach: "2015 年 FDE 每周 4 天驻场图卢兹打通 500 万零部件数据；2017 年抽象为多方权限隔离的 Skywise 平台并培训空客工程师自建。",
        outcome: "A350 产能升 33%；Skywise 连接 12,300+ 架飞机、服务 150 家航司与 55,000+ 用户，单航班采集参数由 400 增至 24,000 项。",
        url: "https://www.theforwarddeployed.io/engagements/airbus"
      },
      {
        id: "ver-gs", paradigm: "lab", category: "verified", grade: "A", title: "高盛（Goldman Sachs）× Anthropic：受控自主「数字同事」",
        org: "Goldman Sachs × Anthropic", date: "2026-02-06", industry: "金融与法律",
        approach: "Anthropic 嵌入式工程师深入高盛团队协同开发 6 个月，为交易会计核算与客户尽调入驻打造带边界隔离与人类闸门的受控自主智能体。",
        outcome: "完成核心合规智能体早期开发进入上线筹备，同期全行推广编程智能体辅助 1.2 万名工程师。",
        url: "https://www.bankingnewsai.com/executives/marco-argenti"
      },
      {
        id: "ver-fis", paradigm: "lab", category: "verified", grade: "B", title: "金融科技巨头 FIS × Anthropic：平台摊销式反洗钱（AML）部署",
        org: "FIS × Anthropic", date: "2026-05-01", industry: "金融与法律",
        approach: "Anthropic FDE 嵌入 FIS 共建金融犯罪调查智能体并完成能力移交，数据与审计层驻留 FIS 受监管底座，由平台吸收 FDE 成本向终端银行摊销。",
        outcome: "面向全球 12% 银行网络，目标将 AML 前置跨系统取证从数小时压缩至数分钟，首批落地 BMO 与 Amalgamated Bank。",
        url: "https://www.cio.com/article/4167981/anthropics-financial-agents-expose-forward-deployed-engineers-as-new-ai-limiting-factor.html"
      },
      {
        id: "ver-openai", paradigm: "lab", category: "verified", grade: "B", title: "OpenAI FDE：半导体 Codex 重构、财税与电信语音双向闭环",
        org: "OpenAI FDE", date: "2026-10-22", industry: "科技电信与企服",
        approach: "前线定义严苛 Evals 联动 Research 团队定向训练模型；在半导体项目用 Codex 重构为统一 Skills，果断推翻定制胶水前端。",
        outcome: "半导体删减 ~90% 胶水代码，二队部署由 2 个月缩至 1 天、定向测试省时 ~48%；Crete 报税吞吐升 ~50%；电信语音评测由 ~60% 升至 90%+。",
        url: "https://openai.com/index/forward-deployed-engineering-means/"
      },
      {
        id: "ver-nfl", paradigm: "lab", category: "verified", grade: "B", title: "美国国家橄榄球联盟（NFL）× AWS FDE：AI 驱动开发与自走移交",
        org: "NFL × AWS FDE", date: "2026-06-30", industry: "科技电信与企服",
        approach: "AWS FDE 嵌入 NFL 团队应用「AI 驱动开发生命周期」，交付时同步移交语义知识图谱、运维手册（Runbook）与内训骨干。",
        outcome: "数周内将 NFL Fantasy AI 与 NFL IQ 推入生产，上线首日即录得可衡量的球迷与转播方互动增长。",
        url: "https://www.aboutamazon.com/news/aws/aws-1-billion-forward-deployed-ai-engineers"
      },
      {
        id: "ver-harvey-sierra", paradigm: "vertical", category: "verified", grade: "B", title: "Harvey & Sierra：垂直 AI 双雄破 $4 亿 ARR 的深度内嵌变奏",
        org: "Harvey AI / Sierra AI", date: "2026-11-24", industry: "金融与法律",
        approach: "Harvey 派驻前律师（Legal Engineer）+ FDE 深扎律所 6–9 个月逐位合伙人示范；Sierra 配专属 Agent Engineer 按结果计费并推 Ghostwriter 降本。",
        outcome: "双双自报 ARR 破 $4 亿；Harvey 覆盖 80% AmLaw 100、毛留存 97%；Sierra 自助闭环率：Ramp 90%、Singtel 73%、WeightWatchers 近 70%。",
        url: "https://a16z.com/services-led-growth/"
      },
      {
        id: "ver-mininglamp", paradigm: "china", category: "verified", grade: "A", title: "明略科技（02718.HK）：中国核验度最高的财报级 FDE 突围",
        org: "明略科技", date: "2026-08-31", industry: "消费零售与营销",
        approach: "约 30% 交付人员转 FDE，依托多端协作网络 Octo 将个人隐性经验沉淀为 359 个标准化可复用 Skills 与 Bots，新人培训周期减半。",
        outcome: "2026H1 智能体化服务收入 1.71 亿元（+605.7%，占比 22.5%）；172 场景提效 56.1%；部分业务线人力成本降 40% 且服务量增 40%。",
        url: "https://www.mininglamp.com/news/8419/"
      },
      {
        id: "ver-ali-sense", paradigm: "china", category: "verified", grade: "B", title: "中石油昆仑数智 × 阿里云 & 上海市规资局 × 商汤大装置",
        org: "阿里云 FDE / 商汤大装置", date: "2026-10-15", industry: "制造与工业",
        approach: "阿里云采取「调研前置+并行研发」切入炼化 ERP/MES/DCS；商汤依托 TokenHub 以「1 天定需求、2 天 Demo、30 天上线」AI123 交付。",
        outcome: "昆仑数智 36 天产出工业 Agent Demo、场景复刻提效 3–5 倍；商汤落地 6,000 亿参数「云宇星空大模型」覆盖审图分析全链路。",
        url: "https://www.qbitai.com/2026/10/505454.html"
      },

      // --- 中国一手实操案例 (fde-site: Datawhale & Feishu LIVE) ---
      {
        id: "dw-17", paradigm: "china", category: "china", grade: "C", title: "非标制造售前：多模态图纸识别与阶梯报价飞轮",
        org: "跳舞 / 杭州成说毅智（Datawhale #17）", date: "2026-08-01", industry: "制造与工业",
        approach: "多模态图纸解析 → 结构化 → 企业物料规则匹配 → 构建「AI 生成 + 人工校准 + 数据回填」飞轮。",
        outcome: "报价工作量减少 50%+；原 3–5 人协作环节大幅压缩。",
        url: "https://fde100.datawhale.cn"
      },
      {
        id: "dw-18", paradigm: "china", category: "china", grade: "C", title: "生物科技上市公司：先补数仓再落销售经营智能化",
        org: "跳舞 / 杭州成说毅智（Datawhale #18）", date: "2026-08-01", industry: "科技电信与企服",
        approach: "践行「AI 转型第一步在 AI 之前」：先补 CRM/数仓 → 搭建 AI+BI 经营分析 → 延伸至 AI 陪练与简历筛选。",
        outcome: "销售人效提升 15–18%；核心销冠月均释放 4 工作日；培训周期从近 2 月压到约 3 周。",
        url: "https://fde100.datawhale.cn"
      },
      {
        id: "dw-19", paradigm: "china", category: "china", grade: "C", title: "消费品研发协同与包装法规审核分层架构",
        org: "王一棵 / 杭州云知有路（Datawhale #19）", date: "2026-08-01", industry: "消费零售与营销",
        approach: "Agent 进业务群观察还原岗位说明书 → 按「确定性自动 / 经验沉淀 / 复杂留人」分层 → OCR + VLM + 确定性脚本。",
        outcome: "包装审核准确率达 96–99%，法规人员从低级重复核查中解放。",
        url: "https://fde100.datawhale.cn"
      },
      {
        id: "dw-21", paradigm: "china", category: "china", grade: "C", title: "建筑设计：自研 CAD 解析 + 消防施工图生成",
        org: "闫佳宜 / 元启数宇（Datawhale #21）", date: "2026-08-01", industry: "医疗与政务",
        approach: "自研 CAD 解析模型 + 消防规范规则引擎 + 人机协作（AI 承担执行生成，资深工程师把关决策）。",
        outcome: "大型项目图纸生成从数天压到约 30 分钟；设计人员 70% 执行工作由系统承担。",
        url: "https://fde100.datawhale.cn"
      },
      {
        id: "dw-22", paradigm: "china", category: "china", grade: "C", title: "跨境电商：库存补货与广告投放联动闭环",
        org: "张新卓 / Pathwyze 杭州拓径（Datawhale #22）", date: "2026-08-01", industry: "跨境与外贸",
        approach: "Supabase 中转打通数据 → AI 识图回填属性 → 按企业原公式自动算补货 → 库存状态联动广告投放。",
        outcome: "图片数据处理从每日 4–5 小时压到 1 小时内；补货从 2–3 小时变为 AI 生成人工确认。",
        url: "https://fde100.datawhale.cn"
      },
      {
        id: "dw-24", paradigm: "china", category: "china", grade: "C", title: "跨境快消：五步打法破解海外经销数据断层",
        org: "朱恒璟 / ChillaHub.ai（Datawhale #24）", date: "2026-08-01", industry: "跨境与外贸",
        approach: "提炼「诊断 → 审计 → 窄 MVP → 嵌入 → 扩展」五步打法：AI 抽取清洗 Sell-In/Sell-Through 数据，风险标记由人决策。",
        outcome: "市场费用问题发现率从 <10% 升至约 30%；周会对数时间清零。",
        url: "https://fde100.datawhale.cn"
      },
      {
        id: "fs-live7", paradigm: "china", category: "china", grade: "C", title: "团队级 Shared Agent：群里多了个可 @ 的 AI 同事",
        org: "飞书 AI 绝活大会 LIVE #7（米可世界 / 字节 / 磨铁）", date: "2026-08-20", industry: "科技电信与企服",
        approach: "4 个真实团队级共享智能体：沿用 5 年的项目表变全队可 @ 的项目管理 Agent；11 人共用 AI 销售；60 人共用 AI 数据分析师。",
        outcome: "验证「从个人效率工具沉淀为团队共享资产」的组织采用形态。",
        url: "https://bytedance.larkoffice.com/docx/YEMWdbsW4omorJxm62RcNGtVnWb"
      },
      {
        id: "fs-live8", paradigm: "china", category: "china", grade: "C", title: "我在传统企业做 FDE：服装、茶饮与消费品一线",
        org: "飞书 AI 绝活大会 LIVE #8（歌力思 / 古茗 / 万益蓝）", date: "2026-09-09", industry: "消费零售与营销",
        approach: "传统消费企业内部原生设置 FDE/AI 落地岗位，坚持「不讲 PPT、只做实机 Demo」，直接扎入门店与供应链业务流。",
        outcome: "中国传统消费企业甲方内建 FDE 岗位的直接组织实证。",
        url: "https://bytedance.larkoffice.com/docx/YEMWdbsW4omorJxm62RcNGtVnWb"
      },

      // --- 2026 深度访谈 (fde-site: 10 篇) ---
      {
        id: "int-01", paradigm: "china", category: "interview", grade: "C", title: "FDE 坦白局：企业 AI 转型有多少坑？谁在贬值谁更值钱？",
        org: "难得正经 × RollingAI 甘逸凡", date: "2026-10-18", industry: "消费零售与营销",
        approach: "80–90% 落地问题出在问题定义阶段；AI 副店长揭示千店扩展卡点 = 能力 × 意愿；知识专家经验需付费化激励。",
        outcome: "明确输入输出的技能正被吞噬，沟通、审美与 Storytelling 持续增值。",
        url: "https://www.xiaoyuzhoufm.com/episode/6ad3af3c0e4e410a05be68e9"
      },
      {
        id: "int-02", paradigm: "vertical", category: "interview", grade: "C", title: "横跨中美，聊透 FDE 真相：拿斧头开路，也要把路修成产品",
        org: "Linkloud Talk E09（Cresta & OpenFDE）", date: "2026-08-26", industry: "综合方法论",
        approach: "对照美国产品型公司与中国行业交付网络：真实 Pilot 推进、售前风险前置审计与跨客户资产复用路径。",
        outcome: "拆解「先开路、再修产品」的跨国实操平衡点。",
        url: "https://www.xiaoyuzhoufm.com/episode/6a8c654e1352af56ff3b5ec5"
      },
      {
        id: "int-03", paradigm: "china", category: "interview", grade: "C", title: "一个中国 FDE 的光环、落差与「救火」日常",
        org: "声动活泼 · What's Next S10E27", date: "2026-08-26", industry: "医疗与政务",
        approach: "一线从业者复盘国企项目救火、民企 ROI 压力、数据治理前置工作、准确率预期管理与角色心理落差。",
        outcome: "还原中国项目制环境下极为真实的现场阻力与预警样本。",
        url: "https://www.xiaoyuzhoufm.com/episode/6a8ea84d8e912c9d31402b0a"
      },
      {
        id: "int-05", paradigm: "china", category: "interview", grade: "C", title: "模型来源已不再重要，FDE 已经在日本普及？",
        org: "Linkloud 东京沙龙实录", date: "2026-08-21", industry: "科技电信与企服",
        approach: "东京一线观察日本企业 AI 采用特征：目标导向 PoC、深度流程嵌入、严格合规审批与长期陪跑文化。",
        outcome: "提供重要东亚市场对照：日本路径不可直接套用中美结论。",
        url: "https://mp.weixin.qq.com/s/BODxvKeVUIu284cG-W4ZlQ"
      },
      {
        id: "int-07", paradigm: "ontology", category: "interview", grade: "C", title: "与 SAP 原欣聊大模型 To B 的颠覆与边界",
        org: "晚点聊 LateTalk 174", date: "2026-07-27", industry: "科技电信与企服",
        approach: "老牌 ERP 巨头视角剖析 AI Coding 对企业软件的冲击、按坐席向按结果迁移及 FDE 与传统 ERP 顾问的本质区别。",
        outcome: "补齐大型企业软件原厂与咨询生态协同的关键视角。",
        url: "https://www.xiaoyuzhoufm.com/episode/6a67e3b0981aef4c4ac7b5fb"
      },
      {
        id: "int-08", paradigm: "vertical", category: "interview", grade: "C", title: "从 Palantir 到 OpenAI：FDE 会成为 AI 时代最重要新岗位？",
        org: "硬地骇客 EP128", date: "2026-07-14", industry: "科技电信与企服",
        approach: "基于中国 ToB/SaaS 创业经验辩证讨论 FDE 与定制交付、FDE 与 CSE 生命周期交接及双侧 KPI。",
        outcome: "厘清「旧定制改名换皮」与真正产品回流型 FDE 的分水岭。",
        url: "https://www.xiaoyuzhoufm.com/episode/6a55209c27a4eec16c4026c5"
      },
      {
        id: "int-09", paradigm: "lab", category: "interview", grade: "C", title: "OpenAI 联手 PE 砸下 40 亿美元，聊聊硅谷最火新职位 FDE",
        org: "硅谷 101 E240（Cresta & Invisible）", date: "2026-06-18", industry: "综合方法论",
        approach: "硅谷一线负责人详解双重闭环、选择性驻场、FDE/FDPM 分工、工作流拆解、阶段上线、撤场与产品蒸馏。",
        outcome: "系统呈现硅谷成熟 FDE 团队的标准化交付节奏。",
        url: "https://www.xiaoyuzhoufm.com/episode/6a333603351c82c12b264c56"
      }
    ];

    // =========================================================================
    // 4. CURRICULUM (14 Modules from fde-site) & 3-ROLE FRAMEWORKS (Research Doc Ch 6)
    // =========================================================================
    const STAGES = [
      { id: 1, name: "Stage 1 · 认知入门与真问题发现", subtitle: "建立 FDE 边界判据，用影子工作法与 MVD 避开伪需求", color: "cyan" },
      { id: 2, name: "Stage 2 · 灯塔赢单与进入生产", subtitle: "筛选可复制客户，跨过「概念验证坟墓」实现组织采用", color: "indigo" },
      { id: 3, name: "Stage 3 · 续约扩展、商业化与复制", subtitle: "用价值台账、合同条款与单位经济学把项目蒸馏成产品", color: "emerald" },
      { id: 4, name: "Stage 4 · 组织机制、中国落地与避坑", subtitle: "构建最小 Pod、应对中国项目制合规挑战、识别 11 大失败模式", color: "amber" }
    ];

    const CURRICULUM = [
      { id: "s01", sourcePath: "content/synthesis/01-认识FDE.md", stage: 1, code: "S01", title: "认识 FDE：定义、由来与角色边界", tag: "核心基础", conclusion: "FDE 是对业务结果负责、拥有产品反馈权并以可复用资产结束项目的跨边界角色，而非驻场外包的新名字。", judgment: ["对业务结果负责", "拥有核心产品改权/反馈通道", "沉淀跨客户复用资产", "客户可独立接棒撤场"], steps: ["启动时写清结果责任而非仅列功能清单", "明确产品/工程/业务/Sponsor 决策边界", "建立现场发现进入产品路线图的正式通道", "前置约定知识转移与撤场条件"], quiz: { q: "团队长期驻场写定制代码、按人天收费且不回流主产品，更准确属于？", options: ["标准 FDE 模式", "驻场外包 / 传统定制实施", "产品化标杆团队"], answer: 1, explain: "四项判据长期缺两项以上即属外包或传统实施。" } },
      { id: "s02", sourcePath: "content/synthesis/02-找到真问题.md", stage: 1, code: "S02", title: "找到真问题：从需求表象到可验证价值", tag: "需求诊断", conclusion: "FDE 的第一项工作是证明问题值得解决：痛点具体、价值可测、数据可达、组织承诺且具备跨客户复用潜力。", judgment: ["痛点具体且造成真实损失", "成功指标与基线可量化", "数据权限与专家可达", "Sponsor 与真实用户愿投入"], steps: ["影子观察真实用户完整工作日", "绘制角色/流程/数据/系统/决策五图", "定义最小可行部署 MVD 跑通端到端闭环", "预设数据不可达或无 Owner 时的停止条件"], quiz: { q: "需求发现阶段最符合「行胜于言」原则的做法是？", options: ["仅看需求文档直接出方案", "坐到真实用户旁做影子观察并建立基线地图", "先做炫酷通用对话 Demo"], answer: 1, explain: "影子观察与真实任务回放才能挖出深埋的部落知识与真实瓶颈。" } },
      { id: "s03", sourcePath: "content/synthesis/03-赢得客户.md", stage: 2, code: "S03", title: "筛选并赢得客户：从灯塔机会到可信承诺", tag: "客户筛选", conclusion: "优先选择痛点强、数据可达、决策链短且有复制价值的灯塔客户，警惕吸干团队又不产生复利的「需求蝗虫」。", judgment: ["六项标准至少满足四项", "「决策人」与「数据可达」不得缺失", "把售前承诺纳入 FDE 资格审计"], steps: ["建立统一客户资格评分，不按销售声量排期", "首次深谈前摸底数据、系统与采购流程", "用 PoV/MVD 契约写清指标、投入、IP 与停止条件"], quiz: { q: "大厂品牌响但拒给真实数据且无生产决策人，只要求免费做 2 个月 Demo，应当？", options: ["为背书立刻全员投入", "触发红线：要求真实样本与决策人到位，否则暂缓", "造假数据先上线"], answer: 1, explain: "无决策人、拒给真实数据、无限期免费 Demo 均属灯塔筛选红线。" } },
      { id: "s04", sourcePath: "content/synthesis/04-进入生产.md", stage: 2, code: "S04", title: "进入生产：从单点 Demo 到组织采用", tag: "生产放行", conclusion: "进入生产需同时通过价值、质量、安全、运维与组织采用。团队级 Shared Agent 与人工校准飞轮（HITL）是关键形态。", judgment: ["组织采用看团队日常是否 @ 与重复使用", "AI 生成 → 人工校准 → 数据回填是现实飞轮", "大规模扩面卡点常等于「能力 × 意愿」"], steps: ["走完价值/工程/安全/责任四维生产就绪检查", "为高风险动作配策略阻断、人工复核与回滚演练", "确保所有关键风险有具名甲方 Owner 接棒"], quiz: { q: "判断 AI 项目真正进入生产的核心信号是？", options: ["汇报会跑通一次 Demo", "真实用户在日常流程重复使用，产生相对基线的可复核收益并具备监控回滚", "模型升级到最新版本"], answer: 1, explain: "技术上线不等于进入生产，必须多维证据包与组织采用同时成立。" } },
      { id: "s10", sourcePath: "content/synthesis/10-AI工程化工具链.md", stage: 2, code: "S10", title: "AI 工程化工具链（产品落地视角）", tag: "工程认知", conclusion: "用 MCP 标准化工具接入、用 Evals 把模糊质量变客观标尺、用 LLMOps 让成本与漂移可见，并用确定性代码兜住规则逻辑。", judgment: ["Evals 是 FDE 区别于传统实施的标志性技能", "确定性规则写脚本，非确定性推理交模型", "红线评测指标须具备上线一票否决权"], steps: ["联合业务专家沉淀 Golden Set 评测集与红线指标", "区分确定性与概率性环节，避免硬塞大模型", "上线同步埋点延迟、Token 成本、人工修改率"], quiz: { q: "为什么说 Evals（评测体系）是 FDE 的核心基建？", options: ["汇报 PPT 更好看", "把模糊业务质量转为可量化回归标尺，是生产放行与结果计费地基", "有了 Evals 就不需人工复核"], answer: 1, explain: "Evals 防止生产质量漂移，也是向客户证明价值兑现的客观依据。" } },
      { id: "s05", sourcePath: "content/synthesis/05-续约与扩展.md", stage: 3, code: "S05", title: "守住续约并扩大收入：从采用到价值兑现", tag: "价值经营", conclusion: "续约从上线第一天积累价值证据。需同时盯住采用深度、基线改善、单位成本、多点关系覆盖与 FDE 依赖度五类健康信号。", judgment: ["使用量涨但价值不清属高危", "只靠单一 Champion 极易因离职流失", "收入涨但专有工时涨更快不是健康扩展"], steps: ["上线首日建价值台账，记录基线与归因", "每月联合业务 Owner 复核质量、成本与收益", "QBR 与续约前输出可审计的价值兑现报告"], quiz: { q: "客户调用量很高但业务指标无改善且唯一接口人将离职，属于？", options: ["非常健康", "高危流失预警：价值归因不清 + 单点关系依赖", "等续约前再沟通"], answer: 1, explain: "需立即建立多点关系覆盖并重构清晰的业务价值台账。" } },
      { id: "s06", sourcePath: "content/synthesis/06-产品化复制.md", stage: 3, code: "S06", title: "产品化并规模复制：把现场知识变组织资产", tag: "复利核心", conclusion: "每项客户差异必须进入「四选一」决策：主产品能力 / 行业资产包 / 交付工具 / 单独计价的客户特例。", judgment: ["复制单位是产品、连接器、评测集与打法，而非更多人头", "第 N 个客户的定制工时应显著低于第 1 个（定制递减率）"], steps: ["每周从项目日志提取重复问题与人工动作", "用产品化 RFC 记录复用范围、成本与 Owner", "在第 2–4 个客户中验证而非凭第 1 个宣布标准化"], quiz: { q: "检验 FDE 团队是否真正走通产品化复制的核心指标是？", options: ["驻场人数翻倍", "定制递减率：第 N 个同类客户的定制工时显著低于第 1 个", "每个客户独立维护一套代码分支"], answer: 1, explain: "定制工时不下降说明仍在卖人头，未形成复利。" } },
      { id: "s09", sourcePath: "content/synthesis/09-合同与法律实务.md", stage: 3, code: "S09", title: "合同与法律实务：把「对结果负责」写进条款", tag: "商业护栏", conclusion: "范围变更、验收标准、IP 归属、数据授权与退出机制决定 FDE 商业模式能否合法可持续。", judgment: ["合同是 FDE 商业模式的地基而非纯法务事务", "IP 归属必须清晰切分客户数据与通用产品/行业资产"], steps: ["将业务基线与验收口径写入合同附件", "明确通用产品底座与行业资产 IP 归属厂商", "针对 AI 概率性设计合理 SLA 与撤场交接条款"], quiz: { q: "最易导致后续无法跨客户复制的合同隐患是？", options: ["约定季度业务回顾", "把项目沉淀的通用组件与行业资产 IP 全部无条件归属单一客户", "约定数据脱敏规范"], answer: 1, explain: "必须清晰切分客户专有数据与通用平台资产的知识产权。" } },
      { id: "s12", sourcePath: "content/synthesis/12-单位经济学模型.md", stage: 3, code: "S12", title: "单位经济学模型：毛利与服务陷阱的分水岭", tag: "财务视角", conclusion: "高人力成本叠加推理算力通胀，只有靠可复用资产压缩后续维护 FTE 并靠 NDR 扩购，模式才能跑正。", judgment: ["中国客单价与项目制结构不同，不可照搬美国免费试点模型", "纯按结果收费需警惕归因争议与现金流账期"], steps: ["核算 FDE 人力 + 推理算力 + 免费试点全口径成本", "测算单客 3 年毛利曲线与盈亏平衡 ACV", "优先采用「基础平台费 + 结果分成」混合定价"], quiz: { q: "关于「按结果收费」的商业判断，哪项最贴近现实？", options: ["所有场景无脑纯按结果收费", "需警惕归因争议与账期，更适合基础订阅 + 清晰可审计结果分成", "免费试点做越久越划算"], answer: 1, explain: "清晰基线与健康现金流是结果定价成立的前提。" } },
      { id: "s07", sourcePath: "content/synthesis/07-组织人才商业.md", stage: 4, code: "S07", title: "组织、人才与最小 Pod 模型", tag: "团队搭建", conclusion: "用「FDE Lead + Product/Platform + Domain/Data + 客户侧 Owner」最小 Pod 替代全能超人幻想。", judgment: ["单人 FDE 易因精力与能力盲区延期", "FDE 必须与核心产品路线图决策机制正式连通"], steps: ["建立业务洞察、系统拆解与沟通审美的能力矩阵", "用真实客户案例拆解与复盘面试替代纯算法题", "每季度审计是否因销售压力产生永久客户分叉"], quiz: { q: "最容易让 FDE 退化为救火外包队的组织做法是？", options: ["建立产品 RFC 回流机制", "直接挂在销售部下且仅按短期签约额与人天工时考核", "配置客户侧具名业务 Owner"], answer: 1, explain: "纯销售配额与工时考核会迅速瓦解产品化飞轮。" } },
      { id: "s08", sourcePath: "content/synthesis/08-中国落地风险伦理.md", stage: 4, code: "S08", title: "中国落地、风险与职业伦理", tag: "本土实战", conclusion: "正视中国项目制采购、私有化约束与低价人力竞争，用「原厂打样 → 资产固化 → 伙伴复制 → 质量回流」破局。", judgment: ["AI 落地是一把手工程，需化解一线员工抵触", "坚守如实报告指标、数据主权与不制造永久依赖红线"], steps: ["资格阶段前置客户成熟度与部署约束分级", "厘清原厂、集成商伙伴与客户权责边界", "设计人机协作与专家经验正向激励机制"], quiz: { q: "中国传统企业 AI 落地反复印证的最大非技术卡点是？", options: ["缺少大模型 API", "数据基础薄弱 + 缺乏一把手推动导致跨部门协同与员工抵触难解", "企业没有痛点"], answer: 1, explain: "Datawhale 24 案例与多篇访谈均印证数据打底与一把手工程的决定性作用。" } },
      { id: "s11", sourcePath: "content/synthesis/11-中国落地合规手册.md", stage: 4, code: "S11", title: "中国落地合规手册：法规、信创与采购适配", tag: "合规底线", conclusion: "数据合规三法、AI 生成内容标识、信创技术栈与国企采购流程必须在资格与架构期前置处理。", judgment: ["合规不是上线前补材料，而是直接改变技术选型的约束", "国企采购需把敏捷验证嵌入招投标与阶段验收节点"], steps: ["识别行业监管级别与信创适配清单", "明确数据分类分级与本地/专有云边界", "落实内容标识与全链路审计日志"], quiz: { q: "面对央国企或强监管行业，信创与数据合规应在何时评估？", options: ["验收前补文档", "在客户资格审查与架构设计最前端显式评估", "全权交给客户 IT 自行解决"], answer: 1, explain: "合规与信创约束直接决定交付成本与可行性，必须前置。" } },
      { id: "s13", sourcePath: "content/synthesis/13-绩效与激励体系.md", stage: 4, code: "S13", title: "绩效与激励体系：双侧指标与失败容忍", tag: "激励设计", conclusion: "采用「客户结果 + 组织复用资产」双侧指标，以有效利用率替代传统工时利用率，建立失败容忍制度。", judgment: ["纯工时利用率鼓励把项目做重做长", "将产品化 RFC 采纳数纳入晋升与奖金核心权重"], steps: ["设定客户结果/组织资产/交付效率/成长四维 OKR", "用非专有工时占比与周期下降率量化复用率", "正向认可因触碰红线及时止损的团队"], quiz: { q: "只用咨询业「工时利用率」考核 FDE 会引发什么副作用？", options: ["加速沉淀标准产品", "团队为填满工时倾向做重定制，失去产品化动力", "续约率翻倍"], answer: 1, explain: "工时导向与产品化复用存在根本利益冲突。" } },
      { id: "ext-fail", sourcePath: "content/extended/03-FDE失败模式手册.md", stage: 4, code: "EXT", title: "FDE 失败模式手册：11 大陷阱与早期预警", tag: "避坑指南", conclusion: "涵盖项目级（Demo 进不了生产、范围蔓延、数据不可达、关键人离职）、组织级与商业级共 11 类反模式。", judgment: ["80%–90% 落地失败源于前期问题定义模糊与边界失控", "建立 FDE-CS 标准化交接门与召回机制防撤场即流失"], steps: ["周会必查数据延期、范围膨胀、Champion 活跃与专有工时四红灯", "执行标准化 FDE-CS 交接门后再有序撤场", "对中止项目输出无指责复盘并更新资格表"], quiz: { q: "以下哪项属于商业级典型失败模式？", options: ["使用 MCP 连接企业系统", "免费试点转化过低、客户压低基线或毛利率持续为负", "签署撤场知识转移清单"], answer: 1, explain: "商业级陷阱直接决定模式能否活下来。" } }
    ];

    const ROLE_FRAMEWORKS = {
      vendor: [
        { badge: "底线 01", title: "严守客单价与场景适配红线", color: "cyan", points: ["欧美市场 ACV 长期低于 $25万–$50万，或中国单价低于 ¥70万–100万且无订阅扩展空间，切忌自建全职驻场 FDE。", "低客单场景果断转向自助配置产品（Decagon 模式）、标准模板或「原厂打样 + SI 分润」（Kimi / 腾讯云模式）。", "仅在需穿透复杂遗留系统、强监管行业或跨界探索新客群时重度投入 FDE。"] },
        { badge: "底线 02", title: "确立「产品回流」铁律与季度四审", color: "emerald", points: ["把「每名 FDE 撬动的 ARR（ARR per FDE）」而非人月计费率设为北极星指标。", "季度硬审：① 通用代码与定制代码边界是否清晰？② 第 2、3 家同类客户工时是否骤降？", "③ 专业服务收入占比是否随时间递减？④ 是否白纸黑字写明「拒绝无复用价值定制」的红线？"] },
        { badge: "底线 03", title: "微型小队（Tiny Team）+ 非配额激励", color: "indigo", points: ["以 2 人以上微型小队（Delta + Echo 互补）替代「全能超人」幻想，避免单人能力盲区带来的延期风险。", "避免给 FDE 下达纯销售 Quota，应按成本价核算服务并与 AE 共同绑定留存与扩购指标。"] }
      ],
      buyer: [
        { badge: "避坑 01", title: "签约前必签「撤离与移交四件套」", color: "amber", points: ["切忌只验收可运行的 Demo，合同必须写明 FDE 退场时的四项法定交付资产：", "① 部署在甲方自有环境且源码/IP 归属甲方的生产系统；② 实时状态健康仪表盘（Health Dashboard）；", "③ 涵盖典型故障与排错的运维手册（Runbook）；④ 能让内部团队 1 天内独立回归验证的专属评测集（Eval Set）。"] },
        { badge: "避坑 02", title: "强制推行「配对交接」过 CIO 检验", color: "cyan", points: ["借鉴 AWS FDE 三阶段移交机制，项目第 1 天即指定甲方内部专属工程 Owner。", "交付后期强制要求甲方工程师主导完成至少一次真实系统变更与评测回归。", "核心检验：外部 FDE 撤离后，自己团队能否独立运行、监控、质疑并安全修改工作流？"] },
        { badge: "避坑 03", title: "审计咨询利益冲突 + 多模型可切换", color: "rose", points: ["麦肯锡、贝恩、凯捷等咨询巨头已直接入股 OpenAI DeployCo，选型时必须要求顾问披露股权与返佣关联。", "在技术底座强制保留多模型路由可切换性（Multi-model Swappability）与最小权限数据隔离边界，防止英国 MOD/NHS 式深度锁定。"] }
      ],
      talent: [
        { badge: "面试穿透 01", title: "识别「换皮 FDE」的四个灵魂拷问", color: "cyan", points: ["①「日常多少比例时间写并上线生产级代码，运行在何处？」（识破纯售前/PPT 顾问）", "②「上季度 FDE 向核心产品/研究团队回流的最近一项发现是什么，总部如何产品化？」（识破定制外包）", "③「绩效中客户业务指标、产品贡献与销售 Quota 权重各是多少？」④「差旅上限与客户自走退出标准是什么？」"] },
        { badge: "能力跃迁 02", title: "2026 薪酬跃迁的两大新兴壁垒", color: "indigo", points: ["技术新壁垒：在扎实 Python/TS 与复杂 SQL 之外，掌握 LLM 生产运维、业务级自定义 Evals、MCP 与 Agent Skills 封装及安全护栏。", "业务新壁垒：模糊问题拆解（Technical Decomp）、一线隐性例外挖掘与跨部门（IT/法务/业务）共识推动力。"] },
        { badge: "履历原则 03", title: "用业务结果替代框架堆砌", color: "emerald", points: ["AI 让「写代码」本身日益廉价，脱颖而出的履历不再罗列「调用过多少炫酷框架」。", "而是用一行清晰数据证明：「我深入真实混乱的业务现场，亲手将哪一项核心经营指标安全、可持续地推高了多少。」"] }
      ]
    };

    // =========================================================================
    // 5. QUALIFICATION, LIGHTHOUSE, SANDBOX, GLOSSARY & EVIDENCE DATA
    // =========================================================================
    const QUAL_DIMENSIONS = [
      { id: "pain", name: "痛点强度", desc: "当前问题是否造成明确的收入、成本、风险或时间损失？" },
      { id: "value", name: "价值可测", desc: "是否有当前基线、目标指标和复核周期？" },
      { id: "data", name: "数据可达（红线项）", desc: "数据、接口、权限和业务专家是否能真实进入？", veto: true },
      { id: "commit", name: "组织承诺（红线项）", desc: "是否有 Sponsor、业务 Owner 和真实用户投入？", veto: true },
      { id: "prod", name: "生产可行", desc: "是否具备部署、运维、回滚和风险承担能力？" },
      { id: "rep", name: "复制潜力", desc: "是否代表一类客户，而不是孤立特例？" }
    ];

    const LIGHTHOUSE_DIMENSIONS = [
      { id: "lh_pain", name: "痛点与紧迫性", weight: 20 },
      { id: "lh_sponsor", name: "Sponsor 与决策效率", weight: 20 },
      { id: "lh_data", name: "数据与系统可达性", weight: 15 },
      { id: "lh_cocreate", name: "共建投入度", weight: 15 },
      { id: "lh_proof", name: "价值可证明性", weight: 15 },
      { id: "lh_copy", name: "跨客户复制性", weight: 15 }
    ];

    const LIGHTHOUSE_REDLINES = [
      { id: "rl_owner", label: "没有具名的生产决策人（Sponsor）" },
      { id: "rl_data", label: "拒绝提供验证期必要真实数据" },
      { id: "rl_scope", label: "持续追加无边界的一次性特例需求" },
      { id: "rl_free", label: "只要求长期免费 Demo，拒绝签署契约" }
    ];

    const SANDBOX_SCENARIOS = [
      {
        id: "sc-1", tag: "商业陷阱 · 概念验证坟墓",
        title: "场景一：大客户要求免费做 3 个月 PoC 且暂不给真实数据",
        prompt: "某头部客户品牌极大，提出「先用脱敏假数据免费做 3 个月试点，效果惊艳再走采购」，且尚未指定业务 Owner。",
        options: [
          { text: "立刻答应，先拿下大厂标杆案例最重要", ok: false, feedback: "高危陷阱！同时触碰无决策人、无真实数据、无限期免费三条红线，极易滑入概念验证坟墓并拖垮毛利。" },
          { text: "改签 2–4 周时间盒 MVD 契约：明确真实样本、具名 Owner 与达标转付费条款，否则暂缓", ok: true, feedback: "正确打法！用窄闭环、短时间盒和明确停止条件验证真实购买意愿，保护稀缺 FDE 资源。" },
          { text: "派实习生随便搭个界面应付一下", ok: false, feedback: "应付式 Demo 透支品牌信任，违背 FDE 对结果负责的底线。" }
        ]
      },
      {
        id: "sc-2", tag: "中国本土 · 组织阻力",
        title: "场景二：老板力推 AI 提效，但一线专家隐瞒真实变通技巧",
        prompt: "进场后你发现业务专家只讲「纸面合规流程」，私下担心「教会 AI 自己会被优化」，导致智能体一遇边缘例外即崩溃。",
        options: [
          { text: "绕开一线员工闭门写完系统直接强制上线", ok: false, feedback: "规则失真且上线无人使用，会在采用阶段彻底失败。" },
          { text: "联动一把手明确「减负提效而非裁员」定位，设计人机协作（HITL）保留专家决策权与经验激励", ok: true, feedback: "精准破局！一线实践反复印证：必须化解一线恐惧并把专家经验转化为正向激励。" },
          { text: "向老板告状要求处罚不配合员工", ok: false, feedback: "激化对立只会让隐性部落知识彻底封闭，项目陷入僵局。" }
        ]
      },
      {
        id: "sc-3", tag: "产品化张力 · 服务陷阱",
        title: "场景三：已付费客户不断追加孤立定制需求且希望免费包含",
        prompt: "客户认可团队但连续提出 5 个只有其内部特殊流程才用的定制功能，希望包含在原年费里。",
        options: [
          { text: "为维护关系全部免费接单开发", ok: false, feedback: "迅速滑向「需求蝗虫」与「服务陷阱」，导致定制递减率失效、毛利转负与代码分叉。" },
          { text: "启动「四选一」评估：共性抽象进主产品/行业包排期 RFC；纯特例按变更条款单独计价并明示维护边界", ok: true, feedback: "标准 FDE 产品化治理！守住定制递减率与单位经济学底线。" },
          { text: "生硬拒绝一切新需求", ok: false, feedback: "会错失从现场发现跨客户产品机会的窗口。" }
        ]
      },
      {
        id: "sc-4", tag: "买方治理 · CIO 检验",
        title: "场景四：AI 准确率达 88%，客户要求下周全员 500 人上线并撤场",
        prompt: "试点跑通准确率 88%，老板兴奋要求立刻全量推开，同时销售希望 FDE 立刻抽身打下一单。",
        options: [
          { text: "立刻全量切换并撤离去签下一单", ok: false, feedback: "12% 错误率在全量流量下会引爆事故，且缺乏移交四件套会导致撤场即弃用。" },
          { text: "补齐 12% 异常的人工复核与校准飞轮，灰度扩面，并完成源码/看板/Runbook/Eval 移交与甲方配对演练后再撤场", ok: true, feedback: "专业稳健！既过生产就绪门，也通过「CIO 检验标准」，保障高留存与口碑复利。" },
          { text: "无限期拖延直到准确率 100%", ok: false, feedback: "概率性系统追求 100% 会陷入无限研发，正确解法是工程护栏 + HITL 兜底长尾。" }
        ]
      }
    ];

    const GLOSSARY_TERMS = [
      { term: "FDE（前线部署工程师）", def: "扎进客户现场、对业务结果负责、并把现场能力反哺产品的跨边界工程师。" },
      { term: "Ontology（本体）", def: "将企业数据「名词」与带权限校验的业务「动词/动作」结合的语义层。" },
      { term: "Harness Engineering（驾驭工程）", def: "模型权重之外的运行时控制层：检索、状态记忆、权限隔离、MCP 与轨迹级 Evals。" },
      { term: "Bootcamp（训练营）", def: "客户带真实数据来，1–5 天做出可用原型，高管当场拍板的验证机制。" },
      { term: "Echo / Delta", def: "Palantir 双人组合：Echo 读懂业务与博弈，Delta 动手写生产代码。" },
      { term: "双向蒸馏（砂利道→高速路）", def: "客户侧沉淀部落知识，平台侧抽象为通用模块，使后续客户工时骤降。" },
      { term: "Service-as-Software", def: "服务即软件：AI 直接交付完成的工作成果，切入 4.6 万亿美元人力服务预算。" },
      { term: "CIO 检验标准", def: "外部 FDE 撤离后，甲方团队能否独立运行、监控、质疑并安全修改这套智能体工作流。" },
      { term: "概念验证坟墓", def: "无限期、无量化指标、无具名裁判的试点，做着做着就不了了之。" },
      { term: "MVD（最小可行部署）", def: "用最小工程投入，在真实业务环境里验证一次可衡量价值真实发生。" },
      { term: "影子工作法", def: "坐在真实用户旁观察其真实一天，而非仅靠会议听需求。" },
      { term: "灯塔客户", def: "具备问题代表性、数据可达与跨客户复制价值的标杆客户。" },
      { term: "需求蝗虫", def: "预算足、需求旺，但不断提孤立特例吸干团队又不产生复利的客户。" },
      { term: "NRR / NDR（净收入留存）", def: "同一批老客户今年比去年多付还是少付（Palantir 26Q3 达 165%）。" },
      { term: "ARR per FDE", def: "每名 FDE 撬动的年度经常性收入，衡量产品化杠杆的北极星指标。" },
      { term: "定制递减率", def: "第 N 个同类客户的定制工时应显著低于第 1 个，不降即沦为外包。" },
      { term: "服务陷阱（Services Trap）", def: "缺乏平台骨架却堆人力驻场，沦为低毛利、增收不增利的迷你外包。" },
      { term: "按结果收费", def: "客户不为软件坐席付费，而为端到端解决的业务问题付费。" },
      { term: "40 法则（Rule of 40）", def: "收入增速加调整后经营利润率，软件业健康度标尺（40 及格）。" },
      { term: "Evals（评估体系）", def: "给模糊业务质量建可量化标尺的工程体系，也是结果计费地基。" },
      { term: "MCP（模型上下文协议）", def: "Anthropic 主导的开放协议，将模型连接外部企业工具标准化。" },
      { term: "部落知识（Tribal Knowledge）", def: "深埋于资深员工头脑中的隐性例外规则，通用 RAG 无法凭空生成。" }
    ];

    
    const REFERENCES_INDEX = [
      { type: "知识库基底", title: "fantoagi/fde-site：FDE 全景学习站（书稿、13 综合主题、工具箱、访谈与证据台账）", url: "https://github.com/fantoagi/fde-site" },
      { type: "深度调研", title: "《大模型 FDE 模式演进与实践》深度调研文档（2026.11）", url: "https://docs.google.com/document/d/15thpB52AHwwzOQNCvlK5j77uX2Pu1aW0bwfUluOvpLo/edit?usp=sharing" },
      { type: "政策文件", title: "工信部办公厅《关于开展人工智能应用服务商培育专项行动的通知》（工信厅科函〔2026〕414 号）", url: "https://timeline.sohu.com/news/ts20ub63AQ" },
      { type: "官方实践", title: "OpenAI：What FDE means at OpenAI（半导体 Codex 重构与电信语音工程复盘）", url: "https://openai.com/index/forward-deployed-engineering-means/" },
      { type: "官方发布", title: "OpenAI launches DeployCo / AWS invests $1B in Forward Deployed AI Engineers", url: "https://www.aboutamazon.com/news/aws/aws-1-billion-forward-deployed-ai-engineers" },
      { type: "上市公司财报", title: "Lear × Palantir 五年合作扩展与 IDEA 成本节约披露", url: "https://www.lear.com/newsroom/palantir-and-lear-announce-five-year-partnership-expansion-to-accelerate-automotive-technology-transformation-ybzjj" },
      { type: "上市公司财报", title: "明略科技（02718.HK）2026 年中期业绩：智能体化服务收入同比增长 605.7%", url: "https://www.mininglamp.com/news/8419/" },
      { type: "学术实证", title: "Oracle AI：Can LLM Agents Be Forward-Deployed Engineers? (arXiv:2611.03551)", url: "https://arxiv.org/abs/2611.03551" },
      { type: "行业洞察", title: "a16z：Trading Margin for Moat & 腾讯研究院《FDE 模式行业观察与实践报告》", url: "https://a16z.com/services-led-growth/" },
      { type: "路线辩论", title: "Decagon Anti-FDE 观点 & CIO.com（Anthropic × FIS / Gartner 70% 弃用预警）", url: "https://www.cio.com/article/4167981/anthropics-financial-agents-expose-forward-deployed-engineers-as-new-ai-limiting-factor.html" },
      { type: "中国一手案例", title: "Datawhale FDE 案例 100（第一册）——24 个中国 FDE 一手落地案例", url: "https://fde100.datawhale.cn" },
      { type: "社区案例包", title: "飞书 AI 绝活大会 LIVE #7（Shared Agent）& LIVE #8（传统企业 FDE）", url: "https://bytedance.larkoffice.com/docx/YEMWdbsW4omorJxm62RcNGtVnWb" }
    ];

    const EVIDENCE_CLAIMS = [
      { id: "CLM-S01-001", theme: "s01", confidence: "high", sources: 10, text: "FDE 的核心边界不是驻场，而是对业务结果负责、能够影响产品，并把现场差异沉淀为可复用能力。", conclusion: "以结果责任、产品改权、复用资产与可撤场性作为四项主标准。" },
      { id: "CLM-S02-001", theme: "s02", confidence: "high", sources: 11, text: "真问题必须同时通过痛点、价值、可达性、组织承诺与可复用性验证，Demo 不能替代真实环境中的 MVD。", conclusion: "项目开始前必须写明数据不可达、无人负责等停止条件。" },
      { id: "CLM-S03-001", theme: "s03", confidence: "medium", sources: 7, text: "灯塔客户的价值不在品牌最大，而在问题代表性、付费与执行能力、数据可达性及形成可验证案例的可能性。", conclusion: "把问题代表性和执行力放在品牌声量之前。" },
      { id: "CLM-S04-001", theme: "s04", confidence: "high", sources: 10, text: "从 Demo 进入生产需要同时通过价值、质量、安全、集成、运维和组织采用，而不是只完成技术上线。", conclusion: "任何安全红线、责任人缺失或无法回滚都应阻止上线。" },
      { id: "CLM-S05-001", theme: "s05", confidence: "medium", sources: 9, text: "续约与扩展来自持续可见的业务价值和客户能力提升；若增长只能依赖增加交付人力，商业模型并未成立。", conclusion: "用客户健康分、价值兑现记录与单位经济性共同决策。" },
      { id: "CLM-S06-001", theme: "s06", confidence: "high", sources: 10, text: "复制的最小单位不是项目代码，而是经过复盘的产品能力、模板、连接器、评测集与打法手册。", conclusion: "用后续客户的交付缩短和质量提升验证是否真正完成蒸馏。" },
      { id: "CLM-S08-001", theme: "s08", confidence: "medium", sources: 9, text: "中国落地不能把私有化、项目制和生态伙伴当成附录变量，它们会直接改变客户选择、定价与撤场方式。", conclusion: "显式记录监管、采购习惯与伙伴边界，避免照搬海外默认条件。" },
      { id: "CLM-S10-001", theme: "s10", confidence: "high", sources: 2, text: "Evals 是 FDE 区别于传统实施工程师的标志性技能，AI 系统质量必须通过可量化的评测集与回归测试保障。", conclusion: "红线指标一票否决是生产放行的必要条件。" },
      { id: "CLM-S12-001", theme: "s12", confidence: "high", sources: 2, text: "FDE 模式的单位经济学核心矛盾是高人力成本与可复用性的张力，毛利率是商业模式成立的生命线。", conclusion: "中国市场客单价低于美国，需单独测算盈亏平衡 ACV 与 LTV/CAC。" },
      { id: "CLM-S13-001", theme: "s13", confidence: "medium", sources: 5, text: "FDE 绩效考核必须采用双侧指标（客户结果与组织资产同时成立），不能照搬咨询业利用率或纯项目收入。", conclusion: "以有效利用率与复用率替代纯工时考核，并建立失败容忍制度。" }
    ];

    const PROD_READINESS_CHECKS = [
      { group: "价值与采用", color: "cyan", items: [
        { id: "pr1", label: "真实任务结果相对基线可复核" },
        { id: "pr2", label: "真实用户已重复使用，而不只是演示" },
        { id: "pr3", label: "业务 Owner 与 Champion 具名明确" },
        { id: "pr4", label: "培训、支持与客户接棒计划完成" }
      ]},
      { group: "工程与运行", color: "indigo", items: [
        { id: "pr5", label: "容量、延迟、成本与稳定性达标" },
        { id: "pr6", label: "监控、告警、日志与 SLO 可用" },
        { id: "pr7", label: "版本、配置与模型制品可追溯" },
        { id: "pr8", label: "回滚、降级与人工接管完成演练" }
      ]},
      { group: "数据安全与控制", color: "emerald", items: [
        { id: "pr9", label: "身份、权限与租户数据边界验证" },
        { id: "pr10", label: "高风险动作有策略阻断或人工复核" },
        { id: "pr11", label: "负面评测、越权测试与异常输入覆盖" },
        { id: "pr12", label: "审计记录可追溯谁在何时做了什么" }
      ]},
      { group: "责任放行", color: "amber", items: [
        { id: "pr13", label: "所有关键风险均有具名 Owner" },
        { id: "pr14", label: "未关闭问题有接受人、期限与补偿控制" },
        { id: "pr15", label: "已交付运维手册与专属回归评测集" },
        { id: "pr16", label: "客户生产负责人完成最终签字接棒" }
      ]}
    ];
