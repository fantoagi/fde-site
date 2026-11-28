#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Create a metadata-complete reference Markdown stub in content/references/."""
from __future__ import annotations

import argparse
import re
from datetime import date, timedelta
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
REFERENCE_ROOT = (ROOT / "content" / "references").resolve()
CATEGORIES = {"standards", "regulations", "research", "practices", "cases", "interviews"}


def safe_name(value: str) -> str:
    name = re.sub(r"[\\/:*?\"<>|]+", "-", value).strip(" .-")
    return re.sub(r"\s+", "-", name)[:80] or "reference"


def split_list(value: str) -> list[str]:
    return [item.strip() for item in re.split(r"[,，]", value) if item.strip()]


def inline_list(values: list[str]) -> str:
    escaped = [item.replace('"', '\\"') for item in values]
    return "[" + ", ".join(f'"{item}"' for item in escaped) + "]"


def main() -> None:
    parser = argparse.ArgumentParser(description="创建 FDE 参考资料 Markdown 条目")
    parser.add_argument("--category", required=True, choices=sorted(CATEGORIES))
    parser.add_argument("--id", required=True, help="稳定 ID，例如 ref-nist-ai-rmf-001")
    parser.add_argument("--title", required=True)
    parser.add_argument("--organization", required=True)
    parser.add_argument("--url", required=True, help="原始来源 URL")
    parser.add_argument("--publication-date", required=True, help="YYYY-MM-DD")
    parser.add_argument("--source-type", default="official-document")
    parser.add_argument("--authority", choices=["A", "B", "C", "D"], default="B")
    parser.add_argument("--themes", default="", help="逗号分隔，如 s04,s08")
    parser.add_argument("--content-kinds", default="参考资料")
    parser.add_argument("--region", default="全球")
    parser.add_argument("--author", default="")
    parser.add_argument("--version", default="未标记")
    parser.add_argument("--status", choices=["active", "draft", "superseded", "archived"], default="draft")
    parser.add_argument("--copyright-mode", default="摘要与定位引用")
    parser.add_argument("--summary", default="")
    parser.add_argument("--review-days", type=int, default=180)
    args = parser.parse_args()

    if not re.fullmatch(r"[a-z0-9][a-z0-9._-]{2,80}", args.id):
        parser.error("--id 只能使用小写字母、数字、点、下划线和连字符，长度 3-81")
    try:
        date.fromisoformat(args.publication_date)
    except ValueError:
        parser.error("--publication-date 必须为有效的 YYYY-MM-DD")
    parsed_url = urlparse(args.url)
    if parsed_url.scheme not in {"http", "https"} or not parsed_url.netloc:
        parser.error("--url 必须是 http/https 原始来源")
    if args.review_days < 1:
        parser.error("--review-days 必须大于 0")

    category_dir = (REFERENCE_ROOT / args.category).resolve()
    if REFERENCE_ROOT not in category_dir.parents:
        parser.error("无效分类目录")
    category_dir.mkdir(parents=True, exist_ok=True)
    target = category_dir / f"{safe_name(args.title)}.md"
    if target.exists():
        parser.error(f"文件已存在：{target}")
    review_date = date.today() + timedelta(days=args.review_days)
    themes = split_list(args.themes)
    kinds = split_list(args.content_kinds)
    regions = split_list(args.region)

    content = f'''---
id: {args.id}
title: "{args.title.replace('"', '\\"')}"
source_type: {args.source_type}
organization: "{args.organization.replace('"', '\\"')}"
author: "{args.author.replace('"', '\\"')}"
publication_date: {args.publication_date}
access_date: {date.today().isoformat()}
effective_date: ""
region: {inline_list(regions)}
themes: {inline_list(themes)}
content_kinds: {inline_list(kinds)}
authority_level: {args.authority}
original_url: {args.url}
copyright_mode: "{args.copyright_mode.replace('"', '\\"')}"
version: "{args.version.replace('"', '\\"')}"
status: {args.status}
review_date: {review_date.isoformat()}
superseded_by: ""
summary: "{args.summary.replace('"', '\\"')}"
---

# {args.title}

## 来源摘要

请概括与 FDE 知识体系直接相关的内容，并说明来源身份与适用范围。

## 关键主张与精确定位

| 主张 | 章节／条款／页码 | 支持／限制／反驳 | 备注 |
|---|---|---|---|
| 待填写 | 待填写 | 待填写 | 待填写 |

## 与现有主题的关系

- 可能影响的主题：{', '.join(themes) if themes else '待填写'}
- 是否改变现有结论：待复核
- 是否需要更新实践工具：待复核

## 冲突与适用边界

- 地区：{', '.join(regions)}
- 版本：{args.version}
- 已知限制：待填写

## 编辑备注

完成证据台账登记后，将状态从 `draft` 调整为 `active`。
'''
    target.write_text(content, encoding="utf-8")
    print(target)
    print("下一步：补充摘要与定位 → 登记 evidence-ledger.yaml → 运行 python scripts/build_content.py")


if __name__ == "__main__":
    main()
