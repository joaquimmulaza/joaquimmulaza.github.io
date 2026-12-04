#!/usr/bin/env python3
"""Mobile viewport captures (390x844) for flagship / weak project shots."""
from __future__ import annotations

import io
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "images" / "projects"

SHOTS = [
    ("boleia", "https://boleia-cyan.vercel.app", True),
    ("kamba-legal", "https://kamba-legal-v2.web.app", False),
    ("tasks-app", "https://tasks-app-joaquim.netlify.app/", False),
    ("makini", "https://makini.vercel.app", False),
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
        page = browser.new_page(viewport={"width": 390, "height": 844})

        for slug, url, always in SHOTS:
            dest = OUT / f"{slug}.jpg"
            backup = OUT / f"{slug}.jpg.bak"
            if dest.exists() and not always:
                dest.replace(backup)

            print(f"Capturing {slug} @390 …", flush=True)
            try:
                page.goto(url, wait_until="networkidle", timeout=120_000)
                page.wait_for_timeout(2500)
                png = page.screenshot(full_page=False, type="png")
                size = optimize_jpeg(png, dest)
                print(f"  → {dest.name} ({size // 1024} KB)")
                if backup.exists() and not always:
                    backup.unlink()
            except Exception as exc:
                print(f"  FAILED {slug}: {exc}")
                if backup.exists():
                    backup.replace(dest)
                    print("  restored previous")

        browser.close()


if __name__ == "__main__":
    main()