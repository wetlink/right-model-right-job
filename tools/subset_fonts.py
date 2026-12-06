#!/usr/bin/env python3
"""把思源黑体（Noto Sans SC，SIL OFL 1.1）按演示页实际用到的字做子集，
出三个字重（400 / 700 / 900），转成 base64 内嵌的 @font-face，写到 src/fonts.generated.css。
构建时由 build.mjs 自动调用；也可以单独跑：python3 tools/subset_fonts.py

字体源文件与许可证在 fonts-src/。用到的字 = src/ 下所有 .js 与 template.html 里出现的全部字符。
做法照搬自 青铜树教具/tools/subset_fonts.py。
"""
import base64
import glob
import io
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
FONTS = os.path.join(ROOT, "fonts-src")
OUT = os.path.join(SRC, "fonts.generated.css")

ALWAYS = (
    "".join(chr(c) for c in range(0x20, 0x7F))
    + "“”‘’，。、；：！？·—…（）《》→←×／％"
)
WEIGHTS = (400, 700, 900)


def collect_text():
    files = [os.path.join(SRC, "template.html")]
    files += glob.glob(os.path.join(SRC, "**", "*.js"), recursive=True)
    chars = set(ALWAYS)
    for f in files:
        with open(f, encoding="utf-8") as fh:
            for ch in fh.read():
                if ord(ch) >= 0x80 and not ch.isspace():
                    chars.add(ch)
    return "".join(sorted(chars))


def make_subset(font, text):
    opts = subset.Options()
    opts.layout_features = ["kern", "liga", "calt", "vert", "vrt2", "palt", "tnum"]
    opts.name_IDs = [1, 2, 3, 4, 6]
    opts.notdef_outline = True
    opts.hinting = False
    opts.desubroutinize = True
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    return font


def to_woff2_b64(font):
    font.flavor = "woff2"
    buf = io.BytesIO()
    font.save(buf)
    return base64.b64encode(buf.getvalue()).decode("ascii"), len(buf.getvalue())


def main():
    text = collect_text()
    src = os.path.join(FONTS, "NotoSansSC-VF.ttf")
    probe = TTFont(src)
    cmap = probe.getBestCmap()
    miss = [ch for ch in text if ord(ch) not in cmap and ord(ch) > 0x20]
    css = ["/* 由 tools/subset_fonts.py 生成，勿手改。字体：Noto Sans SC（SIL OFL 1.1），许可证见 fonts-src/ */"]
    base = make_subset(TTFont(src), text)
    buf = io.BytesIO()
    base.save(buf)
    report = []
    for w in WEIGHTS:
        buf.seek(0)
        f = instancer.instantiateVariableFont(TTFont(buf), {"wght": w})
        b64, size = to_woff2_b64(f)
        css.append(
            '@font-face{font-family:"RM Sans";font-style:normal;'
            f'font-weight:{w};font-display:block;'
            f'src:url(data:font/woff2;base64,{b64}) format("woff2");}}'
        )
        report.append(f"wght {w}: {size/1024:.0f} KB")
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write("\n".join(css) + "\n")
    print(f"fonts: {len(text)} 字 → {os.path.relpath(OUT, ROOT)}  缺字 {len(miss)}: {''.join(miss)}")
    for line in report:
        print("  " + line)
    return 0


if __name__ == "__main__":
    sys.exit(main())
