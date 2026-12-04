#!/usr/bin/env python3
"""Record mobile/desktop interaction demos for PR."""
from pathlib import Path

from playwright.sync_api import sync_playwright

OUT = Path('/opt/cursor/artifacts')
URL = 'http://127.0.0.1:8080/'

SCENARIOS = [
    ('portfolio-mobile-motion-demo', 390, 844),
    ('portfolio-desktop-motion-demo', 1440, 900),
]


def run_scenario(browser, name: str, width: int, height: int) -> Path:
    context = browser.new_context(
        viewport={'width': width, 'height': height},
        record_video_dir=str(OUT),
        record_video_size={'width': width, 'height': height},
    )
    page = context.new_page()
    page.goto(URL, wait_until='networkidle', timeout=90_000)
    page.wait_for_timeout(1000)

    if width < 500:
        page.locator('.navbar .navbar-link', has_text='Projetos').click()
        page.wait_for_timeout(800)
        page.locator('[data-project-preview]').first.click()
        page.wait_for_timeout(1500)
        page.keyboard.press('Escape')
        page.wait_for_timeout(500)
        page.locator('[data-project-open]').first.click()
        page.wait_for_timeout(1500)
        page.keyboard.press('Escape')
        page.wait_for_timeout(500)
        page.locator('.navbar .navbar-link', has_text='Sobre').click()
        page.wait_for_timeout(600)
        page.get_by_role('button', name='Ver projetos de Desenvolvimento web').click()
        page.wait_for_timeout(1500)
    else:
        page.locator('.navbar .navbar-link', has_text='Projetos').click()
        page.wait_for_timeout(700)
        page.locator('.project-card').first.hover()
        page.wait_for_timeout(1000)
        page.locator('[data-project-open]').first.click()
        page.wait_for_timeout(1500)
        page.keyboard.press('Escape')
        page.wait_for_timeout(500)
        page.locator('.navbar .navbar-link', has_text='Resumo').click()
        page.wait_for_timeout(1000)
        page.locator('.navbar .navbar-link', has_text='Sobre').click()
        page.wait_for_timeout(600)
        page.get_by_role('button', name='Ver projetos de Web design').click()
        page.wait_for_timeout(1500)

    video_path = Path(page.video.path())
    context.close()

    target = OUT / f'{name}.webm'
    if video_path.exists():
        video_path.replace(target)
    return target


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for name, w, h in SCENARIOS:
            print('recording', name, flush=True)
            path = run_scenario(browser, name, w, h)
            print('saved', path, flush=True)
        browser.close()


if __name__ == '__main__':
    main()