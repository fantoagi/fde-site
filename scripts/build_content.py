#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build the static content model and validate provenance/evidence links."""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from datetime import date, datetime
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content"
OUT = ROOT / "js" / "content.js"
EVIDENCE_FILE = SRC / "evidence" / "evidence-ledger.json"
REPORT_FILE = SRC / "evidence" / "build-report.json"

SYNTHESIS_META = [
    ("认识 FDE", "定义、由来、岗位边界与适用场景", ["定义", "由来", "边界", "外包", "实施", "角色"]),
    ("找到真问题", "PSF、现场发现、价值基线与 MVD", ["真问题", "PSF", "痛点", "调研", "MVD", "价值验证"]),
    ("筛选并赢得客户", "灯塔客户、商业资格、信任与验证契约", ["灯塔客户", "赢得客户", "ICP", "采购", "PoV", "信任"]),
    ("从 Demo 进入生产", "激活、集成、Evals、安全与组织采用", ["Demo", "生产", "激活", "Evals", "部署", "采用"]),
    ("守住续约并扩大收入", "健康分、价值兑现、续约与扩展", ["续约", "扩展", "健康分", "价值兑现", "定价", "收入"]),
    ("产品化并规模复制", "蒸馏、复用资产、Echo/Delta 与撤场", ["产品化", "复制", "蒸馏", "复用", "Echo", "Delta"]),
    ("组织、人才与商业模型", "Pod、FDPM、招聘考核、毛利与服务陷阱", ["组织", "人才", "FDPM", "招聘", "考核", "毛利"]),
    ("中国落地、风险与职业伦理", "项目制环境、生态伙伴、部署约束与职业底线", ["中国", "风险", "伦理", "伙伴", "私有化", "项目制"]),
]

REFERENCE_REQUIRED = [
    "id", "title", "source_type", "organization", "publication_date", "access_date",
    "region", "themes", "content_kinds", "authority_level", "original_url",
    "copyright_mode", "version", "status", "review_date",
]
REFERENCE_CATEGORIES = {
    "standards": "标准与规范",
    "regulations": "法规与政策",
    "research": "研究与数据",
    "practices": "官方实践",
    "cases": "案例材料",
    "interviews": "专家访谈",
}
VALID_AUTHORITY = {"A", "B", "C", "D"}
VALID_REFERENCE_STATUS = {"active", "draft", "superseded", "archived"}
VALID_CLAIM_STATUS = {"draft", "reviewed", "contested", "deprecated"}
VALID_CONFIDENCE = {"low", "medium", "high"}


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8-sig")


def parse_scalar(raw: str) -> Any:
    value = raw.strip()
    if not value:
        return ""
    if value[0:1] in ('"', "'") and value[-1:] == value[0]:
        return value[1:-1]
    if value.startswith("[") and value.endswith("]"):
        try:
            return json.loads(value)
        except json.JSONDecodeError:
            return [item.strip().strip('"\'') for item in value[1:-1].split(",") if item.strip()]
    lowered = value.lower()
    if lowered in {"true", "false"}:
        return lowered == "true"
    if lowered in {"null", "none", "~"}:
        return None
    if re.fullmatch(r"-?\d+", value):
        return int(value)
    return value


def parse_front_matter(text: str, path: Path) -> tuple[dict[str, Any], str]:
    """Parse the small YAML subset documented by the reference template."""
    if not text.startswith("---\n") and not text.startswith("---\r\n"):
        return {}, text
    normalized = text.replace("\r\n", "\n")
    end = normalized.find("\n---\n", 4)
    if end < 0:
        raise ValueError(f"{path}: Front Matter 缺少结束分隔符 ---")
    block = normalized[4:end]
    body = normalized[end + 5:].lstrip("\n")
    meta: dict[str, Any] = {}
    current_list: str | None = None
    for line_no, line in enumerate(block.splitlines(), start=2):
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        item = re.match(r"^\s*-\s+(.+)$", line)
        if item and current_list:
            meta.setdefault(current_list, []).append(parse_scalar(item.group(1)))
            continue
        match = re.match(r"^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$", line)
        if not match:
            raise ValueError(f"{path}:{line_no}: 不支持的 Front Matter 语法")
        key, raw = match.groups()
        if raw.strip():
            meta[key] = parse_scalar(raw)
            current_list = None
        else:
            meta[key] = []
            current_list = key
    return meta, body


def title_of(md: str, fallback: str) -> str:
    match = re.search(r"^#\s+(.+?)\s*$", md, re.M)
    return match.group(1).strip() if match else fallback


def add_entry(entries: list[dict[str, Any]], *, entry_id: str, file_name: str, entry_type: str,
              md: str, source_label: str, kind: str, source_part: str = "", summary: str = "",
              tags: list[str] | None = None, metadata: dict[str, Any] | None = None) -> None:
    entry = {
        "id": entry_id,
        "file": file_name.replace("\\", "/"),
        "type": entry_type,
        "sourcePart": source_part,
        "sourceLabel": source_label,
        "kind": kind,
        "title": title_of(md, Path(file_name).stem),
        "summary": summary,
        "tags": tags or [],
        "markdown": md,
    }
    if metadata:
        entry["metadata"] = metadata
        entry["authorityLevel"] = metadata.get("authority_level", "")
        entry["reviewDate"] = metadata.get("review_date", "")
        entry["status"] = metadata.get("status", "")
    entries.append(entry)


def book_part(prefix: str) -> str:
    if prefix == "00":
        return "前言"
    if prefix == "09":
        return "后记"
    if prefix in ("10", "11", "12"):
        return "附录"
    return "正文"


def parse_iso(value: Any, field: str, context: str, errors: list[str]) -> date | None:
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        errors.append(f"{context}: {field} 必须是 YYYY-MM-DD")
        return None
    try:
        return date.fromisoformat(value)
    except ValueError:
        errors.append(f"{context}: {field} 不是有效日期：{value}")
        return None


def normalize_list(value: Any) -> list[str]:
    if value is None:
        return []
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    return [str(value).strip()] if str(value).strip() else []


def load_references(entries: list[dict[str, Any]], errors: list[str], warnings: list[str]) -> None:
    base = SRC / "references"
    if not base.exists():
        return
    today = date.today()
    for path in sorted(base.rglob("*.md")):
        if path.name.lower() == "readme.md" or path.name.startswith("_"):
            continue
        rel = path.relative_to(SRC).as_posix()
        try:
            metadata, md = parse_front_matter(read_text(path), path)
        except ValueError as exc:
            errors.append(str(exc))
            continue
        context = f"参考文档 {rel}"
        missing = [field for field in REFERENCE_REQUIRED if metadata.get(field) in (None, "", [])]
        if missing:
            errors.append(f"{context}: 缺少必填元数据：{', '.join(missing)}")
            continue
        authority = str(metadata.get("authority_level", "")).upper()
        metadata["authority_level"] = authority
        if authority not in VALID_AUTHORITY:
            errors.append(f"{context}: authority_level 必须为 A/B/C/D")
        status = str(metadata.get("status", "")).lower()
        metadata["status"] = status
        if status not in VALID_REFERENCE_STATUS:
            errors.append(f"{context}: status 必须为 {', '.join(sorted(VALID_REFERENCE_STATUS))}")
        original_url = str(metadata.get("original_url", ""))
        if original_url and not re.match(r"^https?://", original_url):
            errors.append(f"{context}: original_url 必须为 http/https 协议: {original_url}")
        for field in ("publication_date", "access_date", "review_date"):
            parsed = parse_iso(metadata.get(field), field, context, errors)
            if field == "review_date" and parsed:
                if parsed < today:
                    warnings.append(f"{context}: 已超过复核日期 {parsed.isoformat()}")
                elif (parsed - today).days <= 30:
                    warnings.append(f"{context}: 将在 30 天内到达复核日期 {parsed.isoformat()}")
        if metadata.get("effective_date"):
            parse_iso(metadata.get("effective_date"), "effective_date", context, errors)
        if status == "superseded" and not metadata.get("superseded_by"):
            warnings.append(f"{context}: 已标记 superseded，但未填写 superseded_by")
        metadata["themes"] = normalize_list(metadata.get("themes"))
        metadata["content_kinds"] = normalize_list(metadata.get("content_kinds"))
        metadata["region"] = normalize_list(metadata.get("region"))
        category = path.relative_to(base).parts[0] if len(path.relative_to(base).parts) > 1 else "research"
        source_part = REFERENCE_CATEGORIES.get(category, category)
        label = ("权威参考" if authority in {"A", "B"} else "参考资料") + f"·{authority}"
        tags = list(dict.fromkeys(metadata["themes"] + metadata["content_kinds"] +
                                  [str(metadata.get("organization", "")), source_part, f"等级{authority}"]))
        add_entry(entries, entry_id=str(metadata["id"]), file_name=rel, entry_type="reference", md=md,
                  source_label=label, kind="reference", source_part=source_part,
                  summary=str(metadata.get("summary", "")), tags=tags, metadata=metadata)


def slugify(text: str) -> str:
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"[*_`~]", "", text).strip()
    chars = [ch if (ch.isalnum() or ch in ".-") else "-" for ch in text]
    slug = re.sub(r"-{2,}", "-", "".join(chars)).strip("-")
    return slug or "section"


def anchors_of(md: str) -> set[str]:
    anchors = {"top"}
    seen: dict[str, int] = {}
    for match in re.finditer(r"^(#{2,3})\s+(.*?)\s*$", md, re.M):
        base = slugify(match.group(2))
        count = seen.get(base, 0) + 1
        seen[base] = count
        anchors.add(base if count == 1 else f"{base}-{count}")
    return anchors


def parse_route(locator: str) -> tuple[str, str] | None:
    match = re.fullmatch(r"#/ch/([^/]+)(?:/(.+))?", locator or "")
    if not match:
        return None
    return match.group(1), match.group(2) or "top"


def load_evidence() -> dict[str, Any]:
    if not EVIDENCE_FILE.exists():
        return {"schemaVersion": 1, "updated": "", "claims": []}
    raw = read_text(EVIDENCE_FILE).strip()
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise ValueError(
            f"{EVIDENCE_FILE}: 请保持合法 JSON 语法：{exc}"
        ) from exc
    if not isinstance(data, dict) or not isinstance(data.get("claims", []), list):
        raise ValueError(f"{EVIDENCE_FILE}: 根节点必须包含 claims 数组")
    return data


def validate_links(entries: list[dict[str, Any]], ledger: dict[str, Any], errors: list[str],
                   warnings: list[str]) -> dict[str, Any]:
    by_id = {entry["id"]: entry for entry in entries}
    if len(by_id) != len(entries):
        seen: set[str] = set()
        duplicates = sorted({entry["id"] for entry in entries if entry["id"] in seen or seen.add(entry["id"])})
        errors.append(f"内容 ID 重复：{', '.join(duplicates)}")
    anchor_map = {entry_id: anchors_of(entry["markdown"]) for entry_id, entry in by_id.items()}
    source_links = 0
    for entry in entries:
        for locator in re.findall(r"\]\((#/ch/[^)\s]+)(?:\s+[^)]*)?\)", entry["markdown"]):
            source_links += 1
            route = parse_route(locator)
            if not route:
                errors.append(f"{entry['file']}: 无效站内链接 {locator}")
                continue
            target, anchor = route
            if target not in by_id:
                errors.append(f"{entry['file']}: 链接目标不存在 {locator}")
            elif anchor not in anchor_map[target]:
                errors.append(f"{entry['file']}: 链接锚点不存在 {locator}")

    claim_ids: set[str] = set()
    claims_by_theme: dict[str, int] = {}
    evidence_links = 0
    reviewed_claims = 0
    today = date.today()
    for claim in ledger.get("claims", []):
        claim_id = str(claim.get("id", "")).strip()
        context = f"证据主张 {claim_id or '<missing-id>'}"
        if not claim_id:
            errors.append("证据主张缺少 id")
            continue
        if claim_id in claim_ids:
            errors.append(f"证据主张 ID 重复：{claim_id}")
        claim_ids.add(claim_id)
        for field in ("text", "theme", "claimType", "factStatus", "status", "confidence", "editorialConclusion",
                      "applicability", "owner", "reviewedAt", "reviewDue"):
            if claim.get(field) in (None, "", []):
                errors.append(f"{context}: 缺少字段 {field}")
        theme = str(claim.get("theme", ""))
        if theme not in by_id or by_id.get(theme, {}).get("type") != "synthesis":
            errors.append(f"{context}: theme 必须指向综合主题，当前为 {theme}")
        claims_by_theme[theme] = claims_by_theme.get(theme, 0) + 1
        status = str(claim.get("status", ""))
        confidence = str(claim.get("confidence", ""))
        if status not in VALID_CLAIM_STATUS:
            errors.append(f"{context}: status 无效：{status}")
        if confidence not in VALID_CONFIDENCE:
            errors.append(f"{context}: confidence 无效：{confidence}")
        if status == "reviewed":
            reviewed_claims += 1
        parse_iso(claim.get("reviewedAt"), "reviewedAt", context, errors)
        due = parse_iso(claim.get("reviewDue"), "reviewDue", context, errors)
        if due and due < today:
            warnings.append(f"{context}: 已超过复核日期 {due.isoformat()}")
        evidence = claim.get("evidence", [])
        if not isinstance(evidence, list) or len(evidence) < 2:
            errors.append(f"{context}: 至少需要两条证据")
            evidence = evidence if isinstance(evidence, list) else []
        unique_sources: set[str] = set()
        for item in evidence:
            evidence_links += 1
            source = str(item.get("source", ""))
            locator = str(item.get("locator", ""))
            unique_sources.add(source)
            route = parse_route(locator)
            is_external = source.startswith("ext-")
            is_url = bool(re.match(r"^https?://", locator))
            if not is_external and source not in by_id:
                errors.append(f"{context}: 证据 source 不存在：{source}")
            if is_external:
                if not is_url:
                    errors.append(f"{context}: 外部来源(ext-)的 locator 必须为 http/https URL：{locator}")
            elif not route:
                errors.append(f"{context}: 证据 locator 无效：{locator}")
            else:
                target, anchor = route
                if target != source:
                    errors.append(f"{context}: source 与 locator 不一致：{source} / {locator}")
                elif target in anchor_map and anchor not in anchor_map[target]:
                    errors.append(f"{context}: 证据锚点不存在：{locator}")
        if len(unique_sources) < 2:
            warnings.append(f"{context}: 证据虽有多条，但来源不足两个")
        if status == "contested" and not claim.get("counterEvidence"):
            warnings.append(f"{context}: contested 主张应提供 counterEvidence")
        fact_status = str(claim.get("factStatus", ""))
        if fact_status in ("partial", "contradicted", "unverified") and not claim.get("counterEvidence"):
            errors.append(f"{context}: factStatus 为 {fact_status} 的主张必须提供 counterEvidence")

    synthesis_ids = [entry["id"] for entry in entries if entry["type"] == "synthesis"]
    for theme in synthesis_ids:
        if not claims_by_theme.get(theme):
            errors.append(f"综合主题 {theme} 缺少证据台账主张")

    ledger["stats"] = {
        "claimCount": len(ledger.get("claims", [])),
        "reviewedClaimCount": reviewed_claims,
        "evidenceLinkCount": evidence_links,
        "sourceLinkCount": source_links,
    }
    return ledger["stats"]


def build(strict_warnings: bool = False) -> int:
    entries: list[dict[str, Any]] = []
    errors: list[str] = []
    warnings: list[str] = []

    synthesis_dir = SRC / "synthesis"
    for i, path in enumerate(sorted(synthesis_dir.glob("*.md")), start=1):
        _, md = parse_front_matter(read_text(path), path)
        meta = SYNTHESIS_META[i - 1] if i <= len(SYNTHESIS_META) else (title_of(md, path.name), "", [])
        add_entry(entries, entry_id=f"s{i:02d}", file_name=path.relative_to(SRC).as_posix(),
                  entry_type="synthesis", md=md, source_label="综合学习", kind="synthesis",
                  summary=meta[1], tags=meta[2])

    tools_dir = SRC / "tools"
    if tools_dir.exists():
        for i, path in enumerate(sorted(tools_dir.glob("*.md")), start=1):
            _, md = parse_front_matter(read_text(path), path)
            add_entry(entries, entry_id=f"t{i:02d}", file_name=path.relative_to(SRC).as_posix(),
                      entry_type="toolkit", md=md, source_label="实践工具", kind="toolkit",
                      summary="十套从项目资格、生产放行到产品化撤场的可复制工作底稿",
                      tags=["工具箱", "模板", "检查表", "MVD", "PRR", "健康分", "RFC"])

    for path in sorted(SRC.glob("*.md")):
        if path.name == "README.md":
            continue
        _, md = parse_front_matter(read_text(path), path)
        prefix = path.name[:2]
        add_entry(entries, entry_id=prefix, file_name=path.name, entry_type="book", md=md,
                  source_label="原文·范冰书", kind="source", source_part=book_part(prefix),
                  tags=["范冰书", book_part(prefix)])

    research_dir = SRC / "research"
    if research_dir.exists():
        for i, path in enumerate(sorted(research_dir.glob("*.md")), start=1):
            _, md = parse_front_matter(read_text(path), path)
            is_roundtable = i == 14
            add_entry(entries, entry_id=f"r{i:02d}", file_name=path.relative_to(SRC).as_posix(),
                      entry_type="roundtable" if is_roundtable else "report", md=md,
                      source_label="访谈·圆桌06" if is_roundtable else "研究·腾讯报告",
                      kind="source", tags=["圆桌", "访谈", "非共识"] if is_roundtable else ["腾讯报告", "研究", "中国"])

    outputs_dir = SRC / "outputs"
    if outputs_dir.exists():
        for i, path in enumerate(sorted(outputs_dir.glob("*.md")), start=1):
            _, md = parse_front_matter(read_text(path), path)
            add_entry(entries, entry_id=f"o{i:02d}", file_name=path.relative_to(SRC).as_posix(),
                      entry_type="output", md=md, source_label="综合评估", kind="analysis",
                      tags=["对比", "评估", "知识空缺"])

    governance_dir = SRC / "governance"
    if governance_dir.exists():
        for i, path in enumerate(sorted(governance_dir.glob("*.md")), start=1):
            _, md = parse_front_matter(read_text(path), path)
            add_entry(entries, entry_id=f"g{i:02d}", file_name=path.relative_to(SRC).as_posix(),
                      entry_type="governance", md=md, source_label="证据治理", kind="governance",
                      summary="新增参考资料的分级、入库、证据登记、复核与更新规则",
                      tags=["参考资料", "证据台账", "版本", "复核", "编辑规范"])

    load_references(entries, errors, warnings)

    extended_dir = SRC / "extended"
    if extended_dir.exists():
        for i, path in enumerate(sorted(extended_dir.glob("*.md")), start=1):
            _, md = parse_front_matter(read_text(path), path)
            add_entry(entries, entry_id=f"x{i:02d}", file_name=path.relative_to(SRC).as_posix(),
                      entry_type="extended", md=md, source_label="扩展研究", kind="extended",
                      tags=["全景实战", "架构", "Evals", "治理", "工具包"])

    try:
        ledger = load_evidence()
    except ValueError as exc:
        errors.append(str(exc))
        ledger = {"schemaVersion": 1, "updated": "", "claims": []}
    stats = validate_links(entries, ledger, errors, warnings)

    reference_count = sum(1 for entry in entries if entry["type"] == "reference")
    active_reference_count = sum(1 for entry in entries if entry["type"] == "reference" and entry.get("status") == "active")
    report = {
        "generatedAt": datetime.now().astimezone().isoformat(timespec="seconds"),
        "entryCount": len(entries),
        "referenceCount": reference_count,
        "activeReferenceCount": active_reference_count,
        "evidence": stats,
        "errors": errors,
        "warnings": warnings,
        "status": "failed" if errors or (strict_warnings and warnings) else "passed",
    }
    REPORT_FILE.parent.mkdir(parents=True, exist_ok=True)
    REPORT_FILE.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    if errors or (strict_warnings and warnings):
        print("content build failed", file=sys.stderr)
        for message in errors:
            print(f"ERROR: {message}", file=sys.stderr)
        for message in warnings:
            print(f"WARNING: {message}", file=sys.stderr)
        print(f"report: {REPORT_FILE}", file=sys.stderr)
        return 1

    readme_md = read_text(SRC / "README.md")
    meta = {
        "siteTitle": "FDE 全景学习站",
        "title": "FDE 全景学习站",
        "subtitle": "从多源材料建立一套可追溯、可复核的前线部署工程知识体系",
        "definition": "FDE 是一个对业务结果负责、在客户现场推动生产落地，并把客户差异沉淀为可复制产品能力的跨边界角色与组织机制。",
        "version": f"内容基线 {date.today().isoformat()}",
        "source": "https://github.com/xdash/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer",
        "readmeMd": readme_md,
        "sourceCount": 3,
        "referenceCount": reference_count,
        "activeReferenceCount": active_reference_count,
    }
    compact_separators = (",", ":")
    js = (
        "// AUTO-GENERATED by scripts/build_content.py - do not edit by hand.\n"
        "// 原始材料保持忠实；synthesis/output/governance/extended 为站点编辑层。\n\n"
        "const BOOK_META = " + json.dumps(meta, ensure_ascii=False, separators=compact_separators) + ";\n\n"
        "const EVIDENCE_LEDGER = " + json.dumps(ledger, ensure_ascii=False, separators=compact_separators) + ";\n\n"
        "const BUILD_REPORT = " + json.dumps(report, ensure_ascii=False, separators=compact_separators) + ";\n\n"
        "const BOOK = " + json.dumps(entries, ensure_ascii=False, separators=compact_separators) + ";\n"
    )
    OUT.write_text(js, encoding="utf-8")
    print(f"wrote {OUT} with {len(entries)} entries, {reference_count} references, {stats.get('claimCount', 0)} claims")
    for message in warnings:
        print(f"WARNING: {message}")
    print(f"report: {REPORT_FILE}")
    return 0


def main() -> None:
    parser = argparse.ArgumentParser(description="Build and validate FDE site content")
    parser.add_argument("--strict", action="store_true", help="treat warnings as build failures")
    args = parser.parse_args()
    raise SystemExit(build(strict_warnings=args.strict))


if __name__ == "__main__":
    main()
