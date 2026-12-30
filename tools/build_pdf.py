import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "dist" / "wander-auto-gas-standalone.html"
OUTPUT = ROOT / "dist" / "wander-auto-gas.pdf"

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    page.goto(SOURCE.as_uri())
    page.wait_for_load_state("networkidle")
    page.evaluate("document.fonts.ready")
    page.pdf(
        path=str(OUTPUT),
        format="Letter",
        print_background=True,
        display_header_footer=False,
        margin={"top": "10mm", "right": "10mm", "bottom": "10mm", "left": "10mm"},
    )
    browser.close()

print(f"wrote {OUTPUT} ({OUTPUT.stat().st_size} bytes)")
