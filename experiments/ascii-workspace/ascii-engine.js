/* Pure luminance-to-character renderer; independent of the browser UI. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KovaAscii = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function render(pixels, width, height, mode) {
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || pixels.length !== width * height * 4) throw new Error('Invalid image data');
    if (!['halftone', 'glow', 'classic'].includes(mode)) throw new Error('Unknown mode');
    const lines = [];
    for (let y = 0; y < height; y++) {
      let line = '';
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const alpha = pixels[i + 3] / 255;
        const lum = ((0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2]) * alpha + 255 * (1 - alpha)) / 255;
        if (mode === 'halftone') {
          // Ordered dither: dark areas receive more ink on a light background.
          line += 1 - lum > (bayer[y % 4][x % 4] + 0.5) / 16 ? '.' : ' ';
        } else {
          // Glow presents bright pixels as light glyphs; classic as dark ink.
          const ramp = mode === 'glow' ? ' .:;+xX#@' : '@%#*+=-:. ';
          line += ramp[Math.min(ramp.length - 1, Math.floor(lum * ramp.length))];
        }
      }
      lines.push(line.replace(/\s+$/, ''));
    }
    return lines.join('\n');
  }
  return {render};
});
