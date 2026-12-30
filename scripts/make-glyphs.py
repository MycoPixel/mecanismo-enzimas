"""Genera src/engine/glyphs.ts con los contornos de las letras de los dibujos.

Así los SVG no dependen de las fuentes ni del motor de texto de quien los abra.
Uso: python3 scripts/make-glyphs.py /ruta/a/LiberationSans-Bold.ttf
(requiere fontTools)
"""
import json
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

CHARS = (
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    "₀₁₂₃₄₅₆₇₈₉ δΔ‡+−-()·²"
)

font = TTFont(sys.argv[1])
cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
table = {}
for char in CHARS:
    name = cmap[ord(char)]
    pen = SVGPathPen(glyphs)
    glyphs[name].draw(pen)
    table[char] = [font["hmtx"][name][0], pen.getCommands()]

# Liberation no trae el menos en superíndice: se arma achicando y subiendo el menos.
pen = SVGPathPen(glyphs)
glyphs[cmap[ord("−")]].draw(TransformPen(pen, (0.62, 0, 0, 0.62, 0, 420)))
table["⁻"] = [round(font["hmtx"][cmap[ord("−")]][0] * 0.62), pen.getCommands()]

lines = [
    "// Generado por scripts/make-glyphs.py; no editar a mano.",
    "// Contornos de Liberation Sans Bold, métricamente igual a Arial (SIL Open Font License 1.1).",
    f"export const UNITS_PER_EM = {font['head'].unitsPerEm};",
    f"export const CAP_HEIGHT = {font['OS/2'].sCapHeight};",
    "/** carácter: [avance, contorno] en unidades de la fuente, con la y hacia arriba */",
    "export const GLYPHS: Record<string, [number, string]> = {",
    *[f"  {json.dumps(c, ensure_ascii=False)}: {json.dumps(v)}," for c, v in table.items()],
    "};",
]
with open("src/engine/glyphs.ts", "w", encoding="utf-8") as out:
    out.write("\n".join(lines) + "\n")
