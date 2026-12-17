import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { device, fit, limit, tokenizer, imageKey } from '../public/emoji/message.js';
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

test('preserves multiline text, emoji presentation, flags, keycaps and joins', () => {
  const split = tokenizer({ sequences: ['❤️', '1️⃣', '👩🏾‍🚀', '🇬🇧', '👨‍👩‍👧‍👦', '©️'] });
  const raw = '<h1>\t\n\n❤️❤❤︎ 1️⃣1⃣👩🏾‍🚀 🇬🇧👨‍👩‍👧‍👦 © ©️ ™ 😁';
  const parts = split(raw);
  assert.equal(parts.map(t => t.value ?? t).join(''), raw);
  assert.deepEqual(parts.filter(t => t.value).map(t => t.index), [0,0,1,1,2,3,4,5,undefined]);
  assert.equal(split('1 * # © ™ http://example.org')[0], '1 * # © ™ http://example.org');
});

test('each catalog sequence resolves to a unique upstream filename', () => {
  const data = JSON.parse(readFileSync(new URL('../public/emoji/emoji.json', import.meta.url)));
  assert.match(data.revision, /^[0-9a-f]{40}$/);
  assert.deepEqual(Object.keys(platforms), ['apple', 'noto', 'whatsapp', 'oneui', 'facebook', 'twemoji']);
  const split = tokenizer(data);
  for (const sample of data.examples) {
    assert.equal(split(sample).length, 8);
    assert.ok(split(sample).every(t => t.index !== undefined));
  }
  assert.equal(imageKey('1️⃣'), '0031-fe0f-20e3');
  assert.equal(imageKey('👩🏾‍🚀'), '1f469-1f3fe-200d-1f680');
  assert.equal(new Set(data.sequences.map(imageKey)).size, 3781);
  data.sequences.forEach((sequence, index) => {
    assert.deepEqual(split(sequence), [{ value: sequence, index }]);
  });
});
