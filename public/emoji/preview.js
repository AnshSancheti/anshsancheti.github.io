import { platforms, logo } from './platforms.js';
import { fit, device, tokenizer, limit } from './message.js';

const $ = id => document.getElementById(id);
const input = $('message');
const rows = $('rows');
const details = document.querySelector('details');
const summary = document.querySelector('summary');
const dialog = document.querySelector('dialog');
const ids = Object.keys(platforms);
let examples;
const storageKey = 'emoji.platforms.v1';
let source = device(navigator.userAgent);
let selected;
let example = 0;
let zoom = 0;
let tokenize;
let tokens = [];
let revision = 0;
const sheets = new Map();
const sheetRules = document.createElement('style');
document.head.append(sheetRules);

function defaults() {
  return ids.filter(id => id !== source && id !== 'twemoji');
}

function readChoices() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(stored)) return ids.filter(id => stored.includes(id));
  } catch { /* Private browsing may disable storage. */ }
  return [];
}

function choose(next) {
  selected = next.length ? next : defaults();
  try {
    if (next.length) localStorage.setItem(storageKey, JSON.stringify(selected));
    else localStorage.removeItem(storageKey);
  } catch { /* The current tab still keeps the choices. */ }
  for (const box of $('options').querySelectorAll('input')) {
    box.checked = selected.includes(box.value);
    box.disabled = box.checked && selected.length === 1;
  }
  render();
}

function setup() {
  const mobile = /iPhone|Android|Mobile/.test(navigator.userAgent);
  if (mobile) $('deviceIcon').setAttribute('href', '#phone');
  if (source) $('source').textContent = 'This device · ' + platforms[source][1];
  const stored = readChoices();
  selected = stored.length ? stored : defaults();
  for (const id of ids) {
    const label = document.createElement('label');
    label.append(logo(id), platforms[id][0]);
    if (source === id) {
      const hint = document.createElement('small');
      hint.textContent = 'This device';
      label.append(hint);
    }
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.value = id;
    box.checked = selected.includes(id);
    box.disabled = box.checked && selected.length === 1;
    box.onchange = () => choose(Array.from($('options').querySelectorAll(':checked'), input => input.value));
    label.append(box);
    $('options').append(label);
  }
}

$('about').onclick = () => dialog.showModal();
dialog.querySelector('button').onclick = () => dialog.close();
dialog.onclick = event => {
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
};
document.addEventListener('click', event => {
  if (!details.contains(event.target)) details.open = false;
});
document.addEventListener('focusin', event => {
  if (!details.contains(event.target)) details.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && details.open) {
    details.open = false;
    summary.focus();
  }
});
$('reset').onclick = () => choose([]);
$('sample').onclick = () => {
  if (!examples) return;
  example = (example + 1) % examples.length;
  update();
};
$('clear').onclick = () => {
  input.value = '';
  update();
  input.focus();
};
$('paste').onclick = async () => {
  try {
    const text = await navigator.clipboard.readText();
    if (input.value) return;
    input.value = text;
    update();
    if (!text) $('notice').textContent = 'No text on the clipboard. Paste a message in the box above.';
  } catch {
    $('notice').textContent = 'Paste directly in the box above using your keyboard or touch menu.';
  }
  input.focus();
};

function scale(step) {
  zoom = step;
  $('smaller').disabled = step === -2;
  $('larger').disabled = step === 4;
  rows.style.setProperty('--zoom', 1 + step * .15);
}
$('smaller').onclick = () => scale(zoom - 1);
$('larger').onclick = () => scale(zoom + 1);

// Load each sheet once. Its rule switches every matching glyph from native
// text to artwork at the same time, including glyphs in subsequent edits.
function loadSheet(name) {
  if (!sheets.has(name)) {
    const img = new Image();
    img.src = './art/' + name + '.webp?v=2';
    const ready = img.decode().then(() => {
      sheetRules.sheet.insertRule('.' + name + '{background-image:url("' + img.src + '");--pending:none}');
      return true;
    }).catch(() => {
      sheetRules.sheet.insertRule('.' + name + '{--pending:none;--native:var(--ink);border-bottom:2px dotted #aa7834}');
      return false;
    });
    sheets.set(name, ready);
  }
  return sheets.get(name);
}

function glyph(token, id, pending) {
  const el = document.createElement('span');
  el.textContent = token.value;
  if (token.page === -1) {
    el.className = 'glyph missing';
    return el;
  }
  const name = id + '-' + token.page;
  el.className = 'glyph artwork ' + name;
  el.style.setProperty('--x', token.x + '%');
  el.style.setProperty('--y', token.y + '%');
  if (!pending.has(name)) pending.set(name, loadSheet(name));
  return el;
}

function sync(event) {
  const from = event.currentTarget;
  for (const box of rows.querySelectorAll('.message')) {
    if (box !== from && Math.abs(box.scrollTop - from.scrollTop) > 1) box.scrollTop = from.scrollTop;
  }
}

function createRow(id) {
  const row = document.createElement('div');
  row.className = 'row';
  row.id = id;
  const title = document.createElement('h3');
  title.append(logo(id), platforms[id][0]);
  const body = document.createElement('div');
  body.className = 'message';
  // CSS unicode-bidi: plaintext resolves each paragraph. dir=auto here
  // rescans long emoji-only runs on every DOM insertion in Chromium.
  body.onscroll = sync;
  row.append(title, body);
  return row;
}

function render() {
  if (!tokenize) return;
  const current = ++revision;
  const pending = new Map();
  const sample = !input.value;
  rows.classList.toggle('example', sample);
  rows.classList.toggle('short', !sample && tokens.length <= 12 && tokens.every(t => typeof t !== 'string' || !t.trim()));
  rows.classList.toggle('compact', tokens.length <= 3 && tokens.every(t => t.value));
  const top = rows.querySelector('.message')?.scrollTop || 0;
  for (const row of Array.from(rows.children)) {
    if (!selected.includes(row.id)) row.remove();
  }
  selected.forEach((id, order) => {
    const row = $(id) || createRow(id);
    if (!row.isConnected) rows.insertBefore(row, rows.children[order] || null);
    const body = row.lastElementChild;
    // Keep the unchanged prefix in place while typing in long messages.
    let index = 0;
    let node = body.firstChild;
    for (const token of tokens) {
      const value = typeof token === 'string' ? token : token.value;
      if (!node || node.textContent !== value) break;
      if (token.page >= 0) {
        const name = id + '-' + token.page;
        pending.set(name, sheets.get(name));
      }
      node = node.nextSibling;
      index++;
    }
    if (node && index === 0) body.replaceChildren();
    else while (node) {
      const next = node.nextSibling;
      node.remove();
      node = next;
    }
    const tail = document.createDocumentFragment();
    for (; index < tokens.length; index++) {
      const token = tokens[index];
      tail.append(typeof token === 'string' ? token : glyph(token, id, pending));
    }
    body.append(tail);
  });
  if (top) for (const box of rows.querySelectorAll('.message')) box.scrollTop = top;
  const unknown = tokens.some(t => t.page === -1);
  $('fallback').textContent = unknown ? 'Underlined emoji use your device’s design.' : '';
  Promise.all(pending.values()).then(results => {
    if (revision !== current) return;
    if (results.includes(false)) $('fallback').textContent = 'Some artwork didn’t load. Underlined emoji use your device’s design. Reload to retry.';
  });
}

function update() {
  const value = fit(input.value);
  const tooLong = value.text !== input.value;
  if (tooLong) input.value = value.text;
  $('notice').textContent = tooLong ? 'Only the first 32 KiB fit. The last complete character is shown.' : '';
  $('meter').textContent = value.bytes >= limit * .8 ? (value.bytes / 1024).toFixed(1) + ' / 32 KiB' : '';
  $('paste').hidden = $('sample').hidden = !!input.value;
  $('clear').hidden = $('zoom').hidden = !input.value;
  if (!input.value) scale(0);
  if (tokenize) {
    tokens = tokenize(input.value || examples[example]);
    render();
  }
}
input.oninput = event => { if (!event.isComposing) update(); };
input.oncompositionend = update;

async function start() {
  const manifest = fetch('./art/index.json?v=2').then(r => r.json());
  if (source === 'noto' && /Android/.test(navigator.userAgent)) {
    try {
      const info = await navigator.userAgentData?.getHighEntropyValues(['model']);
      source = device(navigator.userAgent, info?.model);
    } catch { /* Use the platform estimate when the model is withheld. */ }
  }
  setup();
  const data = await manifest;
  rows.style.setProperty('--side', data.side * 100 + '%');
  examples = data.examples;
  tokenize = tokenizer(data);
  update();
}

start().catch(() => {
  $('fallback').textContent = 'Emoji previews couldn’t load. Try reloading this page.';
});
