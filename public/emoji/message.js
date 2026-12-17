const encoder = new TextEncoder();
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
export const limit = 32 * 1024;

export function fit(text) {
  const bytes = encoder.encode(text).length;
  if (bytes <= limit) return { text, bytes };
  let used = 0;
  for (const { segment, index } of segmenter.segment(text)) {
    const size = encoder.encode(segment).length;
    if (used + size > limit) return { text: text.slice(0, index), bytes: used };
    used += size;
  }
}

export function device(ua, model = '') {
  if (/iPhone|iPad|iPod|Macintosh/.test(ua)) return 'apple';
  if (/SamsungBrowser|SM-|GT-|SAMSUNG/i.test(ua + ' ' + model)) return 'oneui';
  if (/Android|CrOS/.test(ua)) return 'noto';
  return '';
}

const key = value => value.replaceAll('\uFE0F', '');
export function tokenizer({ sequences, side }) {
  const index = new Map(sequences.map((value, i) => [key(value), i]));
  return text => {
    const tokens = [];
    let start = 0;
    for (const { segment, index: offset } of segmenter.segment(text)) {
      if (/^[\x00-\x7F]$/.test(segment) || segment.includes('\uFE0E')) continue;
      if (/^[©®™]$/.test(segment)) continue;
      const i = index.get(key(segment));
      if (i === undefined && !/[\p{Emoji_Presentation}\uFE0F]/u.test(segment)) continue;
      if (offset > start) tokens.push(text.slice(start, offset));
      tokens.push({ value: segment, page: i === undefined ? -1 : Math.floor(i / side ** 2),
        x: (i % side) / (side - 1) * 100, y: (Math.floor(i / side) % side) / (side - 1) * 100 });
      start = offset + segment.length;
    }
    if (start < text.length) tokens.push(text.slice(start));
    return tokens;
  };
}
