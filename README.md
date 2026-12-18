# tylerforgione.github.io

Personal site. Plain Jekyll: no build step beyond what GitHub Pages already runs.

## Editing content

Almost everything lives in `_data/`:

| File | What it controls |
| --- | --- |
| `_data/projects.yml` | Projects page and "Selected work" on the home page (`featured: true`). Card media: `image:` (a screenshot path) wins, then `figure:` (a generated chart in `_includes/figures/`), else a placeholder. |
| `_data/papers.yml` | Papers page and the papers band on the home page. PDFs go in `assets/pdfs/`. |
| `_data/experience.yml` | Experience page (newest first). |
| `_data/education.yml` | Degrees and course grid. `ongoing:` shows an "In progress" section when not empty. |
| `_data/nav.yml` | Header / menu links. |

The home page copy is in `_layouts/home.html`. Colours, fonts and spacing are CSS variables at the top of `assets/css/main.css` (change `--accent` to re-theme).

The project charts are generated from your project repos' real numbers by `_scripts/make_figures.py` (sources are listed at the top of the script). To rebuild them, with a clone of the xg repo next to this one:

```bash
python3 _scripts/make_figures.py --xg-dir ../xg
```

If you update the CV PDF, refresh the preview image too:

```bash
pdftoppm -png -r 110 -singlefile assets/pdfs/tyler_forgione_cv.pdf /tmp/cv && cwebp -q 82 /tmp/cv.png -o assets/images/cv-preview.webp
```

## Local dev

```bash
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000. (Easter egg: pressing `G` toggles the layout grid.)

## Stack

- Jekyll (GitHub Pages), hand-written CSS and vanilla JS, no framework
- Self-hosted fonts: Inter Tight, Instrument Serif, JetBrains Mono (OFL)
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling (MIT), vendored in `assets/js/`
- Cross-document View Transitions for page changes (falls back to normal navigation)
