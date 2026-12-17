import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { device, fit, limit, tokenizer } from '../public/emoji/message.js';
import { platforms } from '../public/emoji/platforms.js';

test('detects the likely native set and tolerates reduced Android UAs', () => {
  assert.equal(device('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'), 'apple');
  assert.equal(device('Macintosh; Intel Mac OS X'), 'apple');
  assert.equal(device('Linux; Android 10; K', 'SM-G998U'), 'oneui');
  assert.equal(device('Android 14; SamsungBrowser/23'), 'oneui');
  assert.equal(device('Android 15; Pixel 7'), 'noto');
  assert.equal(device('X11; CrOS'), 'noto');
  assert.equal(device('Windows NT 10'), '');
});

test('caps UTF-8 without slicing a flag, family or combining accent', () => {
  for (const text of ['🇺🇸', '👩🏽‍👩🏻‍👧🏾‍👧🏼', 'a\u0301', '1️⃣', '🏴\u{e0067}\u{e0062}\u{e007f}', '👩🏾‍🚀']) {
    const prefix = 'x'.repeat(limit - Buffer.byteLength(text));
    assert.deepEqual(fit(prefix + text), { text: prefix + text, bytes: limit });
    assert.equal(fit(prefix + 'x' + text).text, prefix + 'x');
  }
});

const path = new URL('../public/emoji/art/', import.meta.url);
const manifest = new URL('index.json', path);
test('preserves multiline text, emoji presentation, flags, keycaps and joins', () => {
  const split = tokenizer({ side: 3, sequences: ['❤️', '1️⃣', '👩🏾‍🚀', '🇬🇧', '👨‍👩‍👧‍👦', '©️'] });
  const raw = '<h1>\t\n\n❤️❤❤︎ 1️⃣1⃣👩🏾‍🚀 🇬🇧👨‍👩‍👧‍👦 © ©️ ™ 😁';
  const parts = split(raw);
  assert.equal(parts.map(t => t.value ?? t).join(''), raw);
  assert.deepEqual(parts.filter(t => t.value).map(t => t.page), [0,0,0,0,0,0,0,0,-1]);
  assert.equal(split('1 * # © ™ http://example.org')[0], '1 * # © ™ http://example.org');
});

test('every example and every individual glyph points to a packed sheet', { skip: !existsSync(manifest) }, () => {
  const data = JSON.parse(readFileSync(manifest));
  const split = tokenizer(data);
  for (const sample of data.examples) {
    assert.equal(split(sample).length, 8);
    assert.ok(split(sample).every(t => t.page === 0));
  }
  data.sequences.forEach((sequence, index) => {
    const [token] = split(sequence);
    assert.equal(token.value, sequence);
    assert.equal(token.page, Math.floor(index / data.side ** 2));
    assert.equal(token.x, index % data.side / (data.side - 1) * 100);
    assert.equal(token.y, Math.floor(index / data.side) % data.side / (data.side - 1) * 100);
  });
  for (const id of Object.keys(platforms)) {
    for (let page = 0; page < Math.ceil(data.sequences.length / data.side ** 2); page++) {
      assert.ok(existsSync(new URL(id + '-' + page + '.webp', path)), id + ' ' + page);
    }
  }
});
