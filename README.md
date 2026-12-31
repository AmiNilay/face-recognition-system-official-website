# Face Recognition System - Official Website

Landing page for the [Face Recognition System](https://github.com/AmiNilay/face-recognition-system-version-control) (v2.1.0), an open-source (MIT) local-first face recognition project by Nilay Naha.

This repository only contains the website. The product, its documentation and its tests live in the main repository.

## What the page covers

- How the pipeline works (detection, liveness, embedding, matching, actions)
- Feature overview, five-pose guided enrollment, security model with its honest limits
- REST API endpoints and an example request
- Quick start for Windows (`pip install -r requirements.txt`, `scripts\run_gui.bat`, `python main.py --api`, `pip install -e .`)

Content is checked against the product source. Performance numbers from the product README are unverified design goals and are intentionally not shown.

## Structure

```
index.html        single page, semantic HTML
css/style.css     all styles (dark and light themes via CSS variables)
js/main.js        theme toggle, mobile menu, canvas face-mesh illustration
assets/           favicon and social preview image
```

No build step, no external fonts, CDNs or trackers. The illustration respects `prefers-reduced-motion`.

## Preview locally

```
python -m http.server 8080
```

Then open http://localhost:8080. Opening `index.html` directly also works.

## Deploy

Any static host works. For GitHub Pages, serve the repository root from the `main` branch.

## License

MIT, matching the main project.
