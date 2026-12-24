"""Rebuild the brand guide's WOFF2 files from the unmodified, licensed originals.

uv run --no-project --with fonttools==4.69.1 --with brotli python packages/brand-kit/scripts/subset-fonts.py
"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

assets = Path(__file__).resolve().parents[1] / "assets"
# Keep common punctuation with the letters so kerning survives across words.
core = set(range(32, 127)) | set(map(ord, " ·×–—‘’“”…›⅕↑→↓−≈○●"))
# Western European input, credits, combining accents and the guide's symbols.
coverage = core | set(range(160, 384)) | set(range(768, 880)) | set(map(ord, "ặịọ€•"))
for name in ["geist", "geist-mono", "newsreader"]:
    for part, chars in [("core", core), ("extended", coverage - core)]:
        # Preserve the original bounds and glyph names for CoreText rasterisation.
        font = TTFont(assets / f"{name}-variable.woff2", recalcTimestamp=False, recalcBBoxes=False)
        options = subset.Options()
        options.glyph_names = True
        options.layout_features = ["ccmp", "locl", "liga", "kern", "mark", "mkmk", "rvrn"]
        if name == "geist":
            options.layout_features += ["pnum", "tnum"]
        cut = subset.Subsetter(options=options)
        cut.populate(unicodes=chars)
        cut.subset(font)
        # Optical sizing follows the rendered size, including scaled SVG text.
        # Changing the upper master changes interpolation at intermediate weights.
        # CSS limits the exposed range. Only remove the unused lighter masters.
        if name != "newsreader":
            instantiateVariableFont(font, {"wght": (400, 900)}, inplace=True)
        output = assets / f"{name}-{part}.woff2"
        font.save(output)
        print(output.name, output.stat().st_size, len(font.getBestCmap()))
