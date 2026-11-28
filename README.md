# FDE 全景学习站

一个把多源 FDE 材料组织成**全景学习路径 + 可追溯资料库 + 证据治理中心**的纯静态网站。

站点不要求读者按来源自行拼接，而是先用八个主题回答 FDE 的定义、生命周期、组织、商业与中国落地，再链接回原始小节和证据台账核对上下文。

## 内容分层

### 1. 全景学习层

`content/synthesis/` 包含八个稳定主题：认识 FDE、找到真问题、赢得客户、进入生产、续约扩展、产品化复制、组织人才商业、中国落地风险伦理。

每个主题固定区分：综合结论、来源贡献、共同共识、张力分歧、站点判断、实践步骤、交付物、案例、待验证问题和证据摘要。

### 2. 实践工具箱

`content/tools/` 提供场景资格、真问题发现、灯塔评分、MVD／PoV 契约、生产就绪、客户健康分、价值兑现、产品化 RFC、撤场与团队能力评估等工作底稿。

### 3. 原始资料库

三份原始材料保持完整：

- `content/*.md`：范冰《前线部署工程师》书稿；
- `content/research/01-`～`13-`：腾讯研究院《FDE 模式行业观察与实践》；
- `content/research/14-`：圆桌 06 完整访谈。

综合主题只新增解释层，不覆盖或改写原文。

### 4. 后续参考资料库

`content/references/` 用于新增权威文档，按以下分类存放：

- `standards/`：标准与技术规范；
- `regulations/`：法规、政策与监管规则；
- `research/`：研究论文、数据与调研；
- `practices/`：官方实践与技术文档；
- `cases/`：可核验的一手案例；
- `interviews/`：专家访谈与从业者复盘。

新增文档必须带 Front Matter，包含稳定 ID、组织／作者、发布日期、访问日期、适用地区、权威等级、原始链接、版权方式、版本、状态和复核日期。模板位于 `content/references/_参考文档模板.md`。

### 5. 证据台账与治理

`content/evidence/evidence-ledger.yaml` 使用 JSON-compatible YAML 记录“具体主张—精确来源—适用边界—冲突—置信度—复核日期”。当前每个综合主题至少有一条主张，每条主张至少引用两条精确来源。

`content/governance/01-参考资料接入与证据治理.md` 说明资料分级、入库、冲突处理、版本退役和何时更新综合主题／工具。

原则是：

> 文档进入参考库，主张进入证据台账，复核后的判断进入综合主题，验证后的方法才进入实践工具。

### 6. 综合评估与扩展研究

- `content/outputs/`：三份核心材料的对比、张力和知识空缺分析；
- `content/extended/`：三份材料之外的扩展研究入口；
- `FDE全景实战_发布版.html`：企业实践版，包含阶段门、ROI、架构、Evals、安全、中国部署与技术参考包。

## 站点能力

- 首页提供系统学习、项目推进、来源核对三种入口；
- 生命周期导航：发现 → Land → Adopt → Renew → Expand → Replicate；
- 按角色推荐阅读；
- 原始资料与参考文档按来源折叠展示；
- 综合页展示证据主张、置信度、适用边界与精确来源；
- 搜索支持综合答案优先、同义词扩展、来源／参考／治理筛选；
- 章节目录、书签、阅读进度、深色模式、字号和移动端适配。

## 使用

直接打开 `index.html`，或运行：

```powershell
python -m http.server 8000
```

然后访问本地静态服务器。

## 内容更新流程

### 新增权威参考文档

推荐使用脚本创建带元数据的条目：

```powershell
python scripts/new_reference.py `
  --category standards `
  --id ref-example-001 `
  --title "参考文档标题" `
  --organization "发布机构" `
  --url "https://example.com/source" `
  --publication-date 2026-01-01 `
  --authority A `
  --themes s04,s08
```

然后完成：

1. 补充摘要、条款／章节定位和适用边界；
2. 把支持、限制或反驳的具体主张登记到 `content/evidence/evidence-ledger.yaml`；
3. 必要时更新 `content/synthesis/` 或 `content/tools/`，但不要改写原始材料；
4. 运行构建和测试。

### 构建与校验

```powershell
python scripts/build_content.py
python scripts/content_validation_test.py
node scripts/smoke_test.js
```

修改 Markdown 后重新生成 `js/content.js`。构建报告位于 `content/evidence/build-report.json`，会记录内容数量、参考资料数量、证据链接、错误和复核日期警告。

需要把复核日期等警告也视为失败时：

```powershell
python scripts/build_content.py --strict
```

需要浏览器视觉验收时，启动本地服务器后运行：

```powershell
node scripts/qa_site.js
```

## 目录结构

```text
fde-site/
├── index.html
├── css/style.css
├── js/
│   ├── app.js
│   ├── content.js             # 自动生成
│   └── marked.min.js
├── content/
│   ├── synthesis/             # 八个全景主题
│   ├── tools/                 # 实践模板与检查表
│   ├── references/            # 后续权威参考资料
│   ├── evidence/              # 证据台账与构建报告
│   ├── governance/            # 资料接入与证据治理
│   ├── research/              # 腾讯报告与圆桌原文
│   ├── outputs/               # 综合评估
│   ├── extended/              # 扩展研究入口
│   └── 00-～12-*.md           # 范冰书原文
├── scripts/
│   ├── build_content.py       # 构建、元数据、证据和链接校验
│   ├── new_reference.py       # 创建参考资料条目
│   ├── content_validation_test.py
│   ├── smoke_test.js
│   └── qa_site.js
├── fde-reference/             # 企业实践版技术控制参考包
└── FDE全景实战_发布版.html
```

## 内容边界

- **原文·范冰书 / 研究·腾讯报告 / 访谈·圆桌06**：来源材料；
- **综合学习 / 综合评估**：站点基于材料形成的解释性产物；
- **权威参考库**：外部参考，按等级、版本、适用范围与复核日期管理；
- **证据中心**：将来源拆成可支持、限制或反驳的主张；
- **扩展研究**：引入核心材料之外的规范、法规或工程资料，需按项目时间重新核验。

原始材料版权归各自作者和机构所有，仅供学习研究使用。新增参考资料遵守各来源版权与使用条款。

