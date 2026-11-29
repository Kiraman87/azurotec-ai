#!/usr/bin/env python3
"""Generate Azurotec app icons locally from the official SVG (CairoSVG + Pillow)."""
from pathlib import Path
from io import BytesIO
import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ICONS = ROOT / 'showcase/tauri/src-tauri/icons'
SVG = ROOT / 'showcase/brand/logo-azurotec.svg'
master = Image.open(BytesIO(cairosvg.svg2png(url=str(SVG), output_width=1024, output_height=1024))).convert('RGBA')
for name, size in {
    '32x32': 32, '64x64': 64, '128x128': 128, '128x128@2x': 256,
    'icon': 1024, 'StoreLogo': 50,
    **{f'Square{n}x{n}Logo': n for n in [30, 44, 71, 89, 107, 142, 150, 284, 310]},
}.items():
    master.resize((size, size), Image.Resampling.LANCZOS).save(ICONS / f'{name}.png')
master.save(ICONS / 'icon.icns', format='ICNS')
master.save(ICONS / 'icon.ico', format='ICO', sizes=[(n, n) for n in [16, 24, 32, 48, 64, 128, 256]])
# macOS template: navy becomes opaque, white A becomes a transparent cutout.
# Raw RGBA avoids adding an image decoding dependency to the native shell.
tray = master.resize((36, 36), Image.Resampling.LANCZOS)
rgba = bytes(v for r, g, b, a in (tray.get_flattened_data() if hasattr(tray, "get_flattened_data") else tray.getdata()) for v in (0, 0, 0, min(255, round(a * (255 - r) / 240))))
(ICONS / 'tray.rgba').write_bytes(rgba)
print('Generated PNG, ICO, ICNS and macOS tray assets from the official SVG.')
