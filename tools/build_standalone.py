import base64
import os
import re
import urllib.request

ROOT = os.path.normpath(os.path.join(os.path.dirname(__file__), ".."))
SITE = os.path.join(ROOT, "site")
OUT_DIR = os.path.join(ROOT, "dist")
OUT_PATH = os.path.join(OUT_DIR, "wander-auto-gas-standalone.html")

FONTS_URL = (
    "https://fonts.googleapis.com/css2?"
    "family=Archivo:ital,wght@1,700;1,800;1,900"
    "&family=Inter:wght@400;500;600;700"
    "&family=JetBrains+Mono:wght@500;600&display=swap"
)
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/126.0 Safari/537.36"
)


def read_text(path):
    with open(path, encoding="utf-8") as handle:
        return handle.read()


def read_bytes(path):
    with open(path, "rb") as handle:
        return handle.read()


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request) as response:
        return response.read()


def embedded_font_css():
    css = fetch(FONTS_URL).decode("utf-8")
    blocks = re.findall(r"/\* ([a-z-]+) \*/\s*(@font-face \{.*?\})", css, re.S)
    output = []
    for subset, block in blocks:
        if subset != "latin":
            continue
        url = re.search(r"url\((https://[^)]+\.woff2)\)", block).group(1)
        data = base64.b64encode(fetch(url)).decode("ascii")
        output.append(block.replace(url, f"data:font/woff2;base64,{data}"))
    if not output:
        raise RuntimeError("No latin font blocks found in Google Fonts response")
    return "\n".join(output)


def data_uri(path, mime):
    return f"data:{mime};base64," + base64.b64encode(read_bytes(path)).decode("ascii")


def inline_logo(path, class_attr, aria_attrs, rename_id=None):
    raw = read_text(path)
    opening = re.search(r'<svg ([^>]*)>', raw).group(1)
    opening = re.sub(r'\s*(width|height)="[^"]*"', "", opening)
    body = raw[raw.index(">", raw.index("<svg")) + 1:raw.rindex("</svg>")]
    if rename_id:
        old, new = rename_id
        body = body.replace(old, new)
        opening = opening.replace(old, new)
    return f'<svg class="{class_attr}" {opening} {aria_attrs}>{body}</svg>'


def main():
    html = read_text(os.path.join(SITE, "index.html"))
    tokens = read_text(os.path.join(ROOT, "tokens", "tokens.css"))
    styles = read_text(os.path.join(SITE, "styles.css"))
    script = read_text(os.path.join(SITE, "script.js"))

    font_css = embedded_font_css()

    html = re.sub(
        r'\s*<link rel="preconnect"[^>]*>\s*\n\s*<link rel="preconnect"[^>]*>\s*\n\s*<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>',
        f'\n  <style>\n{font_css}\n  </style>',
        html,
        count=1,
    )
    html = html.replace(
        '  <link rel="stylesheet" href="../tokens/tokens.css">\n  <link rel="stylesheet" href="styles.css">',
        f"  <style>\n{tokens}\n{styles}\n  </style>",
    )

    favicon_dir = os.path.join(ROOT, "assets", "logo", "favicon")
    favicons = (
        '  <link rel="icon" type="image/png" sizes="16x16" href="'
        + data_uri(os.path.join(favicon_dir, "favicon-16x16.png"), "image/png")
        + '">\n'
        + '  <link rel="icon" type="image/png" sizes="32x32" href="'
        + data_uri(os.path.join(favicon_dir, "favicon-32x32.png"), "image/png")
        + '">\n'
        + '  <link rel="icon" type="image/png" sizes="48x48" href="'
        + data_uri(os.path.join(favicon_dir, "favicon-48x48.png"), "image/png")
        + '">\n'
        + '  <link rel="shortcut icon" href="'
        + data_uri(os.path.join(favicon_dir, "favicon.ico"), "image/x-icon")
        + '">\n'
        + '  <link rel="apple-touch-icon" sizes="180x180" href="'
        + data_uri(os.path.join(favicon_dir, "apple-touch-icon.png"), "image/png")
        + '">'
    )
    html = re.sub(
        r'  <link rel="icon" type="image/png" sizes="16x16"[^>]*>\n'
        r'  <link rel="icon" type="image/png" sizes="32x32"[^>]*>\n'
        r'  <link rel="icon" type="image/png" sizes="48x48"[^>]*>\n'
        r'  <link rel="shortcut icon"[^>]*>\n'
        r'  <link rel="apple-touch-icon"[^>]*>\n'
        r'  <link rel="manifest"[^>]*>',
        favicons,
        html,
        count=1,
    )

    logo_dir = os.path.join(ROOT, "assets", "logo")
    light_logo = inline_logo(
        os.path.join(logo_dir, "logo-horizontal.svg"),
        "brand-logo brand-logo-light",
        'aria-hidden="true"',
    )
    dark_logo = inline_logo(
        os.path.join(logo_dir, "logo-horizontal-white.svg"),
        "brand-logo brand-logo-dark",
        'aria-hidden="true"',
    )
    footer_logo = inline_logo(
        os.path.join(logo_dir, "logo-horizontal-white.svg"),
        "brand-logo-footer",
        'role="img" aria-label="Wander Auto Gas"',
        rename_id=("navySwooshLight", "navySwooshLightFooter"),
    )
    html = html.replace(
        '<img class="brand-logo brand-logo-light" src="../assets/logo/logo-horizontal.svg" alt="Wander Auto Gas" width="1240" height="340">',
        light_logo,
    )
    html = html.replace(
        '<img class="brand-logo brand-logo-dark" src="../assets/logo/logo-horizontal-white.svg" alt="" width="1240" height="340">',
        dark_logo,
    )
    html = html.replace(
        '<img class="brand-logo-footer" src="../assets/logo/logo-horizontal-white.svg" alt="Wander Auto Gas" width="1240" height="340">',
        footer_logo,
    )

    html = html.replace(
        '  <script src="script.js" defer></script>',
        f"  <script>\n{script}\n  </script>",
    )

    os.makedirs(OUT_DIR, exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as handle:
        handle.write(html)
    print(f"wrote {OUT_PATH} ({len(html.encode('utf-8'))} bytes)")


if __name__ == "__main__":
    main()
