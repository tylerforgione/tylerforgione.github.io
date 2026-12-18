"""Generate the data figures shown on the Projects page.

Writes inline-SVG includes to _includes/figures/. Run from the repo root:

    python3 _scripts/make_figures.py --xg-dir ../xg

Sources (all from Tyler's own repos):
  alpr       Tables I and II of ALPR.pdf (tylerforgione/alpr)
  lsa        Word-similarity results printed in PMI.ipynb (tylerforgione/PointwiseMutualInfo)
  xg         Shot CSVs for 2022-23 to 2024-25 (tylerforgione/xg); needs pandas
  kernelith  The halving loop in shaders/reduce_sum.hlsl, GROUP_SIZE 256 (tylerforgione/Kernelith)
"""
import argparse
import math
import os
from html import escape

W, H = 480, 360
SURFACE = "#E4E1D9"
INK = "#0E0E0E"
MUTED = "#6D6960"
GRID = "rgba(14,14,14,0.14)"
ACCENT = "#FF4D1C"
MONO = 'font-family="JetBrains Mono, ui-monospace, monospace"'
SANS = 'font-family="Inter Tight, system-ui, sans-serif"'


def svg_open(label):
    return (
        f'<svg class="fig" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" '
        f'role="img" aria-label="{escape(label)}" preserveAspectRatio="xMidYMid meet">'
        f'<rect width="{W}" height="{H}" fill="{SURFACE}"/>'
    )


def heading(title, sub):
    return (
        f'<text x="20" y="30" {SANS} font-size="17" font-weight="600" fill="{INK}" letter-spacing="-0.2">{escape(title)}</text>'
        f'<text x="20" y="50" {MONO} font-size="10.5" fill="{MUTED}">{escape(sub)}</text>'
    )


def hbar(x, y, w, h, r=4):
    """Bar square at the baseline (left), 4px rounded at the data end (right)."""
    if w <= 0:
        return ""
    r = min(r, w, h / 2)
    return (
        f'M{x:.1f},{y:.1f} H{x + w - r:.1f} Q{x + w:.1f},{y:.1f} {x + w:.1f},{y + r:.1f} '
        f'V{y + h - r:.1f} Q{x + w:.1f},{y + h:.1f} {x + w - r:.1f},{y + h:.1f} H{x:.1f} Z'
    )


def vbar(x, y_base, w, h, r=4):
    """Column square at the baseline (bottom), rounded at the top."""
    if h <= 0:
        return ""
    r = min(r, h, w / 2)
    top = y_base - h
    return (
        f'M{x:.1f},{y_base:.1f} V{top + r:.1f} Q{x:.1f},{top:.1f} {x + r:.1f},{top:.1f} '
        f'H{x + w - r:.1f} Q{x + w:.1f},{top:.1f} {x + w:.1f},{top + r:.1f} V{y_base:.1f} Z'
    )


def bar_chart(title, sub, groups, fmt="{:.3f}", label=""):
    """groups: [(group name or None, [(row label, value 0..1, tooltip)])]"""
    x0, x1 = 176, 418
    span = x1 - x0
    rows = sum(len(g[1]) for g in groups) + sum(1 for g in groups if g[0])
    top, bottom = 74, H - 40
    step = (bottom - top) / rows
    bar_h = min(16, step - 6)
    out = [svg_open(label or title), heading(title, sub)]
    for t in (0, 0.5, 1.0):
        gx = x0 + t * span
        out.append(f'<line x1="{gx:.1f}" y1="{top - 6}" x2="{gx:.1f}" y2="{bottom}" stroke="{GRID}" stroke-width="1"/>')
        out.append(f'<text x="{gx:.1f}" y="{bottom + 16}" text-anchor="middle" {MONO} font-size="10.5" fill="{MUTED}">{t:g}</text>')
    y = top
    for gname, items in groups:
        if gname:
            out.append(f'<text x="20" y="{y + step / 2 + 3:.1f}" {MONO} font-size="10.5" fill="{MUTED}" letter-spacing="0.4">{escape(gname.upper())}</text>')
            y += step
        for name, v, tip in items:
            by = y + (step - bar_h) / 2
            out.append(f'<text x="28" y="{by + bar_h / 2 + 4:.1f}" {SANS} font-size="14" fill="{INK}">{escape(name)}</text>')
            out.append(f'<path d="{hbar(x0, by, v * span, bar_h)}" fill="{ACCENT}"><title>{escape(tip)}</title></path>')
            out.append(f'<text x="{x0 + v * span + 6:.1f}" y="{by + bar_h / 2 + 3.5:.1f}" {MONO} font-size="11.5" fill="{INK}">{fmt.format(v)}</text>')
            y += step
    out.append("</svg>")
    return "".join(out)


def fig_alpr():
    det = [("Precision", 0.979), ("Recall", 0.954), ("mAP@50", 0.978), ("mAP@50–95", 0.718)]
    ocr = [("Characters", 0.805), ("Whole plates", 0.419)]
    return bar_chart(
        "Detection and reading accuracy",
        "YOLOv11 on validation set · Bi-CRNN on test set",
        [
            ("Find the plate (YOLOv11)", [(n, v, f"{n}: {v:.3f}") for n, v in det]),
            ("Read it (Bi-CRNN + CTC)", [(n, v, f"{n} correct: {v:.1%}") for n, v in ocr]),
        ],
        label="Bar chart. YOLOv11 detection: precision 0.979, recall 0.954, mAP@50 0.978, mAP@50-95 0.718. "
        "CRNN reading: 80.5% of characters and 41.9% of whole plates correct.",
    )


def fig_lsa():
    rows = [
        ("MC-30", 0.6785, 30), ("RG-65", 0.6567, 64), ("WS-353 sim.", 0.6008, 203),
        ("MEN", 0.5636, 2983), ("MTurk-771", 0.5237, 769), ("WS-353 rel.", 0.3768, 252),
    ]
    return bar_chart(
        "Word similarity vs. human ratings",
        "Spearman ρ · 300-d PMI + SVD vectors · Wikitext-103",
        [(None, [(n, v, f"{n}: ρ = {v:.3f} on {p:,} word pairs") for n, v, p in rows])],
        fmt="{:.2f}",
        label="Bar chart of Spearman correlation with human similarity ratings: MC-30 0.68, RG-65 0.66, "
        "WS-353 similarity 0.60, MEN 0.56, MTurk-771 0.52, WS-353 relatedness 0.38.",
    )


def fig_kernelith():
    group = 256
    steps = []
    stride = group // 2
    while stride > 0:
        steps.append(stride)
        stride //= 2
    x0, x1, base, top = 64, 452, H - 46, 78
    out = [
        svg_open("Column chart: threads doing work at each step of a 256-thread tree reduction, halving from 128 to 1 over 8 steps."),
        heading("Threads active per reduction step", "reduce_sum.hlsl · GROUP_SIZE 256 · if (t < stride) s[t] += s[t + stride]"),
    ]
    for t in (0, 64, 128):
        gy = base - (t / steps[0]) * (base - top)
        out.append(f'<line x1="{x0 - 6}" y1="{gy:.1f}" x2="{x1}" y2="{gy:.1f}" stroke="{GRID}" stroke-width="1"/>')
        out.append(f'<text x="{x0 - 10}" y="{gy + 3:.1f}" text-anchor="end" {MONO} font-size="10.5" fill="{MUTED}">{t}</text>')
    slot = (x1 - x0) / len(steps)
    bw = 24
    for i, s in enumerate(steps):
        bx = x0 + i * slot + (slot - bw) / 2
        h = (s / steps[0]) * (base - top)
        out.append(f'<path d="{vbar(bx, base, bw, max(h, 1.5))}" fill="{ACCENT}"><title>Step {i + 1}: stride {s}, {s} threads add</title></path>')
        if i in (0, len(steps) - 1):
            out.append(f'<text x="{bx + bw / 2:.1f}" y="{base - h - 7:.1f}" text-anchor="middle" {MONO} font-size="11.5" fill="{INK}">{s}</text>')
        out.append(f'<text x="{bx + bw / 2:.1f}" y="{base + 16}" text-anchor="middle" {MONO} font-size="10.5" fill="{MUTED}">{i + 1}</text>')
    out.append(f'<text x="{(x0 + x1) / 2:.1f}" y="{base + 32}" text-anchor="middle" {MONO} font-size="10.5" fill="{MUTED}">STEP (STRIDE HALVES EACH TIME)</text>')
    out.append("</svg>")
    return "".join(out)


# ---------- xG shot map ----------
def _srgb_to_lin(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _lin_to_srgb(c):
    c = max(0.0, min(1.0, c))
    return 255 * (12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055)


def _to_oklab(hexc):
    r, g, b = (_srgb_to_lin(int(hexc[i:i + 2], 16)) for i in (1, 3, 5))
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = (math.copysign(abs(v) ** (1 / 3), v) for v in (l, m, s))
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def _from_oklab(L, a, b):
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return "#%02X%02X%02X" % tuple(round(_lin_to_srgb(v)) for v in (r, g, bb))


RAMP = ["#F6E7DE", "#FFB394", ACCENT, "#B0300A", "#5E1503"]  # one hue, light -> dark


def ramp(t):
    t = max(0.0, min(1.0, t)) * (len(RAMP) - 1)
    i = min(int(t), len(RAMP) - 2)
    f = t - i
    a, b = _to_oklab(RAMP[i]), _to_oklab(RAMP[i + 1])
    return _from_oklab(*(a[k] + (b[k] - a[k]) * f for k in range(3)))


def fig_xg(xg_dir):
    import pandas as pd

    files = ["20222023.csv", "20232024.csv", "20242025.csv"]
    df = pd.concat([pd.read_csv(os.path.join(xg_dir, f), usecols=["goal", "x_coord", "y_coord"]) for f in files])
    n_all, rate_all = len(df), df.goal.mean()

    cell, min_shots, cap = 5, 60, 0.25
    x_lo, x_hi, y_lo, y_hi = 25, 100, -42.5, 42.5
    df = df[(df.x_coord >= x_lo) & (df.x_coord < x_hi)]
    df["bx"] = ((df.x_coord - x_lo) // cell).astype(int)
    df["by"] = ((df.y_coord - y_lo) // cell).astype(int)
    agg = df.groupby(["bx", "by"]).goal.agg(["mean", "count"]).reset_index()

    # plot: net on the right, 85 ft tall rink section
    pt, pb = 70, H - 22
    sc = (pb - pt) / (y_hi - y_lo)
    px1 = W - 16
    px0 = px1 - (x_hi - x_lo) * sc
    X = lambda x: px0 + (x - x_lo) * sc
    Y = lambda y: pt + (y_hi - y) * sc

    out = [
        svg_open(f"Heat map of goal rate by shot location across {n_all:,} NHL shots, 2022 to 2025. "
                 "Rates climb from under 5% at the blue line to over 20% in front of the net."),
        heading("Where shots become goals", f"{n_all:,} NHL shots · 2022–25 · {rate_all:.1%} scored"),
        f'<clipPath id="xg-rink"><path d="{rink_path(X, Y, sc)}"/></clipPath>',
        '<g clip-path="url(#xg-rink)">',
    ]
    gap = 1.5
    for _, r in agg.iterrows():
        if r["count"] < min_shots:
            continue
        x, y = x_lo + r.bx * cell, y_lo + r.by * cell
        rx, ry = X(x), Y(y + cell)
        out.append(
            f'<rect x="{rx + gap / 2:.1f}" y="{ry + gap / 2:.1f}" width="{cell * sc - gap:.1f}" height="{cell * sc - gap:.1f}" '
            f'fill="{ramp(r["mean"] / cap)}"><title>{r["mean"]:.1%} of {int(r["count"]):,} shots scored</title></rect>'
        )
    out.append("</g>")
    line = f'fill="none" stroke="{INK}" stroke-width="1.2" stroke-opacity="0.55"'
    out.append(f'<path d="{rink_path(X, Y, sc)}" {line}/>')
    out.append(f'<line x1="{X(89):.1f}" y1="{Y(42.5):.1f}" x2="{X(89):.1f}" y2="{Y(-42.5):.1f}" {line}/>')
    out.append(f'<line x1="{X(25):.1f}" y1="{Y(42.5):.1f}" x2="{X(25):.1f}" y2="{Y(-42.5):.1f}" stroke="{INK}" stroke-opacity="0.55" stroke-width="3"/>')
    for fy in (22, -22):
        out.append(f'<circle cx="{X(69):.1f}" cy="{Y(fy):.1f}" r="{15 * sc:.1f}" {line}/>')
    out.append(f'<path d="M{X(89):.1f},{Y(4):.1f} A{6 * sc:.1f},{6 * sc:.1f} 0 0 0 {X(89):.1f},{Y(-4):.1f}" {line}/>')
    out.append(f'<rect x="{X(89):.1f}" y="{Y(3):.1f}" width="{3.3 * sc:.1f}" height="{6 * sc:.1f}" fill="{INK}"/>')

    # legend (left column)
    lx, ly, lw, lh = 20, 120, 12, 150
    out.append(f'<text x="{lx}" y="{ly - 12}" {MONO} font-size="10.5" fill="{MUTED}">GOAL RATE</text>')
    n = 30
    for i in range(n):
        t = 1 - i / n
        out.append(f'<rect x="{lx}" y="{ly + i * lh / n:.1f}" width="{lw}" height="{lh / n + 0.6:.1f}" fill="{ramp(t)}"/>')
    for v, lab in ((cap, f"{cap:.0%}+"), (cap / 2, f"{cap / 2:.1%}".replace(".5%", ".5%")), (0, "0%")):
        yy = ly + (1 - v / cap) * lh
        out.append(f'<text x="{lx + lw + 6}" y="{yy + 3:.1f}" {MONO} font-size="10.5" fill="{INK}">{lab}</text>')
    out.append(f'<text x="{lx}" y="{ly + lh + 22}" {MONO} font-size="9.5" fill="{MUTED}">5×5 FT CELLS</text>')
    out.append(f'<text x="{lx}" y="{ly + lh + 34}" {MONO} font-size="9.5" fill="{MUTED}">≥ {min_shots} SHOTS EACH</text>')
    out.append("</svg>")
    return "".join(out)


def rink_path(X, Y, sc):
    """Offensive zone outline from the blue line (x=25) to the end boards (x=100), 28 ft corner radius."""
    r = 28 * sc
    return (
        f"M{X(25):.1f},{Y(42.5):.1f} H{X(72):.1f} A{r:.1f},{r:.1f} 0 0 1 {X(100):.1f},{Y(14.5):.1f} "
        f"V{Y(-14.5):.1f} A{r:.1f},{r:.1f} 0 0 1 {X(72):.1f},{Y(-42.5):.1f} H{X(25):.1f} Z"
    )


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--xg-dir", help="path to a clone of tylerforgione/xg (skip xg figure if omitted)")
    ap.add_argument("--out", default="_includes/figures")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    figs = {"alpr": fig_alpr, "lsa": fig_lsa, "kernelith": fig_kernelith}
    for name, fn in figs.items():
        open(os.path.join(args.out, f"{name}.svg"), "w").write(fn() + "\n")
    if args.xg_dir:
        open(os.path.join(args.out, "xg.svg"), "w").write(fig_xg(args.xg_dir) + "\n")
    print("wrote", sorted(os.listdir(args.out)))


if __name__ == "__main__":
    main()
