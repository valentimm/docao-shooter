#!/usr/bin/env python3
"""Gera os ícones do site a partir da skin Clássico em screenshots/skins-grid.png."""
from __future__ import annotations

import io
import struct
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "screenshots" / "skins-grid.png"

# Recorte da cabeça do Docão Clássico (vista de frente) no grid de skins.
# Orelhas inteiras, sem a camiseta vermelha.
CROP_BOX = (62, 118, 278, 304)
CROP_SIZE = (216, 186)
CREAM = (255, 233, 196)  # #ffe9c4, fundo da vitrine de skins
SMALL_PAD = 0.055
LARGE_PAD = 0.08


def make_square(src: Image.Image, size: int, pad_ratio: float) -> Image.Image:
    w, h = src.size
    side = int(max(w, h) * (1 + pad_ratio * 2))
    canvas = Image.new("RGB", (side, side), CREAM)
    canvas.paste(src, ((side - w) // 2, (side - h) // 2))
    out = canvas.resize((size, size), Image.Resampling.LANCZOS)
    if size <= 16:
        out = ImageEnhance.Contrast(out).enhance(1.08)
        out = ImageEnhance.Color(out).enhance(1.05)
        out = out.filter(ImageFilter.UnsharpMask(radius=0.6, percent=160, threshold=0))
    elif size <= 32:
        out = ImageEnhance.Contrast(out).enhance(1.06)
        out = ImageEnhance.Color(out).enhance(1.04)
        out = out.filter(ImageFilter.UnsharpMask(radius=0.7, percent=130, threshold=1))
    elif size <= 48:
        out = out.filter(ImageFilter.UnsharpMask(radius=0.8, percent=80, threshold=1))
    elif size >= 256:
        out = out.filter(ImageFilter.UnsharpMask(radius=1.0, percent=40, threshold=2))
    return out


def write_ico(path: Path, images: list[Image.Image]) -> None:
    """ICO com PNG em cada tamanho (16, 32 e 48), já reamostrados."""
    payloads = []
    for im in images:
        buf = io.BytesIO()
        im.save(buf, format="PNG", optimize=True)
        payloads.append((im.size[0], im.size[1], buf.getvalue()))
    header = struct.pack("<HHH", 0, 1, len(payloads))
    offset = 6 + 16 * len(payloads)
    chunks = [header]
    for w, h, data in payloads:
        chunks.append(struct.pack(
            "<BBBBHHII",
            w if w < 256 else 0,
            h if h < 256 else 0,
            0, 0, 1, 32, len(data), offset,
        ))
        offset += len(data)
    chunks.extend(data for _, _, data in payloads)
    path.write_bytes(b"".join(chunks))


def main() -> None:
    src = Image.open(SOURCE).convert("RGB").crop(CROP_BOX)
    if src.size != CROP_SIZE:
        raise SystemExit(f"recorte inesperado {src.size}, esperado {CROP_SIZE}")

    sizes = {
        16: SMALL_PAD,
        32: SMALL_PAD,
        48: SMALL_PAD,
        180: LARGE_PAD,
        192: LARGE_PAD,
        512: LARGE_PAD,
    }
    icons = {size: make_square(src, size, pad) for size, pad in sizes.items()}

    icons[32].save(ROOT / "favicon-32.png", format="PNG", optimize=True)
    icons[180].save(ROOT / "apple-touch-icon.png", format="PNG", optimize=True)
    icons[192].save(ROOT / "icon-192.png", format="PNG", optimize=True)
    icons[512].save(ROOT / "icon-512.png", format="PNG", optimize=True)
    write_ico(ROOT / "favicon.ico", [icons[16], icons[32], icons[48]])
    print("favicon gerado em", ROOT)


if __name__ == "__main__":
    main()
