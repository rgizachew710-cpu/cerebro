# CEREBRO-LOGIC Research Website

This is a static website built from `CEREBRO.docx`. It includes:

- a futuristic animated research presentation,
- all 7 embedded source images,
- visual cards, charts, pipeline diagrams, and feature categories,
- the complete extracted paper text and table in `data/content.json`,
- no required build step.

## Local preview

Open `index.html` directly in a browser, or run a small static server from this folder:

```bash
python -m http.server 4173
```

Then open `http://localhost:4173`.

## Render deployment

Create a new **Static Site** on Render and use:

- Build Command: leave blank
- Publish Directory: `.`
- Root Directory: leave blank if this folder is the repository root

If this folder is inside a larger repository, set Root Directory to:

```text
outputs/cerebro-logic-website
```
