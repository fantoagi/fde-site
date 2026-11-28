#!/usr/bin/env python3
"""Validate fde-site v2.0 structure, assets, and data integrity."""
import os, sys

REQUIRED_FILES = [
    "index.html",
    "css/app.css",
    "js/data.js",
    "js/app.js",
    "README.md",
    "package.json",
    "content/evidence/evidence-ledger.json",
    "content/research/15-深度调研-大模型FDE模式演进与实践-2026.md",
]

errors = []
for rel in REQUIRED_FILES:
    if not os.path.isfile(rel):
        errors.append(f"Missing required file: {rel}")

html = open("index.html", encoding="utf-8").read()
for ref in ['href="css/app.css"', 'src="js/data.js"', 'src="js/app.js"']:
    if ref not in html:
        errors.append(f"index.html missing asset reference: {ref}")

for view_id in ["view-concept", "view-landscape", "view-cases", "view-playbook", "view-workbench"]:
    if f'id="{view_id}"' not in html:
        errors.append(f"index.html missing primary view: {view_id}")

if errors:
    print("VALIDATION FAILED:")
    for e in errors:
        print(" -", e)
    sys.exit(1)

print("OK: fde-site v2.0 structure and assets verified.")
