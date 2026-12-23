# NetaVeYoav — Project-level Claude Instructions

## Project

Static shirt catalog web app for the NetaVeYoav design brand.
- 2 designs, long sleeve only, in black and gray
- Browse only (no cart/checkout)
- Hosted on Railway

## Stack

- **Backend**: FastAPI (Python) — serves static files only
- **Frontend**: Plain HTML + Tailwind CSS (CDN) + vanilla JS
- **Data**: `catalog.json` — source of truth for designs, styles, colors

## Image Convention

Images go in: `static/images/<design_id>/<style_id>_<color_id>.jpg`

Example: `static/images/design1/hoodie_black.jpg`

Style IDs: `long_sleeve`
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
