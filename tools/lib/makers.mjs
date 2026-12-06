// A maker's record or a maker's name in published bytes (npm run hostcheck).
// The approved pictures carry a C2PA record in a PNG `caBX` chunk; a published
// copy must be encoded again without it (kit/05-ARCHITECTURE.md, Hosting).

/** Names looked for in every byte, lower case; matched without regard to case, as plain text and as UTF-16. */
export const NAMES = ['perplexity', 'anthropic', 'openai', 'chatgpt', 'c2pa', 'jumbf', 'gpt-image', 'dall-e', 'midjourney'];

// PNG chunks that are picture data or how to show it. Any other chunk (tEXt, iTXt, zTXt, eXIf, caBX...) is a record.
const PNG_PLAIN = new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS', 'gAMA', 'cHRM', 'sRGB', 'sBIT', 'bKGD', 'pHYs', 'acTL', 'fcTL', 'fdAT']);
const PNG_HEAD = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** What a file's bytes hold that a published file may not: a list of plain lines, empty when clean. */
export function recordsIn(data, name = '') {
  const finds = [];
  const lower = data.toString('latin1').toLowerCase();
  for (const word of NAMES) {
    const wide = [...word].join('\0');
    const at = lower.indexOf(word);
    const atWide = lower.indexOf(wide);
    if (at >= 0) finds.push(`the name "${word}" at byte ${at}`);
    else if (atWide >= 0) finds.push(`the name "${word}" (UTF-16) at byte ${atWide}`);
  }
  if (data.subarray(0, 8).equals(PNG_HEAD)) {
    const other = new Map();
    let at = 8;
    while (at + 8 <= data.length) {
      const length = data.readUInt32BE(at);
      const type = data.toString('latin1', at + 4, at + 8);
      if (!PNG_PLAIN.has(type)) other.set(type, (other.get(type) ?? 0) + 1);
      at += 12 + length;
    }
    for (const [type, count] of other) finds.push(`a PNG chunk that is not picture data: ${type}${count > 1 ? ` (${count})` : ''}`);
  } else if (data[0] === 0xff && data[1] === 0xd8) {
    let at = 2;
    while (at + 4 <= data.length && data[at] === 0xff) {
      const marker = data[at + 1];
      if (marker === 0xda) break;
      const length = data.readUInt16BE(at + 2);
      const head = data.toString('latin1', at + 4, at + 4 + Math.min(length, 32));
      if (marker === 0xe1) finds.push(`a JPEG record: ${head.startsWith('Exif') ? 'EXIF' : head.startsWith('http://ns.adobe.com/xap') ? 'XMP' : 'APP1'}`);
      if (marker === 0xeb) finds.push('a JPEG record: APP11 (JUMBF)');
      if (marker === 0xfe) finds.push('a JPEG comment');
      at += 2 + length;
    }
  } else if (/\.(png|jpe?g)$/i.test(name)) {
    finds.push('named as a picture but is neither a PNG nor a JPEG');
  }
  return finds;
}
