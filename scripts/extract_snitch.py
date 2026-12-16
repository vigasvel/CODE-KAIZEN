"""Extract transparent articulated Golden Snitch body + left/right wings from golden-snitch-wings.png."""

from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "golden-snitch-wings.png"
if not SRC.exists():
    alt = ROOT / "assets-source" / "golden-snitch-wings.jpg"
    if alt.exists():
        SRC = alt
    else:
        raise FileNotFoundError("Could not find golden-snitch-wings.png or assets-source/golden-snitch-wings.jpg")

OUT_DIR = ROOT / "public" / "assets" / "props"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def flood_remove_white(rgba: np.ndarray) -> np.ndarray:
    h, w, _ = rgba.shape
    rgb = rgba[:, :, :3].astype(np.int16)
    max_c = rgb.max(axis=2)
    min_c = rgb.min(axis=2)
    is_bg_cand = (min_c >= 228) & ((max_c - min_c) <= 26)

    bg_mask = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        for y in (0, h - 1):
            if is_bg_cand[y, x] and not bg_mask[y, x]:
                bg_mask[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if is_bg_cand[y, x] and not bg_mask[y, x]:
                bg_mask[y, x] = True
                q.append((y, x))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not bg_mask[ny, nx] and is_bg_cand[ny, nx]:
                bg_mask[ny, nx] = True
                q.append((ny, nx))

    # Clear enclosed white pockets between feather bases along the wing spines (outside the golden sphere)
    xx = np.arange(w)[None, :]
    wing_region = (xx < 462) | (xx > 638)
    wing_holes = wing_region & (min_c >= 232) & ((max_c - min_c) <= 24)
    bg_mask = bg_mask | wing_holes

    alpha = np.ones((h, w), dtype=np.float32)
    alpha[bg_mask] = 0.0

    # Soften perimeter pixels & suppress white halos on delicate wing vanes
    fg = ~bg_mask
    pad = np.pad(bg_mask, 1, mode="constant", constant_values=True)
    adj_bg = (
        pad[:-2, 1:-1]
        | pad[2:, 1:-1]
        | pad[1:-1, :-2]
        | pad[1:-1, 2:]
        | pad[:-2, :-2]
        | pad[:-2, 2:]
        | pad[2:, :-2]
        | pad[2:, 2:]
    )
    edge = fg & adj_bg
    luma = rgb.mean(axis=2) / 255.0
    feather = np.clip((0.97 - luma) / 0.28, 0.16, 0.94)
    alpha[edge] = np.minimum(alpha[edge], feather[edge])

    rgb_out = rgb.astype(np.float32)
    # Darken pale edge fringe slightly so feathers blend cleanly on #030407
    fringe = edge & (luma > 0.72)
    rgb_out[fringe] *= 0.72

    out = np.dstack([np.clip(rgb_out, 0, 255).astype(np.uint8), np.clip(alpha * 255, 0, 255).astype(np.uint8)])
    return out


def save_part(im: Image.Image, box: tuple[int, int, int, int], out_path: Path, max_dim: int, hinge_src: tuple[int, int] | None = None) -> None:
    part = im.crop(box)
    bbox = part.getbbox()
    if not bbox:
        raise RuntimeError(f"Empty crop for {out_path.name}")
    ox1 = box[0] + bbox[0]
    oy1 = box[1] + bbox[1]
    ox2 = box[0] + bbox[2]
    oy2 = box[1] + bbox[3]

    trimmed = part.crop(bbox)
    if max(trimmed.width, trimmed.height) > max_dim:
        scale = max_dim / max(trimmed.width, trimmed.height)
        trimmed = trimmed.resize(
            (max(1, round(trimmed.width * scale)), max(1, round(trimmed.height * scale))),
            Image.Resampling.LANCZOS,
        )
    trimmed.save(out_path, format="PNG", optimize=True)

    # Report normalized placement inside full snitch canvas (w_full, h_full)
    w_full, h_full = im.size
    left_pct = ox1 / w_full * 100
    top_pct = oy1 / h_full * 100
    width_pct = (ox2 - ox1) / w_full * 100
    height_pct = (oy2 - oy1) / h_full * 100
    info = f"{out_path.name}: {trimmed.width}x{trimmed.height} ({out_path.stat().st_size/1024:.1f} KB) | box_pct=({left_pct:.2f}%, {top_pct:.2f}%, {width_pct:.2f}%, {height_pct:.2f}%)"
    if hinge_src:
        hx = (hinge_src[0] - ox1) / (ox2 - ox1) * 100
        hy = (hinge_src[1] - oy1) / (oy2 - oy1) * 100
        info += f" | origin=({hx:.1f}%, {hy:.1f}%)"
    print(info)


def main() -> None:
    raw = Image.open(SRC).convert("RGBA")
    # Crop out the 14px dark strip on the right edge (x >= 1070)
    cropped = raw.crop((0, 0, 1070, raw.height))
    cleaned_arr = flood_remove_white(np.array(cropped))
    full_clean = Image.fromarray(cleaned_arr, mode="RGBA")

    # Trim full clean canvas first so percentage coordinates are tight
    full_bbox = full_clean.getbbox()
    assert full_bbox is not None
    fx1, fy1, fx2, fy2 = full_bbox
    tight_full = full_clean.crop(full_bbox)
    print(f"Full Snitch tight canvas: {tight_full.width}x{tight_full.height} (offset {fx1},{fy1})")

    # Save full composite as golden-snitch.png (max 360px)
    full_resized = tight_full.copy()
    full_resized.thumbnail((360, 360), Image.Resampling.LANCZOS)
    full_resized.save(OUT_DIR / "golden-snitch.png", format="PNG", optimize=True)

    # Articulated parts in tight_full coordinates
    hx_left, hy_left = 457 - fx1, 417 - fy1
    hx_right, hy_right = 643 - fx1, 415 - fy1

    save_part(tight_full, (0, 0, 460 - fx1, 430 - fy1), OUT_DIR / "snitch-wing-left.png", 300, (hx_left, hy_left))
    save_part(tight_full, (640 - fx1, 0, tight_full.width, 430 - fy1), OUT_DIR / "snitch-wing-right.png", 300, (hx_right, hy_right))
    save_part(tight_full, (462 - fx1, 340 - fy1, 639 - fx1, tight_full.height), OUT_DIR / "snitch-body.png", 180)


if __name__ == "__main__":
    main()
