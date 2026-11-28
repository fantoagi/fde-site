# 证据台账说明

`evidence-ledger.yaml` 使用 **JSON-compatible YAML**：文件扩展名为 YAML，但内容保持合法 JSON，以确保构建脚本只依赖 Python 标准库。

每条主张至少包含：

- `id`：稳定主张 ID；
- `theme`：对应综合主题，如 `s04`；
- `text`：可被支持或反驳的单一判断；
- `status`：`draft`、`reviewed`、`contested` 或 `deprecated`；
- `confidence`：`low`、`medium` 或 `high`；
- `editorialConclusion`：站点当前判断；
- `applicability`：适用行业、地区与前提；
- `evidence`：至少两条精确来源链接；
- `counterEvidence`：反证、限制条件或冲突材料；
- `reviewedAt`、`reviewDue`：复核时间。

新增材料时，不要只在综合文章中手工加一句话。应先登记证据台账，再修改综合判断，并在构建报告中确认没有断链、过期或缺证据问题。
