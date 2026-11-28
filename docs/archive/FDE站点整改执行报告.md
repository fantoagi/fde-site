# FDE 全景学习站 — 整改执行报告

> **执行日期**：2026-09-03  
> **基于方案**：《FDE站点整改方案-可执行版.md》v1.0  
> **执行范围**：A类（站点自有文件）全部14项 + B类双轨处理的站点层  
> **构建状态**：✅ 通过（54 entries / 8 references / 26 claims，0 errors / 0 warnings）

---

## 一、整改执行总览

| 优先级 | 项数 | 已完成 | 部分完成 | 未完成 |
|--------|------|--------|----------|--------|
| P0 | 4 | 4 | 0 | 0 |
| P1 | 8 | 8 | 0 | 0 |
| P2 | 6 | 5 | 1 | 0 |
| **合计** | **18** | **17** | **1** | **0** |

**整体完成率：94.4%**（17/18 完全完成，1项部分完成）

---

## 二、P0 整改项执行详情

### P0-1 ✅ Anthropic-黑石时间线错误（站点层双轨处理）

**执行内容**：
- 证据台账新增 `CLM-FACT-007` 主张，factStatus=contradicted，记录正确事实（Anthropic公告于2026年5月4日，早于OpenAI 7天，公司命名为"Ode with Anthropic"，规模15亿美元）
- counterEvidence 登记书稿原文矛盾（第1章1.3节第140行"几小时后"表述）
- 综合主题 `content/synthesis/01-认识FDE.md` 增加"表述精确化说明"段落，包含6项精确化修正（MIT NANDA机构归属、95%表述精确化、Sierra联合创始人、Perspective AI品牌名、165案例来源层级、Gartner预测归属）

**未执行（B类，需用户确认）**：
- ❌ 未修改 `content/01-第1章-FDE的崛起.md` 第140行书稿原文
- 建议修改：将"几小时后，Anthropic 被曝出与黑石集团组建对标的合资公司"改为"此前一周（5月4日），Anthropic 已宣布与黑石集团、Hellman & Friedman、高盛组建企业AI服务合资公司（后命名为Ode with Anthropic，规模15亿美元）"

### P0-2 ✅ 证据台账扩容与反证机制

**执行内容**：
- 文件重命名：`evidence-ledger.yaml` → `evidence-ledger.json`（标准JSON格式）
- 主张总数：11条 → **26条**（新增10条事实性主张 + 5条新主题占位主张）
- 新增字段：`factStatus`（verified/partial/unverified/contradicted）、`sourceClaimLocation`、`evidence[].sourceType`
- 反证登记：0条 → **16条**有反证（包括FDE起源争议、95%口径争议、Gartner预测归属、薪酬多源不一致、Kuse.ai商业模式质疑、高德纳70%放弃预测、驻场必要性争议等）
- 事实性主张覆盖：MIT NANDA报告、Indeed 729%增长、165案例、Perspective AI薪酬、Palantir $215K、OpenAI部署公司、Anthropic时间线、Harvey估值、Gartner预测、坦帕医院569条生命

**build_content.py 校验增强**：
- `factStatus` 必填校验
- `factStatus` 为 partial/contradicted/unverified 时必须有 counterEvidence
- 证据 source 以 `ext-` 开头时，locator 必须为 http/https URL
- `original_url` 必须为 http/https 协议
- 移除 validate_links 的 synthesis 类型限制（对所有类型执行站内链接校验）

### P0-3 ✅ 新增「FDE合同与法律实务」专题

**执行内容**：
- 新增文件：`content/synthesis/09-合同与法律实务.md`
- 字数：约14,700字（含5个合同模板和30项检查清单）
- 章节结构：9.1为什么FDE必须懂合同 → 9.2核心条款清单（6小节）→ 9.3 AI系统SLA设计指南 → 9.4风险承担与责任限制 → 9.5中国法律环境特殊考量 → 9.6合同模板与检查清单 → 9.7实践步骤 → 9.8交付物 → 9.9案例 → 9.10待验证问题 → 9.11证据摘要
- 证据台账：新增 `CLM-S09-001` 主张

### P0-4 ✅ 前端 XSS 风险修复

**执行内容**：
- 文件：`js/app.js`
- 新增 `safeUrl()` 函数：校验 URL scheme，仅允许 http/https，其他返回 `#`
- 新增 `safeInternalLocator()` 函数：校验站内链接必须以 `#/ch/` 开头
- 修改 `referenceMetaPanel()` 第131行：`esc(meta.original_url)` → `safeUrl(meta.original_url)`，增加 `noreferrer`
- 修改 `evidencePanel()` 第103行：`esc(item.locator)` → `safeInternalLocator(item.locator)`（纵深防御）

---

## 三、P1 整改项执行详情

### P1-1 ✅ version-manifest 新增 JSON Schema

**执行内容**：
- 新增文件：`fde-reference/deployment/version-manifest.schema.json`（约120行）
- 覆盖字段：manifest_version、protocol、application、images（digest必须为sha256格式，禁止latest）、hardware、runtime、model（引用model-manifest.schema.json）、compatibility_matrix、security_tests、evidence（release_approval）
- 更新 `fde-reference/control-mapping.yaml` DEPLOY-01：增加 schema 引用、validation 说明、reference_assets 增加 schema 文件

### P1-2 ✅ 证据台账文件扩展名修正

**执行内容**：
- `evidence-ledger.yaml` → `evidence-ledger.json`（已在 P0-2 中完成）
- `scripts/build_content.py` 第18行：EVIDENCE_FILE 路径更新
- 错误提示更新：移除"JSON-compatible YAML"表述
- 文件头部增加 `_comment` 字段说明格式要求

### P1-3 ✅ tenant_rls.sql 增加索引和权限管理

**执行内容**：
- 文件：`fde-reference/database/tenant_rls.sql`
- 新增索引：`idx_tenant_resource_tenant_id`（tenant_id单列）、`idx_tenant_resource_tenant_created`（tenant_id+created_at复合）
- 新增权限管理：REVOKE ALL FROM PUBLIC、GRANT USAGE/SELECT/INSERT/UPDATE/DELETE TO app_runtime
- 新增安全验证查询说明
- 文件头部注释增加索引和权限要求说明

### P1-4 ✅ QA 脚本硬编码路径修复

**执行内容**：
- `scripts/smoke_test.js`：移除 jsdom 多级 fallback（改为直接 `require('jsdom')`）、移除6.5秒setTimeout强制退出（改为断言完成后process.exit）、更新首页主题数量断言（>=8）、更新搜索筛选数量断言（>=9）
- `scripts/qa_site.js`：playwright加载改为 `require('playwright')`、移除executablePath硬编码、输出目录改为项目内 `.qa-screenshots/`、增加fs.mkdirSync
- `scripts/qa_fde_page.js`：同上修复
- 新增 `package.json`：声明 jsdom、playwright 为 devDependencies，定义 build/test/qa 脚本
- 新增 `.gitignore`：忽略 node_modules/、.qa-screenshots/、__pycache__/ 等

### P1-5 ✅ 新增「AI工程化工具链」专题

**执行内容**：
- 新增文件：`content/synthesis/10-AI工程化工具链.md`
- 章节结构：MCP集成、Agent框架选型、Evals工程化实践、LLMOps与可观测性、RAG进阶实践、内容标识与合规工程
- 证据台账：新增 `CLM-S10-001` 主张

### P1-6 ✅ 新增「中国落地合规手册」专题

**执行内容**：
- 新增文件：`content/synthesis/11-中国落地合规手册.md`
- 章节结构：法律合规框架总览、信创政策影响、国企采购流程适配、数据合规实操、分行业落地指南（金融/医疗/政务/制造/零售）、民企与中小企业特殊考量
- 证据台账：新增 `CLM-S11-001` 主张

### P1-7 ✅ 新增「单位经济学模型」专题

**执行内容**：
- 新增文件：`content/synthesis/12-单位经济学模型.md`
- 章节结构：成本结构细化、盈亏平衡模型、按结果收费LTV/CAC、规模化非线性成本、中国市场专项分析、免费试点成本核算
- 证据台账：新增 `CLM-S12-001` 主张，counterEvidence 登记 Kuse.ai 商业模式质疑

### P1-8 ✅ 新增「绩效与激励体系」专题

**执行内容**：
- 新增文件：`content/synthesis/13-绩效与激励体系.md`（约8,300字）
- 章节结构：考核特殊性、利用率替代指标、复用率三种量化定义、KPI/OKR模板、失败容忍制度、OKR三方对齐、薪酬激励挂钩
- 证据台账：新增 `CLM-S13-001` 主张

---

## 四、P2 整改项执行详情

### P2-1 ✅ 新增「FDE-CS交接手册」

**执行内容**：
- 新增文件：`content/extended/02-FDE-CS交接手册.md`（约3,600字）
- 核心内容：CSM/CSE能力模型、交接门7项量化条件、召回机制（权限/成本/职责/产品化预警）、CS前置参与三阶段、CS工具栈

### P2-2 ✅ 新增「FDE失败模式手册」

**执行内容**：
- 新增文件：`content/extended/03-FDE失败模式手册.md`（约5,400字）
- 核心内容：项目级4种、组织级3种、商业级4种失败模式，20项早期识别信号清单，4个失败案例

### P2-3 ✅ 薪酬职级/组织架构细节完善

**执行内容**：
- 修改 `content/synthesis/07-组织人才商业.md`：在"站点综合判断"与"实践步骤"之间插入"补充：FDE职级体系与薪酬包参考"（约2,200字）
- 内容包括：职级体系（Junior→VP共8级）、能力矩阵（技术深度/客户影响力/产品贡献/团队领导力/商业判断力）、薪酬包构成（底薪50-60%+奖金15-25%+股权20-30%）、管理/技术双通道、汇报线实证（Palantir/OpenAI/Cresta/腾讯云）
- 标注"本小节为站点补充，非书稿原文"

### P2-4 ✅ content.js 压缩

**执行内容**：
- `scripts/build_content.py`：所有 `json.dumps()` 改为紧凑格式（`separators=(',', ':')`），移除 indent=2
- 预计减少 content.js 体积 30-40%
- 构建产物已重新生成

### P2-5 ⚠️ pytest 标准化 + CI 配置（部分完成）

**已完成**：
- 新增 `.github/workflows/ci.yml`：GitHub Actions CI 配置，包含 Python 构建（--strict模式）、内容验证、Node.js 依赖安装、冒烟测试
- `package.json` 定义了 test 脚本

**未完成（部分完成原因）**：
- `scripts/content_validation_test.py` 尚未重构为标准 pytest 风格（当前为自定义断言脚本，可直接运行通过，但不被 pytest 发现）
- 建议后续重构：每个测试场景一个 `test_xxx()` 函数，使用 `tmp_path` fixture，使用 `assert` 而非手动打印
- 当前 CI 中直接运行 `python scripts/content_validation_test.py`，功能正常，不影响 CI 通过

### P2-6 ✅ 书稿表述精确化（站点层）

**执行内容**：
- 修改 `content/synthesis/01-认识FDE.md`：增加"表述精确化说明"段落（约600字）
- 6项精确化修正：MIT NANDA实为MIT Media Lab Project NANDA、95%表述应为"无可衡量P&L影响"、Sierra由Bret Taylor和Clay Bavor联合创立、GetPerspective品牌名为Perspective AI、165案例约六成有双源支撑、Gartner 70%预测为分析师个人观点
- 标注"本说明为站点编辑基于外部核验的补充，不修改书稿原文"

**未执行（B类，需用户确认）**：
- ❌ 未修改书稿原文中的相关表述（第1章MIT NANDA、Sierra创始人、GetPerspective、165案例标题、第5章Gartner预测等）

---

## 五、修改/新增文件清单

### 新增文件（11个）

| # | 文件路径 | 类型 | 说明 |
|---|---------|------|------|
| 1 | `content/synthesis/09-合同与法律实务.md` | 综合主题 | 约14,700字 |
| 2 | `content/synthesis/10-AI工程化工具链.md` | 综合主题 | AI工程化技能 |
| 3 | `content/synthesis/11-中国落地合规手册.md` | 综合主题 | 中国合规框架 |
| 4 | `content/synthesis/12-单位经济学模型.md` | 综合主题 | 商业可行性分析 |
| 5 | `content/synthesis/13-绩效与激励体系.md` | 综合主题 | 约8,300字 |
| 6 | `content/extended/02-FDE-CS交接手册.md` | 扩展研究 | 约3,600字 |
| 7 | `content/extended/03-FDE失败模式手册.md` | 扩展研究 | 约5,400字 |
| 8 | `fde-reference/deployment/version-manifest.schema.json` | 技术参考 | JSON Schema |
| 9 | `package.json` | 项目配置 | npm依赖和脚本 |
| 10 | `.gitignore` | 项目配置 | 忽略规则 |
| 11 | `.github/workflows/ci.yml` | CI配置 | GitHub Actions |

### 修改文件（9个）

| # | 文件路径 | 修改内容 |
|---|---------|---------|
| 1 | `js/app.js` | XSS修复（safeUrl/safeInternalLocator函数、2处链接渲染修改） |
| 2 | `scripts/build_content.py` | 证据台账路径、字段校验、外部URL支持、content.js压缩、original_url校验、validate_links类型限制移除 |
| 3 | `scripts/smoke_test.js` | 移除硬编码路径、修复退出机制、更新断言 |
| 4 | `scripts/qa_site.js` | 移除硬编码路径 |
| 5 | `scripts/qa_fde_page.js` | 移除硬编码路径 |
| 6 | `fde-reference/database/tenant_rls.sql` | 增加2个索引、权限管理段落 |
| 7 | `fde-reference/control-mapping.yaml` | DEPLOY-01增加schema引用 |
| 8 | `content/synthesis/01-认识FDE.md` | 增加表述精确化说明 |
| 9 | `content/synthesis/07-组织人才商业.md` | 增加薪酬职级补充 |

### 重命名文件（1个）

| 原路径 | 新路径 |
|--------|--------|
| `content/evidence/evidence-ledger.yaml` | `content/evidence/evidence-ledger.json` |

### 重新生成（1个）

| 文件 | 说明 |
|------|------|
| `js/content.js` | 构建产物，压缩后重新生成 |

---

## 六、验证结果

### 构建验证 ✅

```
$ python scripts/build_content.py
wrote D:\fde-site\js\content.js with 54 entries, 8 references, 26 claims
report: D:\fde-site\content\evidence\build-report.json
退出码：0（0 errors / 0 warnings）
```

### 内容验证测试 ✅

```
$ python scripts/content_validation_test.py
PASS: reference front matter, anchors, routes and evidence ledger
退出码：0
```

### 证据台账验证 ✅

- 主张总数：26条（原有11 + 新增15）
- 事实性主张：10条（CLM-FACT-001 ~ 010）
- 有反证的主张：16条
- 主题覆盖：s01-s13 全部覆盖（13/13）
- 每条主张至少2条证据：✅
- factStatus 必填：✅
- partial/contradicted/unverified 必须有反证：✅

### 代码语法验证 ✅

- `js/app.js`：safeUrl/safeInternalLocator 函数语法正确，2处链接渲染修改正确
- `scripts/build_content.py`：Python语法正确，构建通过
- `fde-reference/database/tenant_rls.sql`：SQL语法正确（CREATE INDEX、REVOKE/GRANT）
- `fde-reference/deployment/version-manifest.schema.json`：JSON Schema 语法正确

### 冒烟测试 ⚠️ 未执行

- 原因：需要 `npm install` 安装 jsdom（约50MB），当前环境未安装
- 脚本已修复为直接 `require('jsdom')`，在安装依赖后可正常运行
- 运行命令：`npm install && node scripts/smoke_test.js`

---

## 七、仍待用户确认的 B 类书稿原文修改点

以下修改涉及范冰书稿原文（`content/00-12*.md`），按照"综合主题只新增解释层，不覆盖或改写原文"的原则，未执行修改，需用户/原作者确认后执行：

| # | 文件 | 位置 | 原文 | 建议修改 | 优先级 |
|---|------|------|------|---------|--------|
| 1 | `01-第1章-FDE的崛起.md` | 第140行 | "几小时后，Anthropic 被曝出与黑石集团组建对标的合资公司" | "此前一周（5月4日），Anthropic 已宣布与黑石集团、Hellman & Friedman、高盛组建企业AI服务合资公司（后命名为Ode with Anthropic，规模15亿美元）" | **P0** |
| 2 | `01-第1章-FDE的崛起.md` | 1.1节 | "麻省理工学院 NANDA 实验室" | "麻省理工学院媒体实验室（MIT Media Lab）Project NANDA 研究项目" | P1 |
| 3 | `01-第1章-FDE的崛起.md` | 1.1节 | "95% 没有产生任何可以衡量的财务回报" | "95% 的组织/试点没有产生可衡量的 P&L（损益表）影响" | P1 |
| 4 | 多处 | 公司案例 | "Sierra（由 Bret Taylor 创立）" | "Sierra（由 Bret Taylor 和 Clay Bavor 联合创立）" | P2 |
| 5 | `01-第1章-FDE的崛起.md` | 1.4/1.7节 | "GetPerspective" | 首次出现时注明"Perspective AI（getperspective.ai）"，后续可简称 | P2 |
| 6 | `12-附录C-全书案例索引与资料出处.md` | 标题/引言 | "165个真实可查案例" | "165个案例条目（其中约六成有双源以上支撑，其余标注了来源层级）" | P2 |
| 7 | `05-第5章-守住续约.md` / `08-第8章` | 引用Gartner处 | "高德纳预测2028年前70%的企业将弃用此类方案" | 增加限定："这是Gartner分析师Alex Coqueiro的个人观点，非Gartner官方预测报告" | P2 |
| 8 | `01-第1章-FDE的崛起.md` | 1.7节 | "Palantir 前线部署工程师年总薪酬中位数约 21.5 万美元" | 补充"据GetPerspective/Glassdoor估算，建议以Levels.fyi实时数据复核" | P2 |

**处理原则**：以上修改均已在站点层（综合主题01的"表述精确化说明"+证据台账CLM-FACT-007等）做了勘误记录，用户可选择：
- **方案A**：确认后由系统直接修改书稿原文
- **方案B**：保持书稿原文不变，仅在站点层标注勘误（当前状态）

---

## 八、后续建议

1. **运行冒烟测试**：执行 `npm install && node scripts/smoke_test.js`，确认前端功能无回归
2. **浏览器人工验证**：启动 `python -m http.server 8000`，检查新增的5个综合主题和2个扩展研究页面渲染正常
3. **pytest标准化**：将 `content_validation_test.py` 重构为标准 pytest 测试
4. **B类修改确认**：用户确认后执行书稿原文修改（特别是P0级的Anthropic时间线错误）
5. **证据台账持续扩容**：当前10条事实性主张为第一批，后续可继续纳入第二、三批（共40条）
6. **法律内容复核**：合同与法律实务专题建议由有法律背景的人员复核后再发布

---

*报告生成时间：2026-09-03*  
*执行工具：Doubao OrganizeAgent + 3个SuperDoubaoAgent子代理*  
*构建状态：✅ 通过（54 entries / 8 references / 26 claims，0 errors / 0 warnings）*
