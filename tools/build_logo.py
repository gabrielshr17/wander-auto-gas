import json
import math
import os
import sys

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FONT_PATH = os.path.join(os.path.dirname(__file__), "fonts", "Archivo-Italic.ttf")
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "assets", "logo")
OUT_DIR = os.path.normpath(OUT_DIR)

NAVY_LIGHT = "#1B5FC4"
NAVY_MID = "#0B2E6B"
NAVY_DEEP = "#01071F"
RED = "#B5000B"
RED_BRIGHT = "#D61E2A"
INK = "#0A0F1A"
WHITE = "#FFFFFF"
BLUE_SOFT = "#3E7BD6"
BLUE_PALE = "#9DB4DC"

BANDS = {
    "roofline": "M20 129 C200 60 380 32 512 30 C640 35 730 85 788 152 C720 120 600 88 512 84 C420 90 300 112 200 122 C120 130 60 138 20 129 Z",
    "body": "M421 190 C560 175 730 170 949 225 C800 218 600 212 480 210 C460 207 438 198 421 190 Z",
    "rear": "M620 250 C730 240 840 250 941 275 C830 268 710 262 620 250 Z",
    "streak": "M200 160 C285 148 385 150 437 168 C385 186 285 184 200 160 Z",
}

_font = TTFont(FONT_PATH)
_hb_face = hb.Face(open(FONT_PATH, "rb").read())
_hb_font = hb.Font(_hb_face)


def shape_glyph_paths(text, weight, width=100.0, size=100.0):
    instantiateVariableFont(_font, {"wght": float(weight), "wdth": float(width)})
    _hb_font.set_variations({"wght": float(weight), "wdth": float(width)})
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    hb.shape(_hb_font, buffer)
    glyph_set = _font.getGlyphSet()
    scale = size / _font["head"].unitsPerEm
    paths = []
    cursor = 0.0
    glyph_order = _font.getGlyphOrder()
    for info, pos in zip(buffer.glyph_infos, buffer.glyph_positions):
        pen = SVGPathPen(glyph_set)
        glyph_set[glyph_order[info.codepoint]].draw(pen)
        tx = (cursor + pos.x_offset) * scale
        ty = -pos.y_offset * scale
        paths.append(
            f'<path d="{pen.getCommands()}" transform="translate({tx:.2f} {ty:.2f}) scale({scale:.5f} {-scale:.5f})"/>'
        )
        cursor += pos.x_advance
    return "".join(paths), cursor * scale


def text_group(text, x, baseline, size, weight, fill, width=100.0):
    paths, advance = shape_glyph_paths(text, weight, width, size)
    return f'<g transform="translate({x} {baseline})" fill="{fill}">{paths}</g>', advance


def auto_gas_line(x, baseline, size, fill, slash_fill=RED):
    cap = size * 0.72
    slashes = "".join(
        f'<polygon points="{x + i * 26},{baseline} {x + i * 26 + 16},{baseline} {x + i * 26 + 30},{baseline - cap} {x + i * 26 + 14},{baseline - cap}" fill="{slash_fill}"/>'
        for i in range(3)
    )
    group, advance = text_group("AUTO GAS", x + 92, baseline, size, 800, fill)
    return slashes + group, x + 92 + advance


def mark(fills, transform=""):
    return (
        f'<g {f"transform=\"{transform}\"" if transform else ""}>'
        f'<path d="{BANDS["roofline"]}" fill="{fills["roofline"]}"/>'
        f'<path d="{BANDS["streak"]}" fill="{fills["streak"]}"/>'
        f'<path d="{BANDS["body"]}" fill="{fills["body"]}"/>'
        f'<path d="{BANDS["rear"]}" fill="{fills["rear"]}"/>'
        "</g>"
    )


def svg_doc(view_box, body, defs=""):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view_box}" width="{view_box.split()[2]}" height="{view_box.split()[3]}">'
        + (f"<defs>{defs}</defs>" if defs else "")
        + body
        + "</svg>"
    )


def gradient_defs():
    return (
        '<linearGradient id="navySwoosh" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0" stop-color="{NAVY_LIGHT}"/>'
        f'<stop offset="0.45" stop-color="{NAVY_MID}"/>'
        f'<stop offset="1" stop-color="{NAVY_DEEP}"/>'
        "</linearGradient>"
        '<linearGradient id="navyWord" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="#12408F"/>'
        f'<stop offset="1" stop-color="{NAVY_DEEP}"/>'
        "</linearGradient>"
    )


def primary_lockup():
    wander, _ = text_group("Wander", 30, 470, 172, 900, "url(#navyWord)")
    auto, auto_end = auto_gas_line(30, 560, 88, INK)
    suffix, _ = text_group(",S.R.L.", auto_end + 16, 560, 40, 600, INK)
    body = mark({"roofline": "url(#navySwoosh)", "streak": RED, "body": "url(#navySwoosh)", "rear": "url(#navySwoosh)"}, "translate(0 20)") + wander + auto + suffix
    return svg_doc("0 0 1000 600", body, gradient_defs())


def horizontal_lockup():
    wander, _ = text_group("Wander", 580, 180, 152, 900, NAVY_MID)
    auto, _ = auto_gas_line(580, 290, 80, INK)
    body = mark({"roofline": "url(#navySwoosh)", "streak": RED, "body": "url(#navySwoosh)", "rear": "url(#navySwoosh)"}, "translate(10 60) scale(0.55)") + wander + auto
    return svg_doc("0 0 1240 340", body, gradient_defs())


def icon():
    return svg_doc("0 0 1000 310", mark({"roofline": "url(#navySwoosh)", "streak": RED, "body": "url(#navySwoosh)", "rear": "url(#navySwoosh)"}, "translate(0 15)"), gradient_defs())


def icon_square():
    return svg_doc("0 0 1000 1000", mark({"roofline": "url(#navySwoosh)", "streak": RED, "body": "url(#navySwoosh)", "rear": "url(#navySwoosh)"}, "translate(0 345)"), gradient_defs())


def flat_lockup():
    wander, _ = text_group("Wander", 30, 470, 172, 900, NAVY_MID)
    auto, auto_end = auto_gas_line(30, 560, 88, INK)
    suffix, _ = text_group(",S.R.L.", auto_end + 16, 560, 40, 600, INK)
    body = mark({"roofline": NAVY_MID, "streak": RED, "body": NAVY_MID, "rear": NAVY_MID}, "translate(0 20)") + wander + auto + suffix
    return svg_doc("0 0 1000 600", body)


def mono_lockup():
    wander, _ = text_group("Wander", 30, 470, 172, 900, "currentColor")
    auto, auto_end = auto_gas_line(30, 560, 88, "currentColor", slash_fill="currentColor")
    suffix, _ = text_group(",S.R.L.", auto_end + 16, 560, 40, 600, "currentColor")
    body = mark({"roofline": "currentColor", "streak": "currentColor", "body": "currentColor", "rear": "currentColor"}, "translate(0 20)") + wander + auto + suffix
    return svg_doc("0 0 1000 600", body)


def white_lockup():
    wander, _ = text_group("Wander", 30, 470, 172, 900, WHITE)
    auto, auto_end = auto_gas_line(30, 560, 88, WHITE, slash_fill=RED_BRIGHT)
    suffix, _ = text_group(",S.R.L.", auto_end + 16, 560, 40, 600, WHITE)
    body = mark({"roofline": "url(#navySwooshLight)", "streak": RED_BRIGHT, "body": "url(#navySwooshLight)", "rear": "url(#navySwooshLight)"}, "translate(0 20)") + wander + auto + suffix
    defs = (
        '<linearGradient id="navySwooshLight" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0" stop-color="{BLUE_SOFT}"/>'
        f'<stop offset="1" stop-color="{BLUE_PALE}"/>'
        "</linearGradient>"
    )
    return svg_doc("0 0 1000 600", body, defs)


def horizontal_white_lockup():
    wander, _ = text_group("Wander", 580, 180, 152, 900, WHITE)
    auto, _ = auto_gas_line(580, 290, 80, WHITE, slash_fill=RED_BRIGHT)
    body = mark({"roofline": "url(#navySwooshLight)", "streak": RED_BRIGHT, "body": "url(#navySwooshLight)", "rear": "url(#navySwooshLight)"}, "translate(10 60) scale(0.55)") + wander + auto
    defs = (
        '<linearGradient id="navySwooshLight" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0" stop-color="{BLUE_SOFT}"/>'
        f'<stop offset="1" stop-color="{BLUE_PALE}"/>'
        "</linearGradient>"
    )
    return svg_doc("0 0 1240 340", body, defs)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    outputs = {
        "logo.svg": primary_lockup(),
        "logo-horizontal.svg": horizontal_lockup(),
        "logo-horizontal-white.svg": horizontal_white_lockup(),
        "logo-icon.svg": icon(),
        "logo-icon-square.svg": icon_square(),
        "logo-flat.svg": flat_lockup(),
        "logo-mono.svg": mono_lockup(),
        "logo-white.svg": white_lockup(),
    }
    for name, content in outputs.items():
        path = os.path.join(OUT_DIR, name)
        with open(path, "w", encoding="utf-8") as handle:
            handle.write(content)
        print(f"wrote {path} ({len(content)} bytes)")


if __name__ == "__main__":
    main()
