"""Extract transparent Harry Potter broom-rider sprite from harry-broom-rider.png."""

from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "harry-broom-rider.png"
if not SRC.exists():
    alt = ROOT / "assets-source" / "harry-broom-rider.jpg"
    if alt.exists():
        SRC = alt
    else:
        raise FileNotFoundError("Could not find harry-broom-rider.png or assets-source/harry-broom-rider.jpg")

OUT = ROOT / "public" / "assets" / "props" / "harry-broom-rider.png"
OUT.parent.mkdir(parents=True, exist_ok=True)


def main() -> None:
    bgr = cv2.imread(str(SRC), cv2.IMREAD_COLOR)
    if bgr is None:
        raise RuntimeError(f"Failed to read {SRC}")
    h, w = bgr.shape[:2]
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)

    # Estimate per-row bleacher stripe color from far-right margin (all bleachers)
    # and upper-left margin (top bleachers)
    right_strip = lab[:, w - 28 : w - 4, :]
    row_bg_lab = np.median(right_strip, axis=1)  # (h, 3)
    bg_dist = np.linalg.norm(lab - row_bg_lab[:, None, :], axis=2)

    # Initialize GrabCut mask: probable background by default
    mask = np.full((h, w), cv2.GC_PR_BGD, dtype=np.uint8)
    luma = lab[:, :, 0]
    yy, xx = np.mgrid[0:h, 0:w]

    # Definite background regions
    mask[:16, :] = cv2.GC_BGD
    mask[:, w - 48 :] = cv2.GC_BGD
    mask[:135, :200] = cv2.GC_BGD
    mask[:240, 480:] = cv2.GC_BGD
    mask[395:, 410:] = cv2.GC_BGD  # lower-right empty bleachers below broom tip

    # Pixels very close in LAB color to that row's stadium bleacher stripe
    mask[bg_dist < 12.5] = cv2.GC_BGD

    # Explicit background pockets between torso/arm/broom and between legs
    arm_gap = (xx > 265) & (xx < 395) & (yy > 260) & (yy < 365) & (luma > 135)
    leg_gap = (xx > 165) & (xx < 285) & (yy > 425) & (luma > 115)
    mask[arm_gap | leg_gap] = cv2.GC_BGD

    # Definite foreground: dark robe/hair/trousers & central silhouette
    dark_cloth = (luma < 68) & (xx < 480) & (yy > 20)
    mask[dark_cloth] = cv2.GC_FGD

    # Probable foreground: central figure + broom shaft zone
    central_zone = (xx > 160) & (xx < 465) & (yy > 35) & (yy < 505) & (bg_dist >= 16.0)
    mask[central_zone] = cv2.GC_PR_FGD
    # Preserve white shirt collar + face neck transition
    mask[145:225, 315:415] = cv2.GC_FGD

    # Explicit foreground seeds along broomstick shaft & hands (roughly line from (195,435) to (685,360))
    for t in np.linspace(0.0, 1.0, 60):
        bx = int(200 + t * 485)
        by = int(430 - t * 66)
        y0, y1 = max(0, by - 7), min(h, by + 8)
        x0, x1 = max(0, bx - 7), min(w, bx + 8)
        patch = bg_dist[y0:y1, x0:x1]
        mask[y0:y1, x0:x1][patch > 18.0] = cv2.GC_FGD

    # Explicit foreground seeds on face & white collar
    mask[100:185, 345:435][bg_dist[100:185, 345:435] > 16.0] = cv2.GC_FGD
    # Explicit foreground seeds on hands
    mask[310:390, 420:530][bg_dist[310:390, 420:530] > 16.0] = cv2.GC_FGD

    bgd_model = np.zeros((1, 65), np.float64)
    fgd_model = np.zeros((1, 65), np.float64)
    cv2.grabCut(bgr, mask, None, bgd_model, fgd_model, 10, cv2.GC_INIT_WITH_MASK)

    fg_bin = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 1, 0).astype(np.uint8)

    # Keep only the largest connected component
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(fg_bin, connectivity=8)
    if num_labels > 1:
        areas = stats[1:, cv2.CC_STAT_AREA]
        largest_label = 1 + int(np.argmax(areas))
        fg_bin = (labels == largest_label).astype(np.uint8)

    # Fill only tiny interior pinholes (< 150px) so large enclosed bleacher gaps stay transparent
    filled = ndimage.binary_fill_holes(fg_bin)
    holes = filled & (fg_bin == 0)
    h_num, h_labels, h_stats, _ = cv2.connectedComponentsWithStats(holes.astype(np.uint8), connectivity=8)
    for hl in range(1, h_num):
        if h_stats[hl, cv2.CC_STAT_AREA] < 150:
            fg_bin[h_labels == hl] = 1
    fg_bin = fg_bin.astype(np.float32)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    fg_eroded = cv2.erode(fg_bin, kernel, iterations=1)
    alpha = cv2.GaussianBlur(fg_eroded, (5, 5), 1.35)
    alpha = np.clip(alpha * 1.12, 0.0, 1.0)

    # Softly taper the extreme left/bottom flowing cloak edge if it touches image bounds
    edge_fade_x = np.clip(np.arange(w, dtype=np.float32) / 36.0, 0.0, 1.0)[None, :]
    edge_fade_y = np.clip((h - 1 - np.arange(h, dtype=np.float32)) / 24.0, 0.0, 1.0)[:, None]
    alpha = alpha * edge_fade_x * edge_fade_y

    # Subtle edge color decontamination so tan bleacher fringes darken cleanly on #030407
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    edge_band = (alpha > 0.02) & (alpha < 0.85)
    rgb[edge_band] *= (0.45 + 0.55 * alpha[edge_band, None])

    rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), np.clip(alpha * 255, 0, 255).astype(np.uint8)])
    out_im = Image.fromarray(rgba, mode="RGBA")

    # Trim transparent margins and resize cleanly to max width 380px
    bbox = out_im.getbbox()
    if bbox:
        out_im = out_im.crop(bbox)
    if max(out_im.width, out_im.height) > 380:
        scale = 380 / max(out_im.width, out_im.height)
        out_im = out_im.resize(
            (max(1, round(out_im.width * scale)), max(1, round(out_im.height * scale))),
            Image.Resampling.LANCZOS,
        )

    out_im.save(OUT, format="PNG", optimize=True)
    print(f"Saved {OUT} ({out_im.width}x{out_im.height}, {OUT.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
