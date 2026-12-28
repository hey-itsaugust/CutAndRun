# CutAndRun

Eight free, open-source creative tools for editing, converting and exporting media directly in your browser. No accounts or server uploads.

**[Open CutAndRun ↗](https://cutandrun.vercel.app/)** · [Download ZIP](https://github.com/hey-itsaugust/CutAndRun/archive/refs/heads/main.zip)

![CutAndRun home screen showing eight creative tools](docs/screenshots/toolkit.jpg)

## What you can do

- Edit images, remove simple backgrounds, and convert image formats.
- Compress videos, create GIFs, and trim audio.
- Beautify screenshots and extract color palettes.

Choose a tool, drop in your file, adjust the preview, and download your result. Search, categories, favorites, and light or dark themes help you find what you need.

Files stay in your browser. Video and audio support depends on your browser; background removal is color-based, not AI segmentation.

## Support this project

CutAndRun is free and open source. If it helps you, buying me a flower is an optional way to support more free tools.

<a href="https://www.buymeacoffee.com/itsaugust"><img src="support-flower.svg" alt="Buy me a flower — support August" width="160"></a>

<details>
<summary>Run locally, source layout, tests and limitations</summary>

### Run locally

Download and extract the [ZIP](https://github.com/hey-itsaugust/CutAndRun/archive/refs/heads/main.zip), or clone this repository. Open a terminal inside the project folder and run:

```sh
python -m http.server 8000
```

Visit [localhost:8000](http://localhost:8000). No npm install, build step, API key or external service is required. An HTTP server is needed for JavaScript modules. Modern Chromium-based browsers are recommended for video.

### Tools and export formats

| Tool | Output |
| --- | --- |
| Image Editor | PNG, PDF |
| Background Remover | Transparent PNG, PDF |
| Video Compressor | WebM |
| GIF Creator | GIF |
| Audio Trimmer | WAV |
| Screenshot Beautifier | PNG, PDF |
| File Converter | PNG, JPEG, WebP, PDF |
| Color Palette Generator | TXT, PDF |

### Source layout

- `index.html` — browser entry point.
- `src/` — application, styling, artwork, icons and exporters.
- `assets/` — bundled font and illustration.
- `vendor/` — PDF library and third-party licenses.
- `tests/` — smoke tests.
- `docs/` — screenshots.

Run the tests with Node.js 24 or newer:

```sh
node --test tests/smoke.test.mjs
```

These check the entry point, bundled assets, local GIF generation and PDF exports. They are not a substitute for interactive browser and codec testing.

### Privacy and limitations

Favorites and theme preferences are stored in browser local storage. Closing a tool resets the current editing session, so download your result first.

Video compression records a canvas in real time to WebM; keep the tab active and note that the output may not be smaller. GIFs accept 2–100 images or a short video segment. Images over 32 megapixels are rejected by the image tools. Large files may exceed browser memory or codec limits.

Bug reports and pull requests are welcome. Include the browser, media format and reproduction steps; avoid attaching sensitive media to public issues.

</details>

[MIT License](LICENSE) · [Third-party notices](vendor/licenses.txt)

Built with AI assistance by [August](https://github.com/hey-itsaugust).
