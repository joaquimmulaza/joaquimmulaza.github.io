#!/usr/bin/env python3
"""Capture homepage screenshots for portfolio projects (1440x900, <200KB JPEG)."""
from __future__ import annotations

import io
import re
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "images" / "projects"

LIVE = [
    ("eggiovetti", "https://eggiovetti-angola.vercel.app"),
    ("paia", "https://paia-dun.vercel.app"),
    ("makini", "https://makini.vercel.app"),
    ("ubuntu-analytica", "https://ubuntu-analytica.vercel.app"),
    ("fardo-fashion", "https://fardo-fashion-ecommerce.vercel.app"),
    ("intranet-soclima", "https://intranet-soclima.vercel.app"),
    ("tasks-app", "https://tasks-app-joaquim.netlify.app/"),
    ("auto-excel", "https://frontend-five-beta-69lrg2w7f9.vercel.app"),
    ("sobaixa", "https://sobaixa.vercel.app"),
    ("kamba-legal", "https://kamba-legal-v2.web.app"),
]


def optimize_jpeg(png_bytes: bytes, dest: Path) -> int:
    img = Image.open(io.BytesIO(png_bytes)).convert("RGB")
    w, h = img.size
    if w > 1440:
        nh = int(h * (1440 / w))
        img = img.resize((1440, nh), Image.Resampling.LANCZOS)

    for quality in (82, 74, 66, 58, 50):
        buf = io.BytesIO()
        img.save(buf, format="JPEG", optimize=True, quality=quality, progressive=True)
        if buf.tell() <= 200_000 or quality == 50:
            dest.write_bytes(buf.getvalue())
            return buf.tell()
    return dest.stat().st_size


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})

        for slug, url in LIVE:
            dest = OUT / f"{slug}.jpg"
            print(f"Capturing {slug} …", flush=True)
            try:
                page.goto(url, wait_until="networkidle", timeout=90_000)
                page.wait_for_timeout(1500)
                png = page.screenshot(full_page=False, type="png")
                size = optimize_jpeg(png, dest)
                print(f"  → {dest.name} ({size // 1024} KB)")
            except Exception as exc:
                print(f"  FAILED {slug}: {exc}")

        browser.close()


if __name__ == "__main__":
    main()