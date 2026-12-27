# CutAndRun

**A browser-local creative toolkit for editing, converting and exporting media.**

CutAndRun brings eight everyday media tools together in one lightweight workspace. Choose a tool, drag in a file, adjust it in the preview, and download the result. There's no account, server upload or build step.

## Screenshots

![CutAndRun home screen showing eight creative tools](docs/screenshots/toolkit.jpg)

Local preview of the released toolkit.

## Tools

| Tool | What it does | Output |
| --- | --- | --- |
| Image Editor | Centered cropping, rotation, brightness and contrast | PNG, PDF |
| Background Remover | Choose a background color and adjust color-distance tolerance | Transparent PNG, PDF |
| Video Compressor | Resize video and select a target bitrate | WebM |
| GIF Creator | Animate 2–100 images or a short segment of a video | GIF |
| Audio Trimmer | Select a start and end time and export a clip | WAV |
| Screenshot Beautifier | Add a colored backdrop, padding, rounded corners and a shadow | PNG, PDF |
| File Converter | Convert browser-readable images with adjustable JPEG/WebP quality | PNG, JPEG, WebP, PDF |
| Color Palette Generator | Extract representative colors, copy HEX values and export a palette | TXT, PDF |

Search, category filters, favorites, and light/dark themes help you find frequently used tools.

## Run locally

Clone the repository and serve its root with a simple HTTP server:

```bash
git clone https://github.com/hey-itsaugust/CutAndRun.git
cd CutAndRun
python -m http.server 8000
```

Open http://localhost:8000 in a recent desktop browser. Modern Chromium-based browsers are recommended for the video tool. An HTTP server is needed because the app uses JavaScript modules.

No npm install, API key or external service is required. All runtime dependencies and the font are bundled.

## Privacy

The app processes selected media within your browser using Canvas, Web Audio, MediaRecorder and local JavaScript modules. It does not upload files to a server. Favorites and theme preferences are stored in browser local storage. Closing a tool resets the current editing session; download the result before closing it.

## Limitations

- Background removal is color-based; it works best on simple backgrounds and is not AI segmentation.
- Browser codec support determines which inputs can be decoded.
- Video conversion records a canvas in real time to WebM. Keep the tab active during compression; the result may not be smaller than the original.
- GIF creation from video is limited to a short segment, and images over 32 megapixels are rejected by the image tools.
- Large files and high-resolution exports may exceed browser memory or codec limits.

## Source layout

- `index.html`, `style.css`, `app.js`: interface and processing logic.
- `art.js`, `icons.js`, `buddy.svg`, `dm.woff2`: artwork, icons and font.
- `gif.js`, `pdf-lib.mjs`, `pdf.mjs`: GIF encoder and PDF generation.
- `licenses.txt`: original third-party license notices.
- `smoke.test.mjs`: basic module and export format checks.

Run the tests with Node.js 24 or newer:

```bash
node --test smoke.test.mjs
```

These checks validate local GIF and PDF generation; they do not substitute for interactive browser and media-codec testing.

## Contributing

Bug reports and pull requests are welcome. Include your browser, media format, and steps to reproduce the issue. Avoid attaching sensitive media to public issues.

## Licenses

Bundled libraries, artwork dependencies, and the font retain their original licenses; see [third-party notices](licenses.txt). The original CutAndRun source is released under the [MIT License](LICENSE).

Built with AI assistance by [August](https://github.com/hey-itsaugust).
