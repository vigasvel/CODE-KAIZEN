"""Extract all 23 individual prop sprites from hp-props-sheet.png into public/assets/props/."""

from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE_PATH = ROOT / "hp-props-sheet.png"
if not SOURCE_PATH.exists():
    alt = ROOT / "assets-source" / "hp-props-sheet.jpg"
    if alt.exists():
        SOURCE_PATH = alt
    else:
        raise FileNotFoundError("Could not find hp-props-sheet.png or assets-source/hp-props-sheet.jpg")

OUT_DIR = ROOT / "public" / "assets" / "props"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Pixel-exact inner grid cell boxes (x1, y1, x2, y2) inset 3-4px from gold dividers.
# Excludes the center "Harry Potter / 100 Objects" title block and bottom "Wizarding World" block.
PROP_CELLS: dict[str, tuple[int, int, int, int]] = {
    "beans-box.png": (19, 20, 144, 182),
    "golden-snitch.png": (289, 20, 383, 80),
    "glasses.png": (391, 20, 520, 80),
    "deluminator.png": (527, 20, 690, 80),
    "time-turner.png": (153, 88, 282, 216),
    "resurrection-stone.png": (289, 88, 383, 216),
    "spellbooks-stack.png": (391, 88, 553, 216),
    "deathly-hallows.png": (561, 88, 690, 216),
    "potion-book.png": (19, 190, 144, 353),
    "chocolate-frog.png": (595, 224, 690, 302),
    "broomstick.png": (595, 309, 690, 559),
    "triwizard-cup.png": (19, 361, 144, 524),
    "beaters-bat.png": (19, 531, 78, 696),
    "lightning-bolt.png": (85, 531, 144, 696),
    "sorting-hat.png": (153, 566, 418, 799),
    "monster-book.png": (425, 566, 587, 730),
    "ministry-seal.png": (595, 583, 690, 679),
    "gryffindor-sword.png": (51, 703, 144, 900),
    "hogwarts-ticket.png": (153, 806, 316, 900),
    "potion-bottle.png": (425, 737, 520, 900),
    "wizarding-orb.png": (527, 737, 587, 832),
    "slytherin-locket.png": (595, 737, 690, 867),
    "celestial-star.png": (527, 840, 587, 900),
}

# Sprites with closed loops / handles whose enclosed pure-white regions are transparent background
CLEAR_INTERIOR_WHITE = {
    "glasses.png",
    "deathly-hallows.png",
    "time-turner.png",
    "triwizard-cup.png",
}


def flood_remove_white_bg(rgba: np.ndarray, clear_interior_white: bool = False) -> np.ndarray:
    """Flood-fill near-white background connected to outer edges and feather 1-2px."""
    h, w, _ = rgba.shape
    rgb = rgba[:, :, :3].astype(np.int16)
    max_c = rgb.max(axis=2)
    min_c = rgb.min(axis=2)
    # Near-white neutral background pixels connected to cell perimeter
    is_bg_candidate = (min_c >= 234) & ((max_c - min_c) <= 22)

    bg_mask = np.zeros((h, w), dtype=bool)
    queue: deque[tuple[int, int]] = deque()

    for x in range(w):
        for y in (0, h - 1):
            if is_bg_candidate[y, x] and not bg_mask[y, x]:
                bg_mask[y, x] = True
                queue.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if is_bg_candidate[y, x] and not bg_mask[y, x]:
                bg_mask[y, x] = True
                queue.append((y, x))

    while queue:
        cy, cx = queue.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not bg_mask[ny, nx] and is_bg_candidate[ny, nx]:
                bg_mask[ny, nx] = True
                queue.append((ny, nx))

    if clear_interior_white:
        interior_white = (min_c >= 238) & ((max_c - min_c) <= 18)
        bg_mask = bg_mask | interior_white

    alpha = rgba[:, :, 3].astype(np.float32) / 255.0
    alpha[bg_mask] = 0.0

    # 1-2px edge softening + subtle white-fringe attenuation on perimeter pixels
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
    # Bright edge pixels that are semi-white get soft alpha feathering to kill white halos
    feather = np.clip((0.96 - luma) / 0.25, 0.18, 0.92)
    alpha[edge] = np.minimum(alpha[edge], feather[edge])

    out = rgba.copy()
    out[:, :, 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return out


def trim_and_resize(im: Image.Image, max_dim: int = 360) -> Image.Image:
    bbox = im.getbbox()
    if bbox is None:
        return im
    x1, y1, x2, y2 = bbox
    pad = 2
    x1 = max(0, x1 - pad)
    y1 = max(0, y1 - pad)
    x2 = min(im.width, x2 + pad)
    y2 = min(im.height, y2 + pad)
    cropped = im.crop((x1, y1, x2, y2))
    if max(cropped.width, cropped.height) > max_dim:
        scale = max_dim / max(cropped.width, cropped.height)
        new_size = (max(1, round(cropped.width * scale)), max(1, round(cropped.height * scale)))
        cropped = cropped.resize(new_size, Image.Resampling.LANCZOS)
    return cropped


def main() -> None:
    sheet = Image.open(SOURCE_PATH).convert("RGBA")
    print(f"Source: {SOURCE_PATH} ({sheet.width}x{sheet.height})")
    print(f"Output: {OUT_DIR}\n")

    for filename, box in PROP_CELLS.items():
        cell = sheet.crop(box)
        arr = np.array(cell)
        cleaned = flood_remove_white_bg(arr, clear_interior_white=(filename in CLEAR_INTERIOR_WHITE))
        result = trim_and_resize(Image.fromarray(cleaned, mode="RGBA"), max_dim=360)
        out_path = OUT_DIR / filename
        result.save(out_path, format="PNG", optimize=True)
        size_kb = out_path.stat().st_size / 1024
        print(f"  {filename:<24} {result.width:>3}x{result.height:<3}  ({size_kb:.1f} KB)")

    print(f"\nExtracted {len(PROP_CELLS)} sprites cleanly.")


if __name__ == "__main__":
    main()
