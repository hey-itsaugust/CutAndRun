import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { GIFEncoder, quantize, applyPalette } from '../src/gif.js';
import { makePdf } from '../src/pdf.mjs';
import { PDFDocument } from '../vendor/pdf-lib.mjs';

test('entry point references bundled JavaScript and CSS', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /CutAndRun/);
  for (const path of ['src/app.js', 'src/style.css', 'assets/buddy.svg']) {
    assert.ok(html.includes(path));
    assert.ok((await readFile(new URL(path, new URL('../', import.meta.url)))).length);
  }
  const css = await readFile(new URL('../src/style.css', import.meta.url), 'utf8');
  assert.match(css, /url\(\.\.\/assets\/dm\.woff2\)/);
  assert.ok((await readFile(new URL('../assets/dm.woff2', import.meta.url))).length);
});

test('GIF exporter forms GIF89a with a trailer', () => {
  const pixels = Uint8Array.from([255,0,0,255, 0,255,0,255, 0,0,255,255, 255,255,255,255]);
  const palette = quantize(pixels, 4);
  const encoder = GIFEncoder();
  encoder.writeFrame(applyPalette(pixels,palette),2,2,{palette,delay:100});
  encoder.writeFrame(applyPalette(pixels,palette),2,2,{palette,delay:100});
  encoder.finish();
  const bytes = encoder.bytes();
  assert.equal(Buffer.from(bytes.subarray(0,6)).toString(), 'GIF89a');
  assert.equal(bytes.at(-1),0x3b);
});

test('palette exports as a readable one-page PDF', async () => {
  const blob = await makePdf(null,['#FF0000','#00FF00','#0000FF']);
  assert.equal(blob.type,'application/pdf');
  const pdf=await PDFDocument.load(await blob.arrayBuffer());
  assert.equal(pdf.getPageCount(),1);
  assert.equal(pdf.getTitle(),'CutAndRun color palette');
});
