"""Makes src/assets/fonts/euro.woff2: Open Sans with only the euro sign, small and raised (Martijn, 2026-12-30).

pip install fonttools brotli; npm pack @fontsource-variable/open-sans && tar xzf *.tgz
python scripts/fonts/euro.py package/files/open-sans-latin-wght-normal.woff2 src/assets/fonts/euro.woff2
"""
import sys

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.ttLib.scaleUpem import scale_upem

SCALE, RAISE, GAP = 0.78, 0.24, 0.05  # size, height above the baseline and space after it, in em

font = TTFont(sys.argv[1])
options = Options(layout_features=[], hinting=False, notdef_outline=False)
subsetter = Subsetter(options)
subsetter.populate(unicodes=[0x20AC])
subsetter.subset(font)

em = font["head"].unitsPerEm
scale_upem(font, round(em * SCALE))
font["head"].unitsPerEm = em

name = font.getBestCmap()[0x20AC]
glyph = font["glyf"][name]
glyph.coordinates.translate((0, round(em * RAISE)))
glyph.recalcBounds(font["glyf"])
width, left = font["hmtx"][name]
font["hmtx"][name] = (width + round(em * GAP), left)

for record in font["name"].names:
    if record.nameID in (1, 3, 4, 6, 16):
        record.string = "PhoneRepairsEuro"
font.flavor = "woff2"
font.save(sys.argv[2])
