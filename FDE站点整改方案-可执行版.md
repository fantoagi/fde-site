# FDE 全景学习站 — 整改方案（可执行版）

> **方案版本**：v1.0  
> **生成日期**：2026-09-03  
> **基于评审**：《FDE站点深度评审报告》（综合评分 62/100）  
> **适用项目**：D:\fde-site  
> **执行原则**：先修事实错误与安全漏洞，再补内容短板，最后做工程优化

---

## 〇、操作类型说明

本方案将所有整改项分为两类：

| 类型 | 标记 | 含义 | 执行方式 |
|------|------|------|---------|
| **A类：可立即由工具直接执行** | 🟢 工具可执行 | 修改站点自有文件（综合主题、工具箱、证据台账、前端代码、fde-reference、构建脚本），不涉及范冰书稿原文和腾讯研究院报告原文 | 可由本系统直接修改文件并验证 |
| **B类：需原作者/用户确认后执行** | 🟡 需确认 | 修改范冰书稿原文（content/00-12*.md）、腾讯研究院报告原文（content/research/01-13*.md），或决定新增专题是否需要同步修改原文层 | 给出精确修改建议，由用户确认后执行；或仅在站点层（综合主题/证据台账）标注勘误，不动原文 |

**处理原则**：
- 范冰书稿和腾讯报告是"原始资料层"，站点原则上不覆盖或改写原文（README 第27行明确："综合主题只新增解释层，不覆盖或改写原文"）。
- 因此，书稿原文的事实错误采用**双轨处理**：① 在证据台账中登记为"已核验-与事实不符"并记录正确事实；② 在综合主题对应位置增加"勘误说明"；③ 给出书稿原文的精确修改建议，由原作者/用户决定是否修改原文。
- 站点自有层（synthesis/tools/evidence/governance/extended/fde-reference/js/scripts）的问题全部直接修复。

---

## 一、P0 — 必须立即修复（4项）

### P0-1 🟡 Anthropic-黑石合资公司时间线错误

**问题**：书稿称 OpenAI 5月11日宣布部署公司后"几小时后，Anthropic 被曝出与黑石集团组建对标的合资公司"。实际 Anthropic 公告于 **2026年5月4日**，比 OpenAI 早7天，顺序完全相反。

**涉及文件与位置**：
- `content/01-第1章-FDE的崛起.md` 第140行（原文层，B类）
- `content/evidence/evidence-ledger.yaml`（站点层，A类）
- `content/synthesis/01-认识FDE.md`（站点层，A类，增加勘误说明）

**具体修改**：

#### ① 书稿原文修改建议（B类，需确认）

**原文（第140行）**：
```
然后是巨头们的用脚投票。2026 年 5 月 11 日，OpenAI 宣布成立「部署公司」：自己控股，联合 TPG、贝恩资本、博枫等 19 家顶级资本，初始投资超 40 亿美元，媒体披露投前估值约 100 亿美元，顺手收购了一家有 150 名部署工程师的咨询公司。几小时后，Anthropic 被曝出与黑石集团组建对标的合资公司。两家最大的模型公司，在同一天把「部署」从成本中心升格为战略资产——资本市场用最贵的方式，给 FDE 投了票。
```

**建议改为**：
```
然后是巨头们的用脚投票。2026 年 5 月 4 日，Anthropic 率先宣布与黑石集团（Blackstone）、Hellman & Friedman、高盛组建企业 AI 服务合资公司（后于 7 月正式命名为 "Ode with Anthropic"，资金规模 15 亿美元，聚焦中型企业）。仅仅一周后，5 月 11 日，OpenAI 宣布成立「部署公司」：自己控股，联合 TPG、贝恩资本、博枫等 19 家顶级资本，初始投资超 40 亿美元，媒体披露投前估值约 100 亿美元，顺手收购了一家有 150 名部署工程师的咨询公司 Tomoro。两家最大的模型公司，在一周内先后把「部署」从成本中心升格为战略资产——资本市场用最贵的方式，给 FDE 投了票。
```

**补充正确事实与来源**：
- Anthropic 公告日期：2026年5月4日
- 合资方：Blackstone、Hellman & Friedman、Goldman Sachs
- 公司名称：Ode with Anthropic（2026年7月15日命名）
- 资金规模：15亿美元
- 聚焦：中型企业
- 来源：https://www.anthropic.com/news/enterprise-ai-services-company
- 来源：https://hf.com/anthropic-partners-with-blackstone-hellman-friedman-and-goldman-sachs-to-launch-enterprise-ai-services-firm/

#### ② 证据台账登记（A类，工具可直接执行）

在 `evidence-ledger.yaml` 的 `claims` 数组中新增一条：
```yaml
{
  "id": "CLM-FACT-001",
  "theme": "s01",
  "text": "Anthropic与黑石集团组建企业AI服务合资公司的公告发布于2026年5月4日，早于OpenAI部署公司公告（5月11日）7天；该公司后命名为Ode with Anthropic，规模15亿美元。",
  "claimType": "历史事实",
  "status": "reviewed",
  "confidence": "high",
  "editorialConclusion": "书稿第1章1.3节'几小时后Anthropic被曝出与黑石组建合资公司'的表述与事实不符，时间顺序相反。已在综合主题01增加勘误说明。",
  "applicability": "FDE行业发展史、模型公司部署战略",
  "evidence": [
    {"source": "ext-anthropic-2026-05-04", "locator": "https://www.anthropic.com/news/enterprise-ai-services-company", "supportType": "supports", "note": "Anthropic官方公告，2026年5月4日发布"},
    {"source": "ext-hf-2026-05-04", "locator": "https://hf.com/anthropic-partners-with-blackstone-hellman-friedman-and-goldman-sachs-to-launch-enterprise-ai-services-firm/", "supportType": "supports", "note": "Hellman & Friedman官方公告，确认合资方和日期"}
  ],
  "counterEvidence": [
    {"source": "01", "locator": "#/ch/01/1.3-什么是-FDE", "supportType": "contradicts", "note": "书稿第140行称'几小时后'，与官方公告日期矛盾"}
  ],
  "owner": "站点编辑",
  "reviewedAt": "2026-09-03",
  "reviewDue": "2027-03-01"
}
```

#### ③ 综合主题勘误说明（A类，工具可直接执行）

在 `content/synthesis/01-认识FDE.md` 的"张力分歧"或"站点判断"小节末尾增加：
```markdown
> **勘误说明（2026-09-03）**：书稿第1章1.3节称 OpenAI 5月11日宣布部署公司后"几小时后，Anthropic 被曝出与黑石集团组建对标的合资公司"。经核验官方公告，Anthropic 合资公司实际发布于 **2026年5月4日**，早于 OpenAI 7天，时间顺序相反。该公司后命名为 "Ode with Anthropic"，规模15亿美元。详见证据台账 CLM-FACT-001。
```

**验证方式**：
- 书稿原文修改：人工复核第140行，确认日期、公司名称、合资方均正确
- 证据台账：运行 `python scripts/build_content.py`，确认新主张通过校验且无断链
- 综合主题：浏览器打开 `#/ch/s01`，确认勘误说明显示正常

---

### P0-2 🟢 证据台账扩容与反证机制

**问题**：证据台账仅11条主张，全部为方法论/定义类，无一条事实性主张；counterEvidence 11/11全部为空；与书稿100+事实性主张覆盖率<5%。

**涉及文件**：
- `content/evidence/evidence-ledger.yaml`（主文件）
- `scripts/build_content.py`（需扩展字段校验）
- `content/governance/01-参考资料接入与证据治理.md`（需更新治理规则）

**具体操作**：

#### ① 扩展台账字段结构

在现有字段基础上，为每条主张增加以下字段（向后兼容，旧主张逐步补齐）：

```yaml
{
  "id": "CLM-FACT-XXX",           // 事实性主张用 CLM-FACT- 前缀，方法论用 CLM-SXX-
  "theme": "s01",
  "text": "主张原文",
  "claimType": "数据统计",          // 新增：数据统计/公司案例/薪酬招聘/历史事实/政策法规/技术事实/方法判断/定义与边界
  "factStatus": "verified",         // 新增：verified(已查证)/partial(部分属实)/unverified(无法核实)/contradicted(与事实不符)
  "status": "reviewed",
  "confidence": "high",
  "editorialConclusion": "编辑结论",
  "applicability": "适用边界",
  "sourceClaimLocation": "#/ch/01/1.1",  // 新增：该主张在书稿/报告中的原始位置
  "evidence": [
    {
      "source": "ext-mit-genai-divide-2025",  // 外部来源用 ext- 前缀
      "locator": "https://...",                  // 外部来源直接放URL
      "sourceType": "official",                  // 新增：official(官方)/media(媒体)/research(研究)/interview(访谈)
      "supportType": "supports",
      "note": "说明"
    }
  ],
  "counterEvidence": [ /* 必须主动搜索反证 */ ],
  "owner": "站点编辑",
  "reviewedAt": "2026-09-03",
  "reviewDue": "2027-03-01"
}
```

#### ② 纳入40条事实性主张（抽取范围）

从以下位置抽取，按优先级分三批纳入：

**第一批（10条，高可疑度，立即纳入）**：
| # | 主张 | 来源位置 | factStatus |
|---|------|---------|-----------|
| 1 | MIT NANDA 95%/$30-40B | 第1章1.1节 | verified(口径需精确化) |
| 2 | Indeed 643→5330 +729% | 第1章1.3节 | verified |
| 3 | "165个真实可查案例" | 附录C | partial |
| 4 | GetPerspective薪酬$385K/$610K | 第1章1.4节 | verified |
| 5 | Palantir FDE $21.5万中位数 | 第1章1.7节 | unverified |
| 6 | OpenAI部署公司$40亿/$100亿估值 | 第1章1.3节 | verified(估值为媒体报道) |
| 7 | Anthropic-黑石时间线 | 第1章1.3节 | contradicted |
| 8 | Harvey $110亿估值/$1.9亿ARR | 第8章8.3节 | verified |
| 9 | Gartner 70%放弃预测是分析师个人观点 | 第8章8.3节 | partial |
| 10 | 坦帕综合医院挽救569条生命 | 第8章8.1节 | unverified(归因方法未披露) |

**第二批（20条，中可疑度，1周内纳入）**：从内容评审报告 A.2 节的 M1-M20 中抽取，包括：Palantir历史(M1-M3)、中国薪酬(M5)、Sierra/Decagon/约翰迪尔/BBVA等公司案例(M6-M10)、上海培训班(M13)、Foundation Capital $4.6万亿(M14)、毛利率时间简史(M15)、人均营收对比(M16-M17)、First American/瑞金医院(M18-M19)等。

**第三批（10条，低可疑度+散见数字，2周内纳入）**：Stanford 88%、McKinsey 6%、a16z定调、Salesforce 1000人、谷歌云59岗位、Databricks 1900+客户、德勤FDE业务线、Bob McGrew履历、OpenAI FDE 2→52人、Anthropic应用AI团队扩5倍。

#### ③ 反证登记规则（强制执行）

对每条主张，必须主动搜索并登记以下类型的反证（无反证时填 `[]` 并在 note 中说明"经检索未发现反证"）：
- 口径争议（如95%的六个月窗口、仅认三项财务指标）
- 来源层级问题（如Gartner预测是分析师个人观点而非官方报告）
- 多源数据不一致（如薪酬数据GetPerspective $385K vs FDE Pulse $188K）
- 利益相关方声明（如MIT NANDA自身与企业AI的利益关系）
- 时间线矛盾（如Anthropic-黑石事件顺序）

**已知7处必须立即登记的反证**：
1. FDE起源争议：Palantir首创 vs IT服务公司更早（书稿1.2节末尾自承）
2. 95%失败率口径争议（六个月窗口、仅认三项、样本偏大企业）
3. Gartner 70%预测是分析师Alex Coqueiro个人观点（附录C已标注）
4. FDE薪酬多源不一致（GetPerspective $385K vs FDE Pulse $188K vs Glassdoor $215K）
5. Kuse.ai吴显昆"FDE很难成为好的商业模式"质疑（第8章8.4节）
6. 高德纳2028年70%企业放弃FDE方案预测（第5章/第8章引用）
7. 驻场必要性争议（书稿讨论混合交付 vs 圆桌明确"驻场是例外"）

#### ④ build_content.py 扩展校验

在 `scripts/build_content.py` 的 `load_evidence()` 函数中增加：
- `claimType` 字段必填校验（值必须在预定义枚举内）
- `factStatus` 字段必填校验（仅对 claimType 非"方法判断/定义与边界"的主张）
- `counterEvidence` 非空检查（对 factStatus 为 partial/contradicted/unverified 的主张，counterEvidence 必须非空）
- 外部来源 `source` 以 `ext-` 开头时，`locator` 必须是合法 URL（http/https）

**验证方式**：
- 运行 `python scripts/build_content.py --strict`，确认所有新主张通过校验
- 运行 `python scripts/content_validation_test.py`，确认测试通过
- 浏览器打开证据面板，确认事实性主张显示正常、反证可见
- 人工抽查5条主张，确认来源URL可访问、反证记录准确

---

### P0-3 🟢 新增"FDE合同与法律实务"专题

**问题**：14个完整性维度中唯一"缺失"级别。FDE"对结果负责"和"产品化复制"的法律基础几乎空白。

**涉及文件**：
- 新增：`content/synthesis/09-合同与法律实务.md`（站点层，A类）
- 更新：`content/tools/01-FDE实践工具箱.md`（增加合同模板章节）
- 更新：`js/app.js`（GROUP_LABEL/GROUP_ORDER/FILTERS 增加 synthesis 第9个主题——实际synthesis类型已支持，只需content.js重新构建）

**文档结构大纲**（目标字数：8000-10000字）：

```markdown
---
id: s09
title: 合同与法律实务
type: synthesis
summary: FDE模式的法律基础——合同条款、SLA设计、IP归属、风险承担、数据使用授权与退出机制
---

## 9.1 为什么FDE必须懂合同
- FDE"对结果负责"的承诺必须通过合同条款落地
- 产品化复制的前提是IP归属清晰
- 按结果收费模式需要可量化、可归因、可争议解决的合同结构
- 中国法律环境下的特殊考量（格式条款、消费者权益、数据合规）

## 9.2 FDE合同核心条款清单
### 9.2.1 范围与变更管理
- 工作说明书(SOW)的编写要点：场景、目标、交付物、排除项
- 范围变更控制流程：变更请求→影响评估→书面确认→预算调整
- "客户不断追加需求"的防御条款：变更冻结期、变更配额、超范围计费
### 9.2.2 交付物定义与验收标准
- 交付物分类：代码/文档/配置/培训/知识转移/系统上线
- 功能验收 vs 结果验收：两种验收模式的适用场景与条款设计
- 验收周期、异议期、视为验收条款
- "客户迟迟不验收"的防御机制
### 9.2.3 付款节奏与结构
- 里程碑付款：首付款/交付款/验收款/质保金的比例参考
- 按结果收费：基线设定、测量方法、归因规则、争议解决、最低保底
- 订阅+部署费混合模式
- 付款逾期的违约金与暂停服务权
### 9.2.4 保密与数据使用授权
- NDA条款：保密信息定义、例外、期限、返还/销毁
- 数据使用授权的四种模式：①仅项目使用 ②脱敏后产品改进 ③模型训练授权 ④数据共有
- 客户数据的返还与删除条款
- 数据泄露的通知义务与责任上限
### 9.2.5 知识产权归属
- IP归属的三种模式及适用场景：
  - 模式A：客户所有（客户专有开发，高客单价，不可复用）
  - 模式B：供应商所有（通用组件/产品能力，免费或低价交付，复用驱动）
  - 模式C：共有（联合开发，行业标准，需明确各自使用范围）
- 背景IP（Pre-existing IP）的许可条款
- 前景IP（Foreground IP）的归属与交叉许可
- 开源软件使用与合规声明
- "现场发现的通用模式/组件"的归属——这是FDE产品化复制的核心法律条款
### 9.2.6 退出与终止
- 提前终止的条件：客户方违约/供应商方违约/便利终止
- 终止后的知识转移义务与费用
- 终止后的系统维护责任与过渡期
- 终止后的IP许可问题（已交付代码的继续使用权）
- 撤场清单与交接文档要求

## 9.3 AI系统SLA设计指南
### 9.3.1 AI系统SLA与传统软件SLA的本质差异
- 模型输出的不确定性：无法承诺100%准确率
- 模型版本迭代：性能可能随版本变化
- 数据依赖：输出质量依赖客户输入数据质量
### 9.3.2 SLA分层设计
- 服务可用性SLA：系统正常运行时间（如99.9%）
- 响应时间SLA：API延迟P50/P95/P99
- 模型质量SLA：准确率/召回率/F1的基线与最低保障（需明确测试集与评测方法）
- 结果SLA：业务指标达成率（如解决率≥X%），需明确归因规则
- 人工复核SLA：高风险场景的人工审核响应时间
### 9.3.3 SLA违约的救济机制
- 服务积分(Service Credit) vs 退款 vs 终止权
- 违约累积与升级机制
- 免责条款：不可抗力、客户原因、第三方模型供应商原因
- 责任上限：通常为过去12个月服务费的倍数（如12倍），需注意中国法律下的合理性

## 9.4 风险承担与责任限制
### 9.4.1 项目失败的成本承担
- "做成了才付钱"模式的风险分配：前期投入谁承担？
- 固定总价 vs 时间材料(T&M) vs 结果付费的风险分配对比
- 风险共担条款：达到里程碑双方分成、未达到按比例分担
### 9.4.2 模型输出错误的责任划分
- AI生成错误信息导致客户损失的责任链：模型供应商→FDE/集成方→客户
- 高风险场景（医疗/金融/法律）的强制人工复核条款
- "AI辅助决策，最终决策权在人"的免责声明与实际效力
### 9.4.3 数据泄露与安全事件
- 数据泄露的通知时限（中国《个人信息保护法》要求立即通知）
- 责任上限与例外（故意/重大过失不适用责任上限）
- 网络安全保险的考虑

## 9.5 中国法律环境特殊考量
### 9.5.1 格式条款与消费者权益
- B2B合同中格式条款的效力（《民法典》第496-498条）
- 免责条款的提示说明义务
- "最终解释权归乙方所有"等条款的无效风险
### 9.5.2 数据合规
- 《数据安全法》《个人信息保护法》下的数据处理者义务
- 数据出境安全评估（如需跨境传输）
- 生成式AI服务备案（如面向公众提供服务）
### 9.5.3 知识产权司法实践
- 中国法院对软件外包合同中IP归属的认定趋势
- 通用组件/框架的IP归属争议案例
- 开源软件合规的司法案例

## 9.6 合同模板与检查清单
### 9.6.1 FDE项目合同必备条款检查清单（30项）
### 9.6.2 SOW模板（简化版）
### 9.6.3 数据使用授权条款模板（四种模式各一）
### 9.6.4 IP归属条款模板（三种模式各一）
### 9.6.5 按结果收费条款模板（含基线设定与归因规则）

## 9.7 实践步骤
1. 签约前：用30项检查清单审核合同，标记高风险条款
2. 签约中：重点谈判IP归属、数据使用授权、验收标准、责任上限
3. 交付中：所有范围变更必须书面确认，保留邮件/工单记录
4. 验收时：按合同约定的验收标准执行，异议期内书面提出
5. 撤场时：执行撤场清单，签署交接确认书

## 9.8 交付物
- FDE合同必备条款检查清单（30项）
- SOW简化模板
- 数据使用授权条款模板（4种模式）
- IP归属条款模板（3种模式）
- 按结果收费条款模板
- AI系统SLA设计指南

## 9.9 案例
- Palantir政府项目"做成了才付钱"安排的合同结构分析
- Sierra按"已解决会话"收费的合同条款设计
- Cresta客户合同中的IP归属与产品回流条款

## 9.10 待验证问题
- 中国法院对"按结果收费"模式中归因争议的裁判倾向（需检索裁判文书网）
- FDE现场产生的通用组件在未明确约定时的IP归属（需检索案例）
- AI生成内容错误导致损失时，集成方(FDE)的责任比例（需检索案例）

## 9.11 证据摘要
（引用相关法律法规、合同范本、案例）
```

**验证方式**：
- 运行 `python scripts/build_content.py`，确认新主题通过构建
- 浏览器打开 `#/ch/s09`，确认页面渲染正常、目录导航正确
- 人工审核合同模板条款的法律准确性（建议由有法律背景的人员复核）
- 确认工具箱中新增的合同检查清单与专题内容一致

---

### P0-4 🟢 前端 XSS 风险修复

**问题**：`js/app.js` 第131行 `referenceMetaPanel()` 直接将 `meta.original_url` 写入 href，未校验 URL scheme，`javascript:` 链接可执行脚本。

**涉及文件**：`js/app.js` 第119-132行

**具体修改**：

#### ① 增加 safeUrl 工具函数

在 `js/app.js` 顶部的工具函数区域（`esc` 函数附近，约第20-30行）增加：

```javascript
  function safeUrl(url) {
    if (!url || typeof url !== 'string') return '#';
    try {
      var u = new URL(url, window.location.href);
      return (u.protocol === 'http:' || u.protocol === 'https:') ? url : '#';
    } catch (e) {
      return '#';
    }
  }
```

#### ② 修改 referenceMetaPanel 中的链接渲染

将第131行：
```javascript
      '</dl><a class="reference-original" href="' + esc(meta.original_url) + '" target="_blank" rel="noopener">打开原始来源 ↗</a></section>';
```
改为：
```javascript
      '</dl><a class="reference-original" href="' + safeUrl(meta.original_url) + '" target="_blank" rel="noopener noreferrer">打开原始来源 ↗</a></section>';
```

#### ③ 同步修复 evidencePanel 中的 locator 链接（纵深防御）

在 `evidencePanel()` 函数（约第101-105行）中，对 `item.locator` 增加前缀校验：
```javascript
// 将直接写入 href 的 locator 改为：
var locatorHref = (item.locator && item.locator.indexOf('#/ch/') === 0) ? esc(item.locator) : '#';
```

#### ④ build_content.py 增加 original_url scheme 校验

在 `scripts/build_content.py` 的 `load_references()` 函数中，对 `original_url` 增加校验：
```python
if metadata.get('original_url'):
    if not re.match(r'^https?://', metadata['original_url']):
        errors.append(f"参考文档 {metadata.get('id','?')} 的 original_url 必须为 http/https 协议: {metadata['original_url']}")
```

**验证方式**：
- 浏览器打开任意参考资料页面（如 `#/ch/ref-sv101-fde-deployco-2026-01`），确认"打开原始来源"链接正常工作
- 手动测试：在浏览器控制台执行 `window.location.hash = '#/ch/ref-test'` 并构造一个 original_url 为 `javascript:alert(1)` 的临时对象，确认 safeUrl 返回 `#`
- 运行 `python scripts/build_content.py`，确认 original_url 校验生效
- 运行 `node scripts/smoke_test.js`，确认无回归

---

## 二、P1 — 高优先级（8项）

### P1-1 🟢 version-manifest 新增 JSON Schema

**问题**：`fde-reference/deployment/version-manifest.example.yaml` 无对应 JSON Schema，DEPLOY-01 控制项引用了它但无法校验完整性，`REPLACE` 占位符未替换就部署时无法自动检测。

**涉及文件**：
- 新增：`fde-reference/deployment/version-manifest.schema.json`
- 更新：`fde-reference/control-mapping.yaml`（DEPLOY-01 增加 schema 引用）

**新增 schema 内容**（约120行）：

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://fde-site.local/schemas/version-manifest.schema.json",
  "title": "FDE Deployment Version Manifest",
  "description": "版本清单：记录一次部署的所有制品版本、兼容矩阵和审批证据",
  "type": "object",
  "required": ["manifest_version", "protocol", "application", "images", "runtime", "model", "evidence"],
  "additionalProperties": false,
  "properties": {
    "manifest_version": {"type": "string", "const": "2"},
    "protocol": {
      "type": "object",
      "required": ["standards_reference_spec", "production_spec"],
      "properties": {
        "standards_reference_spec": {"type": "string", "description": "规范参考基线，如 2026-07-28 GA"},
        "production_spec": {"type": "string", "description": "生产运行基线，已锁定并完成兼容验证的版本"}
      }
    },
    "application": {
      "type": "object",
      "required": ["name", "version", "git_commit"],
      "properties": {
        "name": {"type": "string"},
        "version": {"type": "string"},
        "git_commit": {"type": "string", "pattern": "^[a-f0-9]{7,40}$"}
      }
    },
    "images": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": ["name", "repository", "digest"],
        "properties": {
          "name": {"type": "string"},
          "repository": {"type": "string"},
          "tag": {"type": "string"},
          "digest": {"type": "string", "pattern": "^sha256:[a-f0-9]{64}$", "description": "禁止使用 latest，必须固定 digest"}
        }
      }
    },
    "hardware": {
      "type": "object",
      "properties": {
        "gpu_model": {"type": "string"},
        "gpu_count": {"type": "integer", "minimum": 0},
        "cpu_arch": {"type": "string", "enum": ["x86_64", "arm64"]},
        "memory_gb": {"type": "number", "minimum": 0}
      }
    },
    "runtime": {
      "type": "object",
      "required": ["os", "container_runtime"],
      "properties": {
        "os": {"type": "string"},
        "kernel_version": {"type": "string"},
        "container_runtime": {"type": "string", "enum": ["docker", "containerd", "cri-o"]},
        "cuda_version": {"type": "string"}
      }
    },
    "model": {
      "$ref": "model-manifest.schema.json"
    },
    "compatibility_matrix": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["component_a", "component_b", "tested", "result"],
        "properties": {
          "component_a": {"type": "string"},
          "component_b": {"type": "string"},
          "tested": {"type": "boolean"},
          "result": {"type": "string", "enum": ["pass", "fail", "partial", "untested"]}
        }
      }
    },
    "security_tests": {
      "type": "object",
      "properties": {
        "vulnerability_scan": {"type": "object", "properties": {"tool": {"type": "string"}, "critical_count": {"type": "integer", "minimum": 0}, "high_count": {"type": "integer", "minimum": 0}, "report_url": {"type": "string"}}},
        "sbom_generated": {"type": "boolean"},
        "signature_verified": {"type": "boolean"}
      }
    },
    "evidence": {
      "type": "object",
      "required": ["release_approval"],
      "properties": {
        "release_approval": {
          "type": "object",
          "required": ["approver", "approved_at", "approval_type"],
          "properties": {
            "approver": {"type": "string"},
            "approved_at": {"type": "string", "format": "date-time"},
            "approval_type": {"type": "string", "enum": ["standard", "emergency", "conditional"]},
            "conditions": {"type": "string"}
          }
        },
        "test_report_url": {"type": "string"},
        "rollback_plan_ref": {"type": "string"}
      }
    }
  }
}
```

**control-mapping.yaml 更新**：在 DEPLOY-01 控制项中增加：
```yaml
    schema: deployment/version-manifest.schema.json
    validation: "CI 中执行 ajv validate -s version-manifest.schema.json -d <manifest>.yaml，REPLACE 占位符必须在部署前替换"
```

**验证方式**：
- 安装 ajv-cli：`npm install -g ajv-cli`
- 运行校验：`ajv validate -s fde-reference/deployment/version-manifest.schema.json -d fde-reference/deployment/version-manifest.example.yaml`（当前应失败，因为含 REPLACE 占位符）
- 将 example 中的 REPLACE 替换为有效值后重新校验，确认通过
- 确认 schema 中 digest 字段的 `sha256:[a-f0-9]{64}` 正则能拒绝 `latest` 标签

---

### P1-2 🟢 证据台账文件扩展名修正（.yaml → .json）

**问题**：`evidence-ledger.yaml` 扩展名为 .yaml 但实际为 JSON 格式，维护者按 YAML 语法编辑会导致构建失败。

**涉及文件**：
- `content/evidence/evidence-ledger.yaml` → 重命名为 `evidence-ledger.json`
- `scripts/build_content.py`（修改 EVIDENCE_FILE 常量）
- `content/evidence/README.md`（更新说明）
- `README.md`（更新目录结构说明）

**具体操作**：

1. **重命名文件**：
   ```powershell
   Rename-Item -Path "D:\fde-site\content\evidence\evidence-ledger.yaml" -NewName "evidence-ledger.json"
   ```

2. **修改 build_content.py**：将 `EVIDENCE_FILE` 常量从 `evidence-ledger.yaml` 改为 `evidence-ledger.json`（约第20行附近）。同时更新 `load_evidence()` 函数中的错误提示，将"JSON-compatible YAML"改为"JSON格式"。

3. **更新 content/evidence/README.md**：将文件名称从 `evidence-ledger.yaml` 改为 `evidence-ledger.json`，说明格式为标准 JSON。

4. **更新根目录 README.md**：第146行目录结构中的 `evidence-ledger.yaml` 改为 `evidence-ledger.json`。

5. **在文件头部增加 JSON 注释说明**（JSON 不支持注释，改为在 README 中说明，或在 JSON 中增加 `_comment` 字段）：
   ```json
   {
     "_comment": "证据台账，标准JSON格式。编辑时请勿使用YAML语法（如未加引号的含冒号字符串、多行|语法、锚点&/*）。",
     "schemaVersion": 1,
     ...
   }
   ```

**验证方式**：
- 运行 `python scripts/build_content.py`，确认构建成功且能正确加载证据台账
- 运行 `python -c "import json; json.load(open('content/evidence/evidence-ledger.json', encoding='utf-8'))"`，确认 JSON 格式合法
- 浏览器打开证据面板，确认主张显示正常

---

### P1-3 🟢 tenant_rls.sql 增加索引和权限管理

**问题**：`app.tenant_resource` 表无 `tenant_id` 索引，RLS 过滤每次全表扫描；缺少显式权限回收与授予语句。

**涉及文件**：`fde-reference/database/tenant_rls.sql`

**具体修改**：在第11行（表定义结束后）增加索引，在文件末尾增加权限管理段落：

```sql
-- 索引：RLS 过滤的核心列，必须建索引否则全表扫描
CREATE INDEX IF NOT EXISTS idx_tenant_resource_tenant_id
  ON app.tenant_resource (tenant_id);

-- 可选：按创建时间查询的复合索引
CREATE INDEX IF NOT EXISTS idx_tenant_resource_tenant_created
  ON app.tenant_resource (tenant_id, created_at DESC);

-- 权限管理：显式回收 PUBLIC 权限，授予运行时角色
REVOKE ALL ON app.tenant_resource FROM PUBLIC;
REVOKE ALL ON SCHEMA app FROM PUBLIC;

-- 假设运行时角色为 app_runtime（需提前创建：CREATE ROLE app_runtime NOLOGIN;）
GRANT USAGE ON SCHEMA app TO app_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON app.tenant_resource TO app_runtime;

-- 安全验证：确保运行时角色没有 SUPERUSER 和 BYPASSRLS
-- 执行以下查询验证，如有返回则必须修复：
-- SELECT rolname FROM pg_roles WHERE rolname = 'app_runtime' AND (rolsuper OR rolbypassrls);
```

同时更新文件头部注释，增加索引和权限的说明：
```sql
-- 索引要求：tenant_id 列必须有 B-tree 索引，否则 RLS USING 子句会导致全表扫描。
-- 权限要求：运行时角色必须不是 SUPERUSER 且没有 BYPASSRLS，否则 FORCE RLS 可被绕过。
```

**验证方式**：
- 在 PostgreSQL 测试实例中执行完整脚本，确认无语法错误
- 执行 `\d app.tenant_resource`，确认索引存在
- 执行 `SELECT * FROM pg_policies WHERE tablename = 'tenant_resource';`，确认 RLS 策略存在
- 执行跨租户负向测试：以 tenant A 身份设置 `app.tenant_id`，查询 tenant B 的 resource_id，确认返回0行
- 执行 `EXPLAIN SELECT * FROM app.tenant_resource WHERE tenant_id = '...';`，确认使用索引而非 Seq Scan

---

### P1-4 🟢 QA 脚本硬编码路径修复

**问题**：三个 QA 脚本均依赖特定用户的本地路径（Playwright/Chrome/jsdom/截图目录），无法在 CI 或其他机器运行。

**涉及文件**：
- `scripts/qa_site.js`
- `scripts/qa_fde_page.js`
- `scripts/smoke_test.js`
- 新增：`package.json`（项目根目录，声明 devDependencies）

**具体操作**：

#### ① 新增 package.json

在 `D:\fde-site\package.json` 创建：
```json
{
  "name": "fde-site",
  "version": "1.0.0",
  "private": true,
  "description": "FDE 全景学习站 - 纯静态网站",
  "scripts": {
    "build": "python scripts/build_content.py",
    "test": "python scripts/content_validation_test.py && node scripts/smoke_test.js",
    "qa": "node scripts/qa_site.js",
    "qa:fde": "node scripts/qa_fde_page.js"
  },
  "devDependencies": {
    "jsdom": "^24.0.0",
    "playwright": "^1.40.0"
  }
}
```

#### ② 修改 qa_site.js

将第1-4行的硬编码：
```javascript
const { chromium } = require('C:/Users/10146/.cache/codex-runtimes/.../playwright');
const executablePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = 'C:/Users/10146/.codex/visualizations/2026/08/22/...';
```
改为：
```javascript
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const outDir = path.join(__dirname, '..', '.qa-screenshots');
fs.mkdirSync(outDir, { recursive: true });
// 不指定 executablePath，让 Playwright 自动管理浏览器
// 如需使用系统 Chrome，设置环境变量 PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
```

同时增加断言失败机制：
```javascript
let failed = false;
function assert(condition, message) {
  if (!condition) {
    console.error('FAIL: ' + message);
    failed = true;
  } else {
    console.log('PASS: ' + message);
  }
}
// 在脚本末尾：
if (failed) {
  console.error('\n❌ QA 失败，存在未通过项');
  process.exit(1);
} else {
  console.log('\n✅ 全部 QA 检查通过');
  process.exit(0);
}
```

#### ③ 修改 qa_fde_page.js

同样将 `require('playwright')` 改为从 node_modules 加载，将 `document.querySelector(a.getAttribute('href'))` 改为 `document.getElementById(href.slice(1))` 避免 CSS 特殊字符问题。

#### ④ 修改 smoke_test.js

将第4-11行的多级 fallback：
```javascript
let JSDOM;
try { JSDOM = require('jsdom').JSDOM; }
catch (e) {
  try { JSDOM = require('C:/Users/.../node_modules/jsdom').JSDOM; }
  catch (e2) { JSDOM = require('C:/Users/.../node_modules/jsdom').JSDOM; }
}
```
改为：
```javascript
const { JSDOM } = require('jsdom');
```

将超时机制从固定6.5秒改为"所有断言执行完毕后退出"：
```javascript
// 移除 setTimeout 强制退出，改为在所有断言执行完毕后 process.exit
// 在文件末尾增加：
console.log('\n✅ Smoke test 完成，共 ' + passed + ' 项通过，' + failed + ' 项失败');
process.exit(failed > 0 ? 1 : 0);
```

#### ⑤ .gitignore 更新

在项目根目录 `.gitignore`（如不存在则创建）中增加：
```
node_modules/
.qa-screenshots/
__pycache__/
content/evidence/build-report.json
```

**验证方式**：
- 运行 `npm install`，确认 jsdom 和 playwright 安装成功
- 运行 `npx playwright install chromium`，确认浏览器下载成功
- 运行 `node scripts/smoke_test.js`，确认测试通过且退出码为0
- 启动本地服务器 `python -m http.server 8000`，运行 `node scripts/qa_site.js`，确认截图生成在 `.qa-screenshots/` 目录
- 在另一台机器（或删除硬编码路径后）运行，确认不再依赖特定用户路径

---

### P1-5 🟢 新增"AI工程化工具链"专题

**问题**：MCP、Agent框架选型、Evals工程化、LLMOps可观测性等2025-2026年FDE日常工作的核心技能停留在概念层面，fde-reference中的技术资产未在正文中引用。

**涉及文件**：
- 新增：`content/synthesis/10-AI工程化工具链.md`
- 更新：`content/tools/01-FDE实践工具箱.md`（增加Evals模板、LLMOps检查清单）

**文档结构大纲**（目标字数：7000-9000字）：

```markdown
---
id: s10
title: AI工程化工具链
type: synthesis
summary: FDE日常工作的AI工程化技能——MCP集成、Agent框架、Evals工程实践、LLMOps可观测性、RAG进阶
---

## 10.1 MCP（Model Context Protocol）集成
### 10.1.1 MCP是什么：从工具调用到标准化协议
- MCP的起源（Anthropic 2024年11月推出）与核心设计
- MCP vs 传统Function Calling的区别
- MCP的三种传输方式：stdio / Streamable HTTP / SSE
### 10.1.2 FDE项目中的MCP架构设计
- 何时使用MCP：多工具集成、跨模型兼容、客户自有系统对接
- MCP Server的分类：内部工具Server / 第三方SaaS Server / 客户自有系统Server
- 身份与安全：MCP不是自动安全边界，必须由可信网关验证身份
- 本地stdio vs 远端HTTP的选择决策树
### 10.1.3 MCP Server开发实践
- Server骨架：tools/resources/prompts三种能力
- 工具描述的编写要点（模型能否正确调用取决于描述质量）
- 错误处理与重试：工具调用失败时的模型行为
- 版本管理与兼容性
### 10.1.4 fde-reference 中的 MCP 版本治理
- 引用 version-manifest.example.yaml 中的 standards_reference_spec / production_spec 双基线
- MCP 版本兼容矩阵的维护

## 10.2 Agent框架选型与实践
### 10.2.1 主流Agent框架对比
| 框架 | 类型 | 适用场景 | 优势 | 局限 |
| LangGraph | 编排框架 | 复杂状态机、多Agent协作 | 状态管理强、可控 | 学习曲线陡 |
| AutoGen | 多Agent框架 | 对话式多Agent | 对话编排灵活 | 生产稳定性待验证 |
| CrewAI | 角色化框架 | 角色分工明确的场景 | 角色抽象直观 | 复杂流程控制力弱 |
| Dify | 低代码平台 | 快速原型、非工程团队 | 可视化、上手快 | 定制化受限 |
| 自研 | 完全可控 | 对延迟/成本/可控性要求极高 | 完全可控 | 开发成本高 |
### 10.2.2 FDE项目的Agent架构决策树
- 单轮工具调用 → 直接Function Calling，不需要框架
- 有状态的多步流程 → LangGraph
- 多角色协作 → CrewAI / AutoGen
- 客户要求可视化编排 → Dify / Coze
- 对可控性要求极高 → 自研有限状态机
### 10.2.3 Agent生产化的关键工程问题
- 确定性 vs 创造性：温度参数、种子、结构化输出
- 循环检测与最大步数限制
- 人工介入点（Human-in-the-loop）设计
- Agent的可观测性：每一步的输入/输出/工具调用/耗时

## 10.3 Evals工程化实践
### 10.3.1 为什么Evals是FDE的标志性技能
- 传统实施工程师不做Evals，FDE必须做
- Evals是"AI系统质量"的可量化度量
- 引用 fde-reference/evals/veto-policy.yaml 中的 V0-V3 风险接受矩阵
### 10.3.2 评测集构建方法论
- 评测集来源：真实用户日志采样 / 专家构造 / 红队对抗样本
- 分层策略：按用户类型/任务类型/难度/语言/风险分层
- 负面测试集：越权、跨租户、危险写操作、专业高风险建议绕过
- 评测集的版本管理与持续扩充
### 10.3.3 评测方法
- 基于规则的自动评测（精确匹配/正则/JSON Schema校验）
- LLM-as-a-Judge：必须用专家标签校准，报告偏差与一致性
- 人工评测：高风险场景的金标准
- 混合评测：规则+LLM Judge+人工抽检
### 10.3.4 回归评测与CI集成
- 每次模型/提示词/工具变更后自动运行回归评测
- 质量门禁：红线指标一票否决（越权/跨租户/危险写操作）
- 性能基线：准确率/延迟/成本的趋势监控
- 引用 veto-policy.yaml 中的 mutation test 要求
### 10.3.5 Evals模板（工具箱）
- 评测集JSON Schema模板
- LLM Judge提示词模板
- 回归评测报告模板

## 10.4 LLMOps与可观测性
### 10.4.1 LLMOps工具链全景
- Prompt版本管理：Prompt Layer / LangSmith / 自研
- 模型路由：LiteLLM / Portkey / 自研
- 可观测性：LangSmith / Langfuse / Phoenix / 自研
- 成本追踪：OpenAI Cost Tracker / 自研埋点
- 引用 fde-reference/metrics/deployment-event.schema.json 中的埋点事件模型
### 10.4.2 关键可观测性指标
- 质量指标：准确率/幻觉率/用户反馈评分/人工接管率
- 性能指标：延迟P50/P95/P99/超时率
- 成本指标：Token用量/单次调用成本/日成本/成本趋势
- 采用指标：DAU/WAU/功能使用率/留存率
- 安全指标：越权尝试次数/被拦截次数/异常调用模式
### 10.4.3 告警与熔断
- 质量告警：准确率跌破阈值/幻觉率飙升
- 性能告警：P99延迟超SLA/超时率飙升
- 成本告警：日成本超预算/异常Token消耗
- 熔断机制：红线指标触发自动降级（回退到上一版本/切换到人工/关闭高风险功能）
### 10.4.4 A/B测试与灰度发布
- 新模型/新提示词的灰度发布策略
- A/B测试的实验设计：样本量/统计显著性/实验周期
- 指标归因：排除季节因素/用户构成变化

## 10.5 RAG进阶实践
### 10.5.1 从基础RAG到高级RAG
- 基础RAG：检索→拼接→生成
- 高级RAG技术栈：
  - 混合检索（关键词+向量）
  - 重排序（Rerank，Cohere/BGE/M3E）
  - 查询改写（Query Rewriting）
  - 分块策略（语义分块/父子分块/滑动窗口）
  - GraphRAG（知识图谱增强）
  - 多模态RAG（图片/表格/PDF）
### 10.5.2 RAG质量评估
- 检索质量：召回率/精确率/MRR/NDCG
- 生成质量：答案相关性/事实一致性/引用准确性
- 端到端评测：RAGAS框架（Faithfulness/Answer Relevancy/Context Precision/Context Recall）
### 10.5.3 RAG生产化的工程问题
- 索引更新策略：全量重建 vs 增量更新
- 文档版本管理与过期处理
- 权限感知检索（RLS for RAG：不同用户看到不同文档）
- 缓存策略：语义缓存/精确缓存

## 10.6 内容标识与合规工程
### 10.6.1 中国AI生成内容标识要求
- 《人工智能生成合成内容标识办法》及 GB 45438—2025（2025-09-01施行）
- 显式标识：用户可见的文字/水印提示
- 隐式标识：元数据/水印算法
- 引用 fde-reference/marking/content-marking-contract.yaml 中的 mark/inspect/verify 接口
### 10.6.2 FDE交付中的内容标识实现
- 文本生成：输出前缀/元数据写入
- 图片生成：元数据+隐式水印
- 音频/视频：待补充（当前契约主要覆盖文本/图片）

## 10.7 实践步骤
1. 项目启动：用Agent架构决策树选择技术栈
2. 开发阶段：搭建MCP Server + Evals框架 + 可观测性埋点
3. 测试阶段：构建评测集，运行回归评测，红线指标一票否决
4. 上线阶段：灰度发布 + A/B测试 + 告警熔断
5. 运维阶段：持续监控质量/性能/成本/采用指标，定期复盘

## 10.8 交付物
- MCP Server开发模板
- Agent架构决策树
- Evals评测集模板 + LLM Judge提示词模板
- LLMOps指标看板模板
- RAG质量评估检查清单
- 内容标识实现检查清单

## 10.9 案例
- Cresta的Agent工程化实践（SDK/CLI/工具包/Skill蒸馏）
- 腾讯云CodeBuddy的MCP集成与Evals实践
- 某金融客户的RAG权限感知检索实现

## 10.10 待验证问题
- MCP在高并发生产环境中的性能瓶颈（需更多生产案例）
- LLM-as-a-Judge在中文场景的校准方法（需更多研究）
- GraphRAG在企业场景的ROI（需更多案例数据）

## 10.11 证据摘要
（引用fde-reference中的技术资产、官方文档、实践案例）
```

**验证方式**：
- 运行 `python scripts/build_content.py`，确认新主题通过构建
- 浏览器打开 `#/ch/s10`，确认页面渲染正常
- 确认专题中引用的 fde-reference 文件路径均正确
- 人工审核技术内容的准确性（建议由有AI工程经验的人员复核）

---

### P1-6 🟢 新增"中国FDE落地合规手册"专题

**问题**：信创政策具体影响、国企采购流程细节、数据合规法律框架、分行业落地差异缺失。

**涉及文件**：新增 `content/synthesis/11-中国落地合规手册.md`

**文档结构大纲**（目标字数：7000-9000字）：
（因篇幅限制，此处给出核心结构，详细内容参照 P0-3 的合同专题格式）

```markdown
## 11.1 中国法律合规框架总览
- 数据合规三法：《数据安全法》《个人信息保护法》《网络安全法》（2026-01-01修订版施行）
- AI专项法规：《生成式人工智能服务管理暂行办法》《人工智能生成合成内容标识办法》
- 配套条例：《网络数据安全管理条例》（2025-01-01施行）
- 标准：GB 45438—2025（内容标识）、等保2.0系列标准
- 法规适用判断流程图：面向公众vs内部使用、是否处理个人信息、是否跨境

## 11.2 信创政策对FDE交付的具体影响
- 信创技术栈清单：CPU（鲲鹏/飞腾/海光）、OS（麒麟/统信）、数据库（达梦/人大金仓/高斯）、中间件（东方通/宝兰德）
- 技术栈选型受限的应对策略：兼容性测试、抽象层设计、双栈部署
- 信创验收标准：适配认证、性能测试、安全测试
- 与海外AI模型的隔离：私有化部署、模型本地化、数据不出域

## 11.3 国企采购流程适配
- 国企采购全流程：立项→可研→招标→合同→验收→审计→后评价
- 固定总价合同如何容纳迭代式交付：里程碑拆分、变更管理、补充协议
- 审计要求对敏捷开发的影响：文档留痕、决策记录、变更审批
- 政府采购法对人员外包的限制：FDE不是外包，如何在合同中体现
- "先训需求方，再训供给方"：上海模式的启示

## 11.4 数据合规实操
- 数据分类分级：一般数据/重要数据/核心数据的判断与处理要求
- 个人信息处理：合法性基础、告知同意、最小必要、PIA（个人信息保护影响评估）
- 数据出境：安全评估/标准合同/认证三条路径的适用条件
- 客户数据训练授权：四种授权模式的合同条款（引用合同专题9.2.4）
- 数据返还与删除：项目结束后的数据处理义务

## 11.5 分行业落地指南
### 11.5.1 金融行业
- 监管要求：《商业银行互联网贷款管理暂行办法》《金融数据安全 数据安全分级指南》
- 典型场景：智能客服、反洗钱、信贷审批辅助、投研助手
- 特殊要求：模型可解释性、人工复核强制、数据不出行
### 11.5.2 医疗行业
- 监管要求：《医疗卫生机构网络安全管理办法》《健康医疗数据安全指南》
- 典型场景：病历辅助、影像诊断辅助、患者咨询、医保审核
- 特殊要求：医疗器械备案（如涉及诊断）、患者隐私、医生最终决策权
### 11.5.3 政务行业
- 监管要求：等保2.0、密码应用安全性评估（密评）、政务数据共享
- 典型场景：政务问答、公文辅助、12345热线、审批辅助
- 特殊要求：国产化强制、数据不出政务网、涉密与工作秘密区分
### 11.5.4 制造行业
- 典型场景：质检、设备维护、供应链优化、工艺知识管理
- 特殊要求：OT/IT融合、实时性要求、工业数据安全
### 11.5.5 零售行业
- 典型场景：智能导购、客服、营销内容生成、库存预测
- 特殊要求：消费者权益保护、营销合规、会员数据保护

## 11.6 民企与中小企业的特殊考量
- 现金流约束对FDE模式的影响：按结果收费的落地难度
- 预算审批流程：老板个人决策vs组织决策
- 民企ROI压力：快速见效、可量化价值
- 中小企业的FDE轻量化模式：远程FDE、兼职FDE、产品化优先

## 11.7 实践步骤 / 交付物 / 案例 / 待验证问题 / 证据摘要
（格式同其他综合主题）
```

**验证方式**：同 P1-5，构建通过 + 页面渲染正常 + 法律条款准确性人工复核。

---

### P1-7 🟢 新增"FDE单位经济学模型"专题

**问题**：成本结构未细化、无盈亏平衡模型、按结果收费的LTV/CAC未分析、中国市场单位经济学缺失。

**涉及文件**：新增 `content/synthesis/12-单位经济学模型.md`，更新 `content/tools/01-FDE实践工具箱.md`（增加盈亏平衡计算器说明）

**文档结构大纲**（目标字数：6000-8000字）：

```markdown
## 12.1 为什么FDE必须懂单位经济学
- FDE模式的核心矛盾：高人力成本 vs 可复用性
- 毛利率是FDE模式的生命线（引用第7章7.8节毛利率时间简史）
- 单位经济学决定FDE团队能做多大、能做多快

## 12.2 FDE项目成本结构细化
### 12.2.1 成本分类
| 成本项 | 占比参考 | 说明 |
| 人力成本（薪酬+福利+差旅） | 50-70% | FDE团队薪酬是最大成本项 |
| 模型/云基础设施 | 15-30% | AI项目特有，传统软件交付没有 |
| 工具/软件许可 | 5-10% | 开发工具、监控工具、第三方API |
| 管理费用分摊 | 5-10% | 团队管理、行政、财务 |
| 销售费用分摊 | 5-15% | 售前支持、商务拓展 |
### 12.2.2 中美成本结构差异
- 美国：FDE薪酬高（$200K-$600K），模型成本相对低
- 中国：FDE薪酬中高（30-100万RMB），但客单价远低于美国
- 中国模型成本：国产模型推理成本低于海外，但私有化部署硬件成本高

## 12.3 盈亏平衡模型
### 12.3.1 核心公式
- 单项目贡献毛利 = 项目收入 - 项目直接成本（人力+模型+工具+差旅）
- 团队盈亏平衡 = 团队总固定成本 / 平均单项目贡献毛利
- 关键变量：客单价、复用率、交付周期、续约率、人力成本
### 12.3.2 敏感性分析
- 客单价±20%对盈亏平衡的影响
- 复用率从20%提升到50%对毛利率的影响
- 交付周期从6个月缩短到3个月对团队产能的影响
- 续约率从70%提升到90%对LTV的影响
### 12.3.3 盈亏平衡计算器（工具箱）
- 输入参数：团队规模、平均薪酬、客单价、复用率、交付周期、续约率、模型成本占比
- 输出：盈亏平衡所需客户数、预期毛利率、现金流回正周期
- 三情景模型：乐观/中性/悲观

## 12.4 按结果收费的LTV/CAC模型
### 12.4.1 按结果收费的单位经济学
- 每个已解决会话/每个成功部署的边际成本（模型推理+人工审核+基础设施）
- CAC（客户获取成本）：销售+售前+免费试点成本
- LTV（客户生命周期价值）：按结果收费 × 客户生命周期 × 毛利率
- LTV/CAC比率：健康线≥3，警戒线<1.5
### 12.4.2 现金流压力
- 按结果收费是"先投入后收费"，对初创公司现金流压力大
- 现金流管理：最低保底收费、里程碑预付款、信用期管理
### 12.4.3 归因争议的成本
- 结果无法清晰归因时的争议解决成本
- 基线设定的方法论（引用合同专题9.2.3）

## 12.5 规模化的非线性成本
### 12.5.1 团队规模化的成本曲线
- 10人→50人：管理成本从10%升到20%
- 50人→200人：需要中层管理、培训体系、质量控制，成本非线性增长
- 200人→1000人：组织架构、沟通成本、文化稀释
### 12.5.2 多客户并行的资源调度成本
- FDE的不可分割性：一个FDE同时服务的客户数有限
- 资源池化与利用率管理
- 高峰期与低谷期的人员调配
### 12.5.3 跨行业复制的知识获取成本
- 行业知识的获取周期与成本
- 行业专家的招聘与培养
- 通用能力 vs 行业专用能力的投资比例

## 12.6 中国市场单位经济学专项分析
### 12.6.1 客单价差异
- 美国FDE项目客单价：$200K-$2M/项目
- 中国FDE项目客单价：50万-500万RMB/项目（约$70K-$700K）
- 差距原因：购买力、预算结构、对"人力服务"的估值差异
### 12.6.2 薪酬差异
- 美国FDE：$200K-$600K年包
- 中国FDE：30万-100万RMB年包（约$42K-$140K）
- 薪酬/客单价比率：中国反而可能更高（客单价下降幅度大于薪酬下降幅度）
### 12.6.3 中国市场的盈亏平衡测算
- 基于中国客单价和薪酬的盈亏平衡模型
- 不同规模团队（5人/20人/50人）的盈亏平衡点
- 中国市场FDE模式的毛利率天花板估算

## 12.7 免费试点的成本核算
- 每个免费试点的FDE人天投入估算
- 免费试点总成本占营收比例
- 转化率从5-10%提升到75%后的单位获客成本变化
- 免费试点的ROI计算

## 12.8 实践步骤 / 交付物 / 案例 / 待验证问题 / 证据摘要
```

**验证方式**：同其他综合主题。

---

### P1-8 🟢 新增"FDE绩效与激励体系"专题

**问题**：利用率考核缺失、复用率无量化定义、KPI/OKR无具体模板、失败容忍无制度设计。

**涉及文件**：新增 `content/synthesis/13-绩效与激励体系.md`

**文档结构大纲**（目标字数：6000-8000字）：

```markdown
## 13.1 FDE绩效考核的特殊性
- FDE不是纯工程岗（要对客户结果负责），也不是纯销售岗（不能只看收入）
- 双侧考核：客户结果 + 复用资产（引用硬地骇客访谈）
- 考核导向决定行为：只看工时→驻场化，只看收入→售前化，只看复用→客户不满

## 13.2 利用率（Utilization）的替代指标设计
### 13.2.1 为什么不能直接用咨询业的利用率
- 咨询业billable utilization=75-85%，但FDE需要时间做产品回流、知识沉淀、技术学习
- 高利用率=低复用率：FDE全部时间在客户现场，没有时间沉淀可复用资产
### 13.2.2 FDE的"有效利用率"定义
- 有效利用率 = (客户交付时间 + 产品回流时间 + 知识沉淀时间) / 总工作时间
- 产品回流时间和知识沉淀时间应占20-30%，这是FDE模式的长期投资
- 区分"可计费时间"和"有价值时间"
### 13.2.3 产能指标替代
- 用"交付周期"替代利用率：平均项目交付周期、交付周期趋势
- 用"客户并发数"替代利用率：一个FDE同时服务的客户数（反映复用程度）
- 用"资产产出率"替代利用率：每人每季度产出的可复用资产数量

## 13.3 复用率的三种量化定义
### 13.3.1 定义一：组件复用率
- 公式：复用组件数 / 总开发组件数
- 适用：代码/组件层面的复用度量
- 局限：只度量代码复用，不度量知识/流程/方法的复用
### 13.3.2 定义二：非专有工时占比
- 公式：(总工时 - 客户专有工时) / 总工时
- 客户专有工时 = 仅对当前客户有价值、无法复用到其他客户的工时
- 适用：团队/项目层面的复用度量
- 这是FDE模式最核心的复用率指标
### 13.3.3 定义三：交付周期下降率
- 公式：(首个客户交付周期 - 第N个客户交付周期) / 首个客户交付周期
- 适用：产品化效果的最终验证
- 这是复用率的"结果指标"，前两个是"过程指标"
### 13.3.4 三种定义的使用场景
- 组件复用率：工程师个人/团队技术层面
- 非专有工时占比：项目/团队运营层面
- 交付周期下降率：公司/产品战略层面
- 建议三者同时使用，避免单一指标被优化

## 13.4 KPI/OKR具体模板
### 13.4.1 FDE个人KPI（四维度加权）
| 维度 | 权重 | 具体指标 | 目标值参考 |
| 客户结果 | 40% | 客户健康分、续约率、客户满意度(NPS)、业务指标达成率 | 健康分≥80, NPS≥40 |
| 复用资产 | 30% | 非专有工时占比、可复用资产产出数、资产被后续项目引用次数 | 非专有工时≥30%, 每季度≥2个可复用资产 |
| 风险控制 | 15% | 安全事件数、红线指标触发数、客户投诉数、合规问题数 | 安全事件=0, 红线触发=0 |
| 贡献毛利 | 15% | 项目贡献毛利率、成本控制、预算执行率 | 贡献毛利≥40% |
### 13.4.2 FDE Lead/Manager KPI
- 增加：团队健康度（离职率、敬业度）、人才培养（晋升人数、培训完成率）、流程改进
### 13.4.3 OKR示例
- O1：将X客户的AI助手从Demo推进到生产环境
  - KR1：完成生产就绪评审的7大控制域
  - KR2：上线后30天内日活用户达到X
  - KR3：客户健康分达到80以上
- O2：沉淀可复用的行业解决方案资产
  - KR1：完成行业解决方案模板v1.0
  - KR2：模板被至少2个后续项目引用
  - KR3：引用项目的交付周期缩短30%以上

## 13.5 失败容忍的制度设计
### 13.5.1 区分三种失败
- 探索性失败：在未知领域尝试，方法合理但结果不理想 → 应容忍甚至鼓励
- 能力不足的失败：方法错误或技能不足导致 → 应培训/辅导
- 疏忽性失败：已知风险但未采取措施导致 → 应问责
### 13.5.2 制度保障
- 失败复盘的无罪化原则（引用第7章7.2节）
- "诚实复盘的失败"不影响绩效的书面规定
- 探索性项目的绩效保护期（如前3个月不考核结果指标）
- 失败案例的知识库建设（不是为了追责，是为了学习）
### 13.5.3 红线不可触碰
- 安全事件（数据泄露、越权访问）
- 客户欺诈（夸大效果、隐瞒问题）
- 职业道德问题（收受回扣、泄露客户机密）
- 这些无论是否"探索性"都必须问责

## 13.6 个人OKR与团队/产品OKR的对齐
- FDE个人OKR如何与团队OKR对齐（客户结果维度）
- FDE个人OKR如何与产品团队OKR对齐（复用资产维度）
- 三方对齐机制：季度OKR评审会，FDE/产品/客户成功共同评审
- 冲突解决：当客户需求与产品路线图冲突时的决策机制

## 13.7 薪酬与激励的挂钩
- 浮动奖金的计算方式：基于四维度KPI得分
- 产品回流奖励：可复用资产被后续项目引用时的一次性奖励
- 客户续约奖励：续约/增购时的团队奖金
- 长期激励：股权/期权向高复用率FDE倾斜
- 避免：纯销售提成（会把FDE变成售前）、纯工时奖金（会把FDE变成外包）

## 13.8 实践步骤 / 交付物 / 案例 / 待验证问题 / 证据摘要
```

**验证方式**：同其他综合主题。

---

## 三、P2 — 中优先级（6项）

### P2-1 🟢 新增"FDE-CS交接手册"专题（可合并入综合主题05）

**问题**：CS能力模型、交接触发条件、召回机制缺失。

**涉及文件**：更新 `content/synthesis/05-续约与扩展.md`（增加"FDE-CS交接"小节），或新增 `content/extended/02-FDE-CS交接手册.md`

**核心内容**（约3000字）：
- CS团队能力模型：客户成功经理(CSM) vs 客户成功工程师(CSE)的能力要求
- 交接门(Handoff Gate)的量化触发条件：系统稳定运行≥30天 + P1故障客户能独立处理 + 周活跃使用率≥X% + 客户团队完成培训认证 + 续约成功
- 召回机制：谁有权发起召回（CSM/FDE Lead/客户Sponsor）、召回成本核算（计入客户专有工时还是产品投资）、召回期间CS/FDE职责划分、频繁召回的产品化预警（召回>3次/季度说明产品化不足）
- CS前置参与：项目启动时CSM即介入，交付阶段CSE参与shadowing，确保交接平滑
- CS工具栈：客户健康度平台、使用数据分析、续约预测模型

### P2-2 🟢 新增"FDE失败模式手册"

**问题**：缺少知名公司失败案例、结构性反模式清单、反模式早期识别信号。

**涉及文件**：新增 `content/extended/03-FDE失败模式手册.md`

**核心内容**（约4000字）：
- 项目级失败模式：Demo永远无法进生产、客户不断追加需求导致范围蔓延、数据不可达导致项目死锁、关键人离职导致项目中断
- 组织级失败模式：FDE团队沦为售前人力池（向销售线汇报）、产品化永远停留在组件级无法达到平台级、核心FDE离职导致客户关系断裂
- 商业级失败模式：按结果收费导致客户故意压低基线、免费试点转化率过低、毛利率持续为负、续约依赖个人关系而非产品价值
- 反模式早期识别信号清单（20项）：如"客户只谈功能不谈价值""FDE每周驻场>4天""项目3个月仍无明确验收标准""复用率连续2季度<20%"
- 失败案例库：收集公开报道的FDE/AI部署失败案例（需检索）

### P2-3 🟡 薪酬职级/组织架构细节完善

**问题**：职级能力标准、薪酬包构成、管理/技术双通道、汇报线实证数据缺失。

**涉及文件**：更新 `content/synthesis/07-组织人才商业.md`（B类，因涉及书稿原文引用的准确性）

**核心补充内容**：
- FDE职级体系参考：Junior FDE / FDE / Senior FDE / Staff FDE / Principal FDE / FDE Lead / FDE Director / VP of FDE
- 各职级能力矩阵：技术深度、客户影响力、产品贡献、团队领导力、商业判断力
- 薪酬包构成参考：底薪(50-60%) + 年度奖金(15-25%) + 股权(20-30%)，不同职级比例不同
- 管理/技术双通道：Staff FDE（技术专家路径）vs FDE Lead（管理路径），薪酬对等
- 汇报线实证：Palantir FDE向工程线汇报、OpenAI FDE向Colin Jarvis汇报（独立职能）、Cresta FDE/FDPM搭档模式、腾讯云FDE向产品/交付双线汇报

### P2-4 🟢 content.js 压缩 + build脚本优化

**问题**：content.js 833KB未压缩，格式化JSON包含大量空白；构建脚本内部链接校验仅覆盖synthesis类型。

**涉及文件**：`scripts/build_content.py`

**具体修改**：
1. 在 `build_content.py` 中增加 `--compact` 参数（默认开启），使用 `json.dumps(..., separators=(',', ':'))` 生成紧凑JSON，预计减少30-40%体积。保留 `--pretty` 参数用于调试。
2. 移除 `validate_links()` 中的 `if entry["type"] != "synthesis": continue` 限制，对所有条目类型执行内部链接校验。
3. 修复 Markdown 链接含 title 属性时的 locator 解析正则（`r"\]\((#/ch/[^)\s]+)(?:\s+[^)]*)?\)"`）。

**验证方式**：运行构建后检查 content.js 体积，确认减少30%以上；运行测试确认无回归。

### P2-5 🟢 pytest 标准化 + CI 配置

**问题**：content_validation_test.py 不是标准测试文件，无法被pytest发现；无CI配置。

**涉及文件**：`scripts/content_validation_test.py`，新增 `.github/workflows/ci.yml`

**具体修改**：
1. 将 `content_validation_test.py` 重构为 pytest 风格：每个测试场景一个 `test_xxx()` 函数，使用 `tmp_path` fixture，使用 `assert` 而非手动打印。
2. 分离内容断言和逻辑断言：逻辑测试使用构造的样本数据，内容一致性检查单独一个文件。
3. 新增 GitHub Actions CI 配置：
```yaml
name: CI
on: [push, pull_request]
jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.11' }
      - run: pip install pyyaml
      - run: python scripts/build_content.py --strict
      - run: python -m pytest scripts/ -v
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: node scripts/smoke_test.js
```

### P2-6 🟡 书稿事实性表述精确化（B类，需确认）

**问题**：部分机构名称和术语存在简化，部分表述不够精确。

**涉及文件**：`content/01-第1章-FDE的崛起.md`、`content/12-附录C-全书案例索引与资料出处.md`

**具体修改建议**（需原作者/用户确认）：

| 位置 | 原文 | 建议改为 |
|------|------|---------|
| 第1章1.1节 | "麻省理工学院 NANDA 实验室" | "麻省理工学院媒体实验室（MIT Media Lab）Project NANDA 研究项目" |
| 第1章1.1节 | "95% 没有产生任何可以衡量的财务回报" | "95% 的组织/试点没有产生可衡量的 P&L（损益表）影响" |
| 第1章及附录 | "Sierra（AI客服公司，由 Bret Taylor 创立）" | "Sierra（AI客服公司，由 Bret Taylor 和 Clay Bavor 联合创立）" |
| 第1章1.4节 | "GetPerspective" | "Perspective AI（getperspective.ai）"（首次出现时注明，后续可简称） |
| 第1章1.7节 | "Palantir 前线部署工程师年总薪酬中位数约 21.5 万美元" | 补充"据 GetPerspective/Glassdoor 估算，建议以 Levels.fyi 实时数据复核" |
| 附录C标题 | "165个真实可查案例" | "165个案例条目（其中约六成有双源以上支撑，其余标注了来源层级）" |
| 第8章8.3节 | "高德纳的分析师科奎罗预测，2028年前70%的企业将因供应商成本与技能空心化而弃用此类方案" | 增加限定："这是 Gartner 分析师 Alex Coqueiro 的个人观点，非 Gartner 官方预测报告" |

---

## 四、验证与回归总清单

所有整改完成后，按以下顺序执行验证：

### 4.1 构建验证
```powershell
# 1. 构建（严格模式）
python scripts/build_content.py --strict

# 2. 内容校验
python scripts/content_validation_test.py

# 3. 冒烟测试
node scripts/smoke_test.js
```

### 4.2 工程验证
```powershell
# 4. version-manifest schema 校验
npx ajv-cli validate -s fde-reference/deployment/version-manifest.schema.json -d fde-reference/deployment/version-manifest.example.yaml

# 5. JSON 格式验证
python -c "import json; json.load(open('content/evidence/evidence-ledger.json', encoding='utf-8')); print('evidence-ledger.json 格式合法')"

# 6. SQL 语法验证（需PostgreSQL客户端）
# psql -c "\i fde-reference/database/tenant_rls.sql"（在测试数据库中执行）
```

### 4.3 浏览器验证
```powershell
# 7. 启动本地服务器
python -m http.server 8000

# 8. 手动检查：
# - 首页加载正常，无控制台错误
# - 新增主题(s09-s13)页面渲染正常
# - 证据面板显示事实性主张和反证
# - 参考资料页面"打开原始来源"链接正常（XSS修复验证）
# - 移动端适配正常
```

### 4.4 内容验证
- 人工复核 P0-1 的时间线修改（日期、公司名称、合资方）
- 人工抽查证据台账中5条事实性主张的来源URL可访问性
- 人工审核新增专题（合同/AI工具链/合规/单位经济学/绩效）的内容准确性
- 法律条款建议由有法律背景的人员复核

---

## 五、执行顺序建议

| 阶段 | 时间 | 执行项 | 类型 |
|------|------|--------|------|
| **第1天** | 立即 | P0-1 证据台账登记+综合主题勘误（A类） | 工具可执行 |
| **第1天** | 立即 | P0-4 前端XSS修复 | 工具可执行 |
| **第1天** | 立即 | P1-2 台账扩展名修正 | 工具可执行 |
| **第1天** | 立即 | P1-3 RLS索引+权限 | 工具可执行 |
| **第2-3天** | 短期 | P0-2 证据台账扩容（第一批10条） | 工具可执行 |
| **第2-3天** | 短期 | P1-1 version-manifest schema | 工具可执行 |
| **第2-3天** | 短期 | P1-4 QA脚本修复 | 工具可执行 |
| **第3-5天** | 短期 | P0-3 合同与法律实务专题 | 工具可执行（内容需人工审核） |
| **第5-7天** | 中期 | P1-5 AI工程化工具链专题 | 工具可执行 |
| **第5-7天** | 中期 | P1-6 中国落地合规手册 | 工具可执行 |
| **第7-10天** | 中期 | P1-7 单位经济学模型 | 工具可执行 |
| **第7-10天** | 中期 | P1-8 绩效与激励体系 | 工具可执行 |
| **第10-14天** | 中期 | P0-2 证据台账扩容（第二、三批） | 工具可执行 |
| **第14天+** | 长期 | P2 全部项 | 工具可执行/需确认 |
| **用户确认后** | 任意 | P0-1 书稿原文修改、P2-3 薪酬职级、P2-6 书稿表述精确化 | 需原作者/用户确认 |

---

## 六、风险与注意事项

1. **新增专题的内容质量**：合同法律实务、中国合规手册等专题涉及法律内容，建议由有法律背景的人员复核后再发布，避免给出错误的法律建议。
2. **证据台账扩容的工作量**：40条事实性主张每条都需要检索来源、登记反证、标注置信度，预计需要2-3天的专注工作。建议分批进行，先完成高可疑度的10条。
3. **书稿原文修改的版权问题**：范冰书稿是原始资料层，修改原文应获得原作者同意。建议优先在站点层（综合主题/证据台账）做勘误，原文修改作为可选建议。
4. **QA脚本修复后的环境依赖**：修复后需要 `npm install` 安装 jsdom 和 playwright，playwright 还需要下载浏览器（约150MB），在CI环境中需要配置缓存。
5. **构建脚本修改的回归风险**：修改 build_content.py 的链接校验和JSON输出格式后，需要完整运行构建和测试，确保不影响现有内容。

---

*方案版本：v1.0*  
*生成日期：2026-09-03*  
*基于评审报告：《FDE站点深度评审报告》综合评分 62/100*  
*预计全部执行时间：2-3周（A类工具可执行部分）+ 用户确认时间（B类）*
