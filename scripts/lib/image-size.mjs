// Intrinsic pixel dimensions of a PNG, JPEG or WebP, read from the file's own header.
//
// WHY THIS EXISTS. og:image:width and og:image:height let a crawler reserve the card before it
// has fetched the image, which is the difference between a preview that renders on first share
// and one that renders late or blank. Hard-coding 1200x630 would be the easy version and the
// wrong one: the resource covers are 760x1076, so a hard-coded pair would state a size the file
// does not have, which is worse than omitting the tags. Reading the real file means the numbers
// are right today and stay right when the artwork is replaced.
//
// NO DEPENDENCY, ON PURPOSE. `sips` would be two lines and macOS-only; the build also runs on
// Vercel's Linux image. These three header formats are small enough to parse directly, and a
// format this cannot read returns null rather than guessing — callers omit the tags instead.

import fs from 'node:fs';

/** @returns {{w:number,h:number}|null} */
export function imageSize(absPath) {
  let buf;
  try { buf = fs.readFileSync(absPath); } catch { return null; }
  if (buf.length < 24) return null;
  return png(buf) || jpeg(buf) || webp(buf) || null;
}

// PNG: 8-byte signature, then the IHDR chunk whose first two fields are width and height.
function png(b) {
  if (b.readUInt32BE(0) !== 0x89504e47) return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

// JPEG: walk the marker segments to the first SOFn, which carries the frame's real dimensions.
// SOF4 (0xC4), SOF8 (0xC8) and SOF12 (0xCC) are DHT/JPG/DAC, not frame headers — hence the skips.
function jpeg(b) {
  if (b.readUInt16BE(0) !== 0xffd8) return null;
  let i = 2;
  while (i < b.length - 9) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    }
    const len = b.readUInt16BE(i + 2);
    if (len < 2) return null;
    i += 2 + len;
  }
  return null;
}

// WebP: a RIFF container with three possible payloads, each storing size differently.
//   VP8   — lossy:    14-bit width and height, after a 3-byte start code
//   VP8L  — lossless: 14-bit each, packed into a 32-bit little-endian field
//   VP8X  — extended: 24-bit each, stored minus one
function webp(b) {
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  const fourcc = b.toString('ascii', 12, 16);
  if (fourcc === 'VP8 ') {
    return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  }
  if (fourcc === 'VP8L') {
    const n = b.readUInt32LE(21);
    return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 };
  }
  if (fourcc === 'VP8X') {
    const r24 = (o) => b[o] | (b[o + 1] << 8) | (b[o + 2] << 16);
    return { w: r24(24) + 1, h: r24(27) + 1 };
  }
  return null;
}

/**
 * The og:image:width / og:image:height / og:image:alt lines for an absolute image URL.
 * Returns '' when the file cannot be read or measured — stating nothing beats stating a guess.
 *
 * @param url      the absolute https URL already in og:image (may carry a ?v= hash)
 * @param rootDir  repo root, which the URL path is resolved against
 * @param alt      og:image:alt text, omitted when falsy
 */
export function ogImageMeta(url, rootDir, alt) {
  const rel = String(url).replace(/^https?:\/\/[^/]+\//, '').split('?')[0];
  const size = imageSize(`${rootDir}/${rel}`);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const lines = [];
  if (size) {
    lines.push(`<meta property="og:image:width" content="${size.w}"/>`);
    lines.push(`<meta property="og:image:height" content="${size.h}"/>`);
  }
  if (alt) lines.push(`<meta property="og:image:alt" content="${esc(alt)}"/>`);
  return lines.length ? lines.join('\n') + '\n' : '';
}
