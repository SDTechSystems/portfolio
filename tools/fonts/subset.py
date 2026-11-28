"""Builds the web fonts in src/assets/ from the full DejaVu files in tools/fonts/source/.

The full fonts weigh ~930 KB together and were the main cause of the slow mobile LCP.
Each font is split in two WOFF2 files:
  <name>.woff2          Latin text (Spanish, English, punctuation, €). Every page needs it.
  <name>-symbols.woff2  Arrows, checks, stars and other symbols. The browser only downloads it
                        when a page shows one of those characters (unicode-range in the CSS).
The ranges below must match the unicode-range values in src/styles.css and
src/styles/software-demos.css.

Usage (needs Python with fonttools and brotli: pip install fonttools brotli):
  python tools/fonts/subset.py
"""
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'tools' / 'fonts' / 'source'
OUT = ROOT / 'src' / 'assets'

CORE = 'U+0020-007E,U+00A0-017F,U+0192,U+0218-021B,U+02C6-02DD,U+2000-206F,U+20AC,U+2122,U+2212'
SYMBOLS = ('U+2116,U+2160-216F,U+2190-21FF,U+221E,U+2248,U+2260,U+2264-2265,U+2300-23FF,'
           'U+25A0-25FF,U+2600-26FF,U+2700-27BF,U+FF0B')


def unicodes(ranges: str) -> list[int]:
    return subset.parse_unicodes(ranges)


def build(name: str, suffix: str, ranges: str) -> None:
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = ['*']
    font = subset.load_font(str(SOURCE / f'{name}.woff'), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=unicodes(ranges))
    subsetter.subset(font)
    target = OUT / f'{name}{suffix}.woff2'
    subset.save_font(font, str(target), options)
    print(f'{target.relative_to(ROOT)}: {target.stat().st_size // 1024} KB')


for name in ('sd-sans', 'sd-sans-bold', 'sd-mono'):
    build(name, '', CORE)
    build(name, '-symbols', SYMBOLS)
