from pathlib import Path
import json
import build_content as build

sample = """---
id: ref-test-001
title: Test Reference
source_type: standard
organization: Test Org
publication_date: 2026-01-01
access_date: 2026-08-22
region: [\"全球\"]
themes:
  - s04
  - s08
content_kinds: [\"安全\", \"规范\"]
authority_level: A
original_url: https://example.com/source
copyright_mode: 摘要与定位引用
version: v1.0
status: active
review_date: 2027-02-22
---
# Test Reference

## Section A
Body.
"""

path = Path(build.ROOT) / "scripts" / "_tmp_reference_test.md"
path.write_text(sample, encoding="utf-8")
try:
    meta, body = build.parse_front_matter(sample, path)
    assert meta["id"] == "ref-test-001"
    assert meta["themes"] == ["s04", "s08"]
    assert meta["content_kinds"] == ["安全", "规范"]
    assert body.startswith("# Test Reference")
    assert "Section-A" in build.anchors_of(body)
finally:
    path.unlink(missing_ok=True)

route = build.parse_route("#/ch/r02/2.5-FDE-的试金石")
assert route == ("r02", "2.5-FDE-的试金石")
assert build.parse_route("https://example.com") is None

ledger = json.loads(build.read_text(build.EVIDENCE_FILE))
assert len(ledger["claims"]) >= 8
assert all(len(claim.get("evidence", [])) >= 2 for claim in ledger["claims"])

entries, errors, warnings = [], [], []
build.load_references(entries, errors, warnings)
assert not errors, errors
assert len(entries) >= 7
sv101 = next(entry for entry in entries if entry["id"] == "ref-sv101-fde-deployco-2026-01")
assert sv101["metadata"]["authority_level"] == "C"
assert "FDE-的双重闭环-部署结果与产品回流" in build.anchors_of(sv101["markdown"])
assert "从高频清晰流程开始-再拆分确定性-AI-与人工步骤" in build.anchors_of(sv101["markdown"])
assert "蒸馏可以落到-SDK-工具包与-Skill" in build.anchors_of(sv101["markdown"])
assert any(
    item.get("source") == "ref-sv101-fde-deployco-2026-01"
    for claim in ledger["claims"]
    for item in claim.get("evidence", [])
)
linkstart = next(entry for entry in entries if entry["id"] == "ref-linkstart-fde-mini-cto-2026-01")
assert linkstart["metadata"]["authority_level"] == "C"
linkstart_anchors = build.anchors_of(linkstart["markdown"])
assert "前线不等于驻场-关键是获得真实上下文" in linkstart_anchors
assert "不要招聘六边形超人-用团队覆盖-Echo-Delta-Dev" in linkstart_anchors
assert "兼职-FDE-生态的机会与外包化风险" in linkstart_anchors
assert "证据强度与使用限制" in linkstart_anchors
assert any(
    item.get("source") == "ref-linkstart-fde-mini-cto-2026-01"
    for claim in ledger["claims"]
    for item in claim.get("evidence", [])
)
assert sum(
    item.get("source") == "ref-linkstart-fde-mini-cto-2026-01"
    for claim in ledger["claims"]
    for item in claim.get("evidence", [])
) >= 8
linkloud_talk = next(entry for entry in entries if entry["id"] == "ref-linkloud-talk-fde-china-us-2026-01")
assert linkloud_talk["metadata"]["authority_level"] == "C"
linkloud_talk_anchors = build.anchors_of(linkloud_talk["markdown"])
assert "拿斧头开路之后必须把路修成产品" in linkloud_talk_anchors
assert "从-Demo-到-Pilot-先开放少量真实流量" in linkloud_talk_anchors
assert "复用资产分为组件-行业包和产品能力" in linkloud_talk_anchors
assert "签单前评估-API-产品就绪度与战略价值" in linkloud_talk_anchors
assert "证据强度与使用限制" in linkloud_talk_anchors
assert sum(
    item.get("source") == "ref-linkloud-talk-fde-china-us-2026-01"
    for claim in ledger["claims"]
    for item in claim.get("evidence", [])
) >= 11
crossing = next(entry for entry in entries if entry["id"] == "ref-crossing-rollingai-fde-2026-01")
assert crossing["metadata"]["authority_level"] == "C"
crossing_anchors = build.anchors_of(crossing["markdown"])
assert "标题中的-OpenAI-与-Anthropic-不是本节目的官方证据" in crossing_anchors
assert "撤场前完成业务-知识与系统三项闭环" in crossing_anchors
assert "AI-项目的三类失败条件" in crossing_anchors
assert "SOP-不是终结-而是从唯一答案退回底线" in crossing_anchors
assert "证据强度与使用限制" in crossing_anchors
assert sum(
    item.get("source") == "ref-crossing-rollingai-fde-2026-01"
    for claim in ledger["claims"]
    for item in claim.get("evidence", [])
) >= 11
hardhacker = next(entry for entry in entries if entry["id"] == "ref-hardhacker-fde-cse-2026-01")
assert hardhacker["metadata"]["authority_level"] == "C"
hardhacker_anchors = build.anchors_of(hardhacker["markdown"])
assert "与传统定制交付的区别必须通过闭环证明" in hardhacker_anchors
assert "FDE-与-CSE-按生命周期交接而不是互相替代" in hardhacker_anchors
assert "跨产品与交付的权责必须对等" in hardhacker_anchors
assert "双侧考核-客户结果与复用资产同时成立" in hardhacker_anchors
assert "数据回流必须建立授权而不是偷数据" in hardhacker_anchors
assert "证据强度与使用限制" in hardhacker_anchors
assert sum(
    item.get("source") == "ref-hardhacker-fde-cse-2026-01"
    for claim in ledger["claims"]
    for item in claim.get("evidence", [])
) >= 11
aialchemy = next(entry for entry in entries if entry["id"] == "ref-aialchemy-opc-fde-2026-01")
assert aialchemy["metadata"]["authority_level"] == "C"
aialchemy_anchors = build.anchors_of(aialchemy["markdown"])
assert "FDE-的阶段性宿命-填完缝之后要么消亡-要么转向新边疆" in aialchemy_anchors
assert "OPC-争论的可迁移结论-先找到付费者" in aialchemy_anchors
assert "FDE-与咨询-外包的边界仍要靠结果闭环" in aialchemy_anchors
assert "AI-转型往往是组织政治问题" in aialchemy_anchors
assert "可塑软件-FDE-可能把-改软件-变成产品的一部分" in aialchemy_anchors
assert "信息不对称-AI-采用不会只发生在一线城市" in aialchemy_anchors
assert "证据强度与使用限制" in aialchemy_anchors
assert sum(
    item.get("source") == "ref-aialchemy-opc-fde-2026-01"
    for claim in ledger["claims"]
    for item in claim.get("evidence", [])
) >= 11
print("PASS: reference front matter, anchors, routes and evidence ledger")





