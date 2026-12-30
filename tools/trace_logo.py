import sys
from pathlib import Path

import numpy as np
import potrace
from PIL import Image

LOGO_DIR = Path(__file__).resolve().parent.parent / "assets" / "logo"
SCALE = 6
INK_LIMIT = 190
RED = "#B5000B"
RED_ON_DARK = "#D61E2A"
BLACK = "#0C0C0C"
NAVY = "#0B2E6B"
WHITE = "#FFFFFF"
LIGHT_BLUE = "#9DB4DC"
TITLE = "Wander Auto Gas"


def connected_components(ink):
    height, width = ink.shape
    seen = np.zeros_like(ink)
    for start in zip(*np.nonzero(ink)):
        if seen[start]:
            continue
        seen[start] = True
        stack = [start]
        points = []
        while stack:
            y, x = stack.pop()
            points.append((y, x))
            for ny in range(max(y - 1, 0), min(y + 2, height)):
                for nx in range(max(x - 1, 0), min(x + 2, width)):
                    if ink[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        stack.append((ny, nx))
        if len(points) > 15:
            yield np.array(points)


def classify(x0, y0, x1, color):
    red, green, blue = color
    if red > green + 60 and red > blue + 60:
        fill = "red"
    elif blue - red < 12:
        fill = "black"
    else:
        fill = "navy"
    if y0 >= 405 and x0 >= 530:
        return "legal", fill
    if y0 >= 383:
        return "autogas", fill
    if y0 >= 295 and x1 <= 447:
        return "wander", fill
    return "car", fill


def path_data(mask, offset_x, offset_y):
    traced = potrace.Bitmap(~mask).trace(turdsize=20, alphamax=1.0, opttolerance=0.2)

    def point(p):
        return f"{p.x / SCALE + offset_x:.2f} {p.y / SCALE + offset_y:.2f}"

    parts = []
    for curve in traced:
        parts.append(f"M{point(curve.start_point)}")
        for segment in curve.segments:
            if segment.is_corner:
                parts.append(f"L{point(segment.c)}L{point(segment.end_point)}")
            else:
                parts.append(
                    f"C{point(segment.c1)} {point(segment.c2)} {point(segment.end_point)}"
                )
        parts.append("Z")
    return "".join(parts)


def gradient_stops(pixels, points):
    luminance = pixels @ np.array([0.2126, 0.7152, 0.0722])
    design = np.column_stack([points[:, 1], points[:, 0], np.ones(len(points))])
    a, b, _ = np.linalg.lstsq(design, luminance, rcond=None)[0]
    norm = np.hypot(a, b)
    direction = np.array([a, b]) / norm if norm > 1e-9 else np.array([0.0, -1.0])
    projection = points[:, 1] * direction[0] + points[:, 0] * direction[1]
    low, high = projection.min(), projection.max()
    edges = np.linspace(low, high, 9)
    stops = []
    for index in range(8):
        inside = (projection >= edges[index]) & (projection <= edges[index + 1])
        if inside.sum() < 5:
            continue
        r, g, bl = np.median(pixels[inside], axis=0).astype(int)
        stops.append(((index + 0.5) / 8, f"#{r:02X}{g:02X}{bl:02X}"))
    center = np.array([points[:, 1].mean(), points[:, 0].mean()])
    middle = center @ direction
    start = center + direction * (low - middle)
    end = center + direction * (high - middle)
    return start, end, stops


def load_shapes(source):
    image = Image.open(source).convert("RGB")
    rgb = np.array(image).astype(int)
    darkness = Image.fromarray((255 - rgb.min(axis=2)).astype(np.uint8))
    shapes = []
    for points in connected_components(rgb.min(axis=2) < INK_LIMIT):
        ys, xs = points[:, 0], points[:, 1]
        x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        pixels = rgb[ys, xs]
        weight = 255 - pixels.min(axis=1)
        core = weight >= np.percentile(weight, 30)
        group, fill = classify(x0, y0, x1, np.median(pixels[core], axis=0))
        pad = 3
        left, top = max(x0 - pad, 0), max(y0 - pad, 0)
        box = (left, top, x1 + pad + 1, y1 + pad + 1)
        crop = darkness.crop(box)
        crop = crop.resize((crop.width * SCALE, crop.height * SCALE), Image.BICUBIC)
        own = np.zeros(rgb.shape[:2], dtype=np.uint8)
        own[ys, xs] = 255
        for _ in range(2):
            grown = own.copy()
            grown[1:] |= own[:-1]
            grown[:-1] |= own[1:]
            grown[:, 1:] |= own[:, :-1]
            grown[:, :-1] |= own[:, 1:]
            own = grown
        owner = Image.fromarray(own).crop(box).resize(crop.size, Image.NEAREST)
        threshold = max(np.median(weight[core]) * 0.55, 60)
        mask = (np.array(crop) >= threshold) & (np.array(owner) > 0)
        shape = {
            "group": group,
            "fill": fill,
            "d": path_data(mask, left, top),
            "bbox": (x0, y0, x1 + 1, y1 + 1),
        }
        if fill == "navy":
            shape["gradient"] = gradient_stops(pixels[core], points[core])
        shapes.append(shape)
    return shapes


def bounds(shapes, pad):
    boxes = np.array([shape["bbox"] for shape in shapes])
    x0, y0 = boxes[:, 0].min() - pad, boxes[:, 1].min() - pad
    x1, y1 = boxes[:, 2].max() + pad, boxes[:, 3].max() + pad
    return x0, y0, x1 - x0, y1 - y0


def render(shapes, variant, view_box):
    definitions = []
    paths = []
    for index, shape in enumerate(shapes):
        fill = shape["fill"]
        if variant == "mono":
            paint = "currentColor"
        elif variant == "white":
            if fill == "red":
                paint = RED_ON_DARK
            elif fill == "navy" and shape["group"] == "car":
                paint = LIGHT_BLUE
            else:
                paint = WHITE
        elif fill == "red":
            paint = RED
        elif fill == "black":
            paint = BLACK
        elif variant == "flat":
            paint = NAVY
        else:
            start, end, stops = shape["gradient"]
            name = f"navy{index}"
            items = "".join(
                f'<stop offset="{offset:.3f}" stop-color="{color}"/>'
                for offset, color in stops
            )
            definitions.append(
                f'<linearGradient id="{name}" gradientUnits="userSpaceOnUse" '
                f'x1="{start[0]:.1f}" y1="{start[1]:.1f}" x2="{end[0]:.1f}" y2="{end[1]:.1f}">'
                f"{items}</linearGradient>"
            )
            paint = f"url(#{name})"
        paths.append(f'<path fill="{paint}" fill-rule="evenodd" d="{shape["d"]}"/>')
    x, y, width, height = view_box
    defs = f"<defs>{''.join(definitions)}</defs>" if definitions else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {width} {height}" '
        f'width="{width}" height="{height}" role="img" aria-label="{TITLE}">'
        f"{defs}{''.join(paths)}</svg>\n"
    )


def main():
    shapes = load_shapes(sys.argv[1])
    lockup = [shape for shape in shapes if shape["group"] != "legal"]
    car = [shape for shape in shapes if shape["group"] == "car"]
    car_box = bounds(car, 6)
    side = car_box[2]
    square = (car_box[0], car_box[1] - (side - car_box[3]) // 2, side, side)
    outputs = {
        "logo.svg": render(shapes, "color", bounds(shapes, 10)),
        "logo-flat.svg": render(shapes, "flat", bounds(shapes, 10)),
        "logo-mono.svg": render(shapes, "mono", bounds(shapes, 10)),
        "logo-white.svg": render(shapes, "white", bounds(shapes, 10)),
        "logo-horizontal.svg": render(lockup, "color", bounds(lockup, 4)),
        "logo-horizontal-white.svg": render(lockup, "white", bounds(lockup, 4)),
        "logo-icon.svg": render(car, "color", car_box),
        "logo-icon-square.svg": render(car, "color", square),
    }
    for name, content in outputs.items():
        (LOGO_DIR / name).write_text(content, encoding="utf-8")
    for name in ("logo-horizontal.svg", "logo.svg", "logo-icon.svg"):
        print(name, outputs[name].split('viewBox="')[1].split('"')[0])
    for group in ("car", "wander", "autogas", "legal"):
        print(group, sum(shape["group"] == group for shape in shapes))


if __name__ == "__main__":
    main()
