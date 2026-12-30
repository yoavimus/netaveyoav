# NetaVeYoav — Project-level Claude Instructions

## Project

Static shirt catalog web app for the NetaVeYoav design brand.
- 5 designs, long sleeve only (adult or kids), in black and gray
- Browse only (no cart/checkout); presale orders go through the PayBox group link in `index.html`
- Hosted on Railway

## Stack

- **Backend**: FastAPI (Python) — serves static files only
- **Frontend**: Plain HTML + Tailwind CSS (CDN) + vanilla JS
- **Data**: `catalog.json` — source of truth for designs, styles, colors

## Image Convention

Images go in: `static/images/<design_id>/<design_id>_<style_short>_<color_id>[_<view>].jpg` (max 1600px, q80; full-res originals in `image_originals_backup/`)

Example: `static/images/tapuz_sini/tapuz_sini_ls_black_front.jpg`

Style IDs (short): `long_sleeve` (`ls`), `kids_long_sleeve` (`kls`)
Prices (ILS) are per style in `catalog.json`: `price` is the sale price, `full_price` is shown struck through.
A design can set its own `sizes`; otherwise the top-level list applies.
A style's `images` lists its views; `color_images` overrides that list for one color.
Color IDs: `black`, `gray`

When an image is missing, the UI shows a placeholder with the expected filename.

## Local Dev

Virtual env is at `.venv/`. Always activate before running Python:
```
.venv\Scripts\activate        # CMD / PowerShell
source .venv/Scripts/activate # Git Bash
```

Then: `python main.py` → http://127.0.0.1:8000

## Model Strategy

Inherited from global `~/.claude/CLAUDE.md`. Default: opusplan.

## Agent Roster

Inherited from global settings. Use `quick-task` (haiku) for trivial edits.

## RPER Enforcement

Defined in global `~/.claude/CLAUDE.md` — applies here.
