# TeamUp editable pinned carousel

The six slides are composed from HTML, semantic CSS tokens, the exact approved final logo assets, and editable text/app UI in `slides.js`. No previous PNG is used in rendering.

Run from the project root:

```sh
python creative-source/carousel/render.py --out /tmp/teamup-creatives
```

Requires Python requests and Playwright with Chromium. Brand fonts are fetched through their committed asset pointers; `--asset-origin` defaults to the local app at port 8080. Logo and font bytes are injected only into the render browser, never stored in source. The same renderer also renders the five handle-free Instagram static templates.

Each carousel image is exactly 1080 × 1350. Slide 1's key copy remains within the central 3:4 grid crop (vertical bounds 135–1215). Inspect all output images before uploading fresh asset pointers and changing the hidden-page imports. PNG output belongs outside the repository.
