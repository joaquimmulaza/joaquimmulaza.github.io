#!/usr/bin/env python3
"""Branded SVG placeholders for projects without a public live site."""
from __future__ import annotations

import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "images" / "projects"

PROJECTS = [
    ("boleia", "Boleia", "React · Supabase · PWA"),
    ("sinfonia", "Sinfonia", "React · FastAPI · Gemini"),
    ("yaala", "Yaala", "React Native"),
    ("palancas", "Palancas", "Python · MTAH2027"),
    ("sertranave", "Sertranave", "React · Vite · TS"),
    ("cotarco", "Cotarco", "React · Laravel · PHP"),
    ("simulador", "Simulador", "React · TypeScript"),
    ("auto-excel", "auto-excel", "Python · Pandas"),
    ("fardo-fashion", "Fardo Fashion", "React · Node.js"),
    ("intranet-soclima", "Intranet Soclima", "Laravel · PHP"),
]


def initials(title: str) -> str:
    parts = re.findall(r"[A-Za-zÀ-ÿ0-9]+", title)
    if not parts:
        return "JM"
    if len(parts) == 1:
        return parts[0][:2].upper()
    return (parts[0][0] + parts[1][0]).upper()


def svg(slug: str, title: str, tags: str) -> str:
    ini = html.escape(initials(title))
    t = html.escape(title)
    tg = html.escape(tags)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900" role="img" aria-label="{t}">
  <defs>
    <linearGradient id="bg-{slug}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1a1d29"/>
      <stop offset="55%" stop-color="#12141c"/>
      <stop offset="100%" stop-color="#0c0e14"/>
    </linearGradient>
    <linearGradient id="accent-{slug}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f5c451"/>
      <stop offset="100%" stop-color="#e89b2d"/>
    </linearGradient>
    <radialGradient id="glow-{slug}" cx="50%" cy="35%" r="55%">
      <stop offset="0%" stop-color="#f5c451" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#f5c451" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1440" height="900" fill="url(#bg-{slug})"/>
  <rect width="1440" height="900" fill="url(#glow-{slug})"/>
  <circle cx="1240" cy="140" r="180" fill="#f5c451" opacity="0.06"/>
  <circle cx="180" cy="760" r="220" fill="#6b8cff" opacity="0.05"/>
  <text x="720" y="400" text-anchor="middle" font-family="system-ui, sans-serif" font-size="120" font-weight="700" fill="url(#accent-{slug})" opacity="0.95">{ini}</text>
  <text x="720" y="470" text-anchor="middle" font-family="system-ui, sans-serif" font-size="42" font-weight="600" fill="#f3f4f6">{t}</text>
  <rect x="520" y="510" width="400" height="44" rx="22" fill="#ffffff" fill-opacity="0.06" stroke="#ffffff" stroke-opacity="0.08"/>
  <text x="720" y="540" text-anchor="middle" font-family="system-ui, sans-serif" font-size="18" font-weight="500" fill="#d8dde8" letter-spacing="0.04em">{tg}</text>
</svg>'''


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, title, tags in PROJECTS:
        path = OUT / f"{slug}.svg"
        path.write_text(svg(slug, title, tags), encoding="utf-8")
        print("wrote", path.name)


if __name__ == "__main__":
    main()