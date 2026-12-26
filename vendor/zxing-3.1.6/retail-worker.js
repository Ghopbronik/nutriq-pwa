// Pixel buffers are transferred locally. No application API is used.
/* global ZXingWASM, importScripts */
'use strict';
const ready = Promise.resolve().then(() => {
  importScripts('reader.js');
  return ZXingWASM.prepareZXingModule({
    fireImmediately: true,
    overrides: {locateFile: file => new URL(file, self.location.href).href},
  });
});
ready.then(() => self.postMessage({id: 0}), () => {
  self.postMessage({id: 0, failed: true});
});
let misses = 0;
const valid = rows => rows.filter(row => row.isValid);
function center(image) {
  const width = Math.floor(image.width * .7);
  const height = Math.floor(image.height * .6);
  const x = Math.floor((image.width - width) / 2);
  const y = Math.floor((image.height - height) / 2);
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let row = 0; row < height; row++) {
    const offset = ((row + y) * image.width + x) * 4;
    pixels.set(image.data.subarray(offset, offset + width * 4), row * width * 4);
  }
  return {image: new ImageData(pixels, width, height), x, y};
}
self.onmessage = async ({data}) => {
  const {id, image, formats} = data;
  try {
    await ready;
    const options = {tryHarder: true, tryRotate: true, tryInvert: false};
    if (formats.length) options.formats = formats;
    let rows = valid(await ZXingWASM.readBarcodes(image, options));
    let x = 0, y = 0;
    if (rows.length === 0 && ++misses % 3 === 0 && image.width >= 480 && image.height >= 320) {
      // Remove competing background from the local threshold. Keep pixels at
      // their original size and keep the original full-frame pass first.
      const crop = center(image);
      x = crop.x; y = crop.y;
      rows = valid(await ZXingWASM.readBarcodes(crop.image, {...options, tryDownscale: false}));
    }
    if (rows.length) misses = 0;
    self.postMessage({id, results: rows.map(row => ({
      text: row.text, format: row.format,
      position: Object.fromEntries(Object.entries(row.position).map(([key, p]) =>
        [key, p && {x: p.x + x, y: p.y + y}])),
      isValid: true,
    }))});
  } catch {
    self.postMessage({id, failed: true});
  }
};
