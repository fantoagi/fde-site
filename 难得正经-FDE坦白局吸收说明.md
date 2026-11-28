# 《FDE坦白局》吸收说明（2026-10-21）

## 资料

- **名称**：《FDE坦白局：企业AI转型有多少坑？谁在贬值谁更值钱了？》
- **形式**：播客逐字稿（83分34秒），难得正经｜商业版今夜不设防
- **嘉宾**：甘逸凡（阿甘），RollingAI 创始人，自 2022 年服务上百家 500 强企业，团队出身管理咨询（MBB/四大），聚焦快消零售与医疗健康
- **发布**：2026-10-18；原文链接：https://www.xiaoyuzhoufm.com/episode/6ad3af3c0e4e410a05be68e9
- **与本站已有资料的关系**：与《十字路口 Crossing×RollingAI》（2026-06-03）同嘉宾但不同期，形成多源互证；与 SAP 原欣访谈（ERP 巨头视角）互补为咨询侧视角。

## 吸收了什么

### 1. 新增参考文档
`content/references/interviews/难得正经-FDE坦白局-2026.md`（id: ref-nandezhengjing-fde-2026-01，podcast-transcript，权威等级 C，themes 覆盖 s01/s02/s04/s06/s07/s08/s13）

### 2. 综合主题新增 7 处「新增参考」小节

| 主题 | 小节 | 核心增量 |
|---|---|---|
| s01 认识FDE | FDE 是能力包，卖的是认知差而非工时 | 能力包定义；三条路径（工程师/知识付费/咨询）；定义漂移风险 |
| s02 找到真问题 | 80%-90% 的坑在问题定义阶段 | 问题定义优先；企业需求三形态；兰开夏郡动力轴类比 |
| s04 进入生产 | AI 副店长——能力×意愿与千店扩展卡点 | 20→200→500-1000 家扩展曲线；意愿卡点与算薪流程适配 |
| s06 产品化复制 | Echo/Delta 分工设想与 Delta 执行被吞噬 | 嘉宾转述分类 + 与书稿官方口径冲突标注 |
| s07 组织人才商业 | 知识型专家经验付费化与 pair 模式 | 按使用付费激励；1v1 pair；知识治理师 |
| s08 中国落地风险伦理 | OpenAI 三层 FDE 架构（一方转述，待核验） | 生态分层观察；与 Anthropic-黑石事实冲突标注 |
| s13 绩效与激励体系 | 排班精细化的绩效悖论 | 店长拒绝采纳三原因；绩效需让使用者受益 |

### 3. 证据台账新增 7 条主张（32→39）

| ID | 主题 | 主张要点 | 状态/置信度 |
|---|---|---|---|
| CLM-FACT-017 | s01 | FDE 是能力包而非岗位，卖认知差 | partial / medium |
| CLM-FACT-018 | s02 | 80-90% 的坑在问题定义阶段 | partial / medium |
| CLM-FACT-019 | s06 | Echo/Delta 双类型（嘉宾转述，与书稿官方口径冲突） | partial / medium |
| CLM-FACT-020 | s08 | OpenAI 三层 FDE 架构（与 Anthropic-黑石主体混淆待核验） | unverified / low |
| CLM-FACT-021 | s04 | 扩展卡点=能力×意愿，需重设绩效+流程适配 | partial / medium |
| CLM-FACT-022 | s07 | 经验按使用付费激励知识型专家 | unverified / low |
| CLM-FACT-023 | s13 | 排班精细化绩效悖论 | partial / medium |

台账新统计：39 条，已验证 17 / 部分验证 17 / 未验证 4 / 已矛盾 1；含反证 29 条；置信度高 15 / 中 19 / 低 5。

## 验证结果

- `python scripts/build_content.py --strict` → **59 entries / 13 references / 39 claims，0 errors / 0 warnings**
- `python scripts/content_validation_test.py` → **PASS**

## 证据治理要点（本次特别处理）

1. **Echo/Delta 口径冲突**：书稿第 1 章引用的 Palantir 官方《Dev versus Delta》中 Delta 是 FDE 内部代号（"一个客户，调动多种能力"）；播客嘉宾所述"Echo=业务项、Delta=落地项"不一致——已在 s06 小节与 CLM-FACT-019 反证中如实标注，不当作 Palantir 官方岗位定义。
2. **OpenAI-黑石 DeployCo 与 Anthropic-黑石混淆**：站点已核验的事实是 Anthropic 与 Blackstone 等组建 Ode with Anthropic（2026-05-04，15 亿美元）；嘉宾称"OpenAI 与黑石成立 DeployCo"主体不一致，CLM-FACT-020 标 unverified 并在反证中说明，取得公告前不作为已核验事实。
3. **嘉宾自述数字**（服务 100+ 500 强、转化率+40%、20→200→500-1000 家、3 天复刻大型系统等）均标 C 级，无独立核验。

## 云文档同步状态

- 本地站点 ✅ 已完成吸收并构建通过。
- 云文档《FDE 全景学习站 · 内容总览》⚠️ **待同步**：本次执行期间环境 DNS 出现故障（lark-cli 无法解析 www.doubao.com），无法写入云文档。
- 全部增量内容已备好：`D:\fde-site\云文档增量更新内容-2026-10-21.md`（5 处全局数字、访谈条目、7 处综合主题小节、台账 39 行表格与统计、更新记录），39 行表格 XML 与统计文本已生成于 `D:\fde-site\_table_xml.json`。网络恢复后可直接执行同步，无需重新准备。
