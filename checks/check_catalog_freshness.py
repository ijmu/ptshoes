#!/usr/bin/env python3
"""Catalog freshness gate (A6): alarm when 目录更新于 is older than 35 days.

Why: a stale timestamp tells buyers the catalog may be dead. The date may
only move when the catalog really changed (styles added/removed or FAQ /
tracking changes shipped) — bumping the date alone is a violation.
Usage: python3 checks/check_catalog_freshness.py [YYYY-MM-DD]
Exit 1 when stale or missing.
"""
import datetime, re, sys, os

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = open(os.path.join(root, "index.html"), encoding="utf-8").read()
m = re.search(r'目录更新于 <time datetime="(\d{4}-\d{2}-\d{2})"', html)
if not m:
    print("FAIL: catalog timestamp missing in index.html"); sys.exit(1)
updated = datetime.date.fromisoformat(m.group(1))
today = datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else datetime.date.today()
age = (today - updated).days
print(f"catalog updated {updated} · age {age}d · limit 35d")
if age > 35:
    print("ALARM: catalog timestamp stale — refresh the catalog for real, then move the date")
    sys.exit(1)
print("OK")
