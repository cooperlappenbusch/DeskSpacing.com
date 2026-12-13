import { DataTexture, LinearFilter, LinearMipmapLinearFilter } from 'three';

// Periodic grain and seeded pores in a neutral sRGB tile. Finishes tint the
// same map, including the two oak treatments. No image download is needed.
export function woodTexture(pattern) {
  const width = 512,
    height = 256;
  const pixels = new Uint8Array(width * height * 4);
  const tau = Math.PI * 2;
  const strips = pattern === 'bamboo' ? 24 : pattern === 'acacia' ? 8 : 4;
  const fine = pattern === 'fine' || pattern === 'maple';
  let seed = 73;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let y = 0; y < height; y++) {
    const row = (y / height) * strips,
      board = Math.floor(row),
      v = row - board;
    const shade = Math.sin(board * 29) * (pattern === 'acacia' ? 24 : 6);
    const fiber = random() * 9;
    for (let x = 0; x < width; x++) {
      const u = (x / width) * tau + board * 17;
      const ripple =
        0.07 * Math.sin(u) +
        0.03 * Math.sin(2 * u + 5 * v) +
        0.008 * Math.cos(5 * u + board);
      const curve = v + ripple + 0.12 * Math.sin(v * 4 + u);
      const lines =
        0.5 + 0.5 * Math.cos(tau * (curve * 9 + 0.14 * Math.sin(36 * curve)));
      let tone =
        237 + shade - fiber - (fine ? 11 : 27) * lines ** 3 + random() * 11;
      if (pattern === 'bamboo')
        tone =
          233 +
          shade -
          fiber -
          23 * Math.exp(-180 * Math.sin(u + Math.sin(board * 73) * 2) ** 2) +
          random() * 9;
      if (pattern === 'end-grain') {
        const rings = Math.hypot(0.55 * Math.cos(u), v + 0.3);
        tone = 209 + shade + random() * 20 + 16 * Math.sin(85 * rings);
      }
      if (pattern === 'walnut') tone -= 18 * Math.sin(curve * 9);
      if (pattern === 'ash') tone -= 22 * lines ** 5;
      if (random() < (fine ? 0.015 : 0.06) * lines) tone -= random() * 42;
      const index = (y * width + x) * 4;
      pixels.fill(Math.min(255, tone), index, index + 3);
      pixels[index + 3] = 255;
    }
  }
  const texture = new DataTexture(pixels, width, height);
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
