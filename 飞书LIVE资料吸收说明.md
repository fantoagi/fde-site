# 飞书 LIVE 资料吸收说明

> **吸收日期**：2026-09-03
> **来源文档**：《飞书 AI 绝活大会 LIVE 资料包》（https://bytedance.larkoffice.com/docx/YEMWdbsW4omorJxm62RcNGtVnWb）
> **执行方式**：评估 → 新增参考文档 → 更新综合主题 → 登记证据台账 → 构建验证

## 一、吸收了什么

### 1. 新增 2 份案例参考文档（`content/references/cases/`）

| 文档 | 内容 | 价值 |
|---|---|---|
| `飞书AI绝活大会LIVE8-传统企业FDE-2026.md` | LIVE #8《我在传统企业做 FDE》分享者与行业：歌力思（服装）、古茗（茶饮）、万益蓝（益生菌）、张咋啦 Zara | 中国传统消费企业 FDE/AI 落地岗位的直接实例 |
| `飞书AI绝活大会LIVE7-SharedAgent-2026.md` | LIVE #7 团队级共享智能体案例：PMO 项目管理、销售、数据分析、HR 四个职能 | FDE 交付形态中的团队级 Shared Agent 组织采用证据 |

### 2. 更新 2 个综合主题（只追加，不改写原文）

- `content/synthesis/04-进入生产.md`：新增「团队级 Shared Agent 是进入生产的一种组织采用形态」小节
- `content/synthesis/08-中国落地风险伦理.md`：新增「中国传统消费企业已出现 FDE 与 AI 落地岗位」小节

### 3. 证据台账登记 1 条新主张（`content/evidence/evidence-ledger.json`）

- `CLM-FACT-011`：中国传统消费企业（歌力思/古茗/万益蓝）已出现 FDE 或同类 AI 落地岗位
  - factStatus = partial（来源为活动自我披露，权威等级 C）
  - 含 1 条限制性证据（What's Next 访谈对照）+ 1 条反证（来源层级限制）
- 台账总数：26 → 27 条

## 二、为什么吸收这些、跳过哪些

### 吸收判断（资深 FDE 视角）

1. **LIVE #8 是最高价值**：站点现有材料以硅谷/AI 原厂/互联网案例为主，中国传统消费企业（服装/茶饮/健康消费品）的 FDE 岗位实例是稀缺补充，直接支持 s08"中国市场并非不能运行 FDE"的判断。
2. **LIVE #7 补充交付形态**：Shared Agent（团队级共享智能体）与 FDE"把现场能力沉淀为可复用资产"的产品化逻辑同构，补充"进入生产"阶段的组织采用证据。
3. **其余 LIVE #1–#6**：主要为飞书 CLI/Agent 个人工具实践，与 FDE 主题关联度低，未纳入（避免稀释主题）。

### 明确跳过

- 活动预告、报名入口、黑客松参赛信息（时效性活动信息，非 FDE 知识）
- 分享者头像、概念片、内部流媒体（权限受限，不宜内嵌）
- LIVE #8 的回放/详细资料（活动 9/9 尚未举办，已如实标注"待活动后补充"）

## 三、证据纪律

- 新参考文档均带完整 Front Matter（id/title/source_type/organization/publication_date/access_date/region/themes/content_kinds/authority_level/original_url/copyright_mode/version/status/review_date/summary）
- 权威等级均标 C（社区活动、分享者自我披露）
- 活动资料中的岗位是否存在、是否符合 FDE 完整定义（对结果负责、产品改权、可复用、可撤场），已在文档中标注"需逐案核验"
- 未将厂商社区推广语境的市场信号当作独立统计证据

## 四、验证结果

- `python scripts/build_content.py --strict` → **56 entries / 10 references / 27 claims，0 errors / 0 warnings**
- `python scripts/content_validation_test.py` → **PASS**

## 五、后续待办

- LIVE #8 于 2026-09-09 举办后，补充回放链接与详细资料到案例文档，并复核 `CLM-FACT-011` 的 factStatus
- 若出现可独立核验的报道/招聘信息，可将 `CLM-FACT-011` 置信度从 medium 上调
