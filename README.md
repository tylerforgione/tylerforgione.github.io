# tylerforgione.github.io

Personal site. Plain Jekyll: no build step beyond what GitHub Pages already runs.

## Editing content

Almost everything lives in `_data/`:

| File | What it controls |
| --- | --- |
| `_data/projects.yml` | Projects page and "Selected work" on the home page (`featured: true`). `art:` picks the illustration (`alpr`, `lsa`, `xg`, `blend`, `raytracer`; the SVGs are in `_includes/art/`). |
| `_data/papers.yml` | Papers page and the papers band on the home page. PDFs go in `assets/pdfs/`. |
| `_data/experience.yml` | Experience page (newest first). |
| `_data/education.yml` | Degrees and course grid. `ongoing:` shows an "In progress" section when not empty. |
| `_data/nav.yml` | Header / menu links. |

The home page copy is in `_layouts/home.html`. Colours, fonts and spacing are CSS variables at the top of `assets/css/main.css` (change `--accent` to re-theme).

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
