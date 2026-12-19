import { platforms, logo } from './platforms.js';
import { fit, device, tokenizer, limit, imageKey } from './message.js';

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
let imageRoot;
let imageKeys;
const requested = new Set();
const failed = new Set();
const rules = document.createElement('style');
document.head.append(rules);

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

// Request only visible artwork. Repeated emoji share one image and CSS rule.
// Only the pinned catalog, never the editor text, supplies image paths.
const visible = new IntersectionObserver(entries => {
  const names = new Set();
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting || !target.isConnected) continue;
    visible.unobserve(target);
    names.add(target.dataset.image);
  }
  for (const name of [...names].sort()) {
    if (requested.has(name)) continue;
    requested.add(name);
    const [vendor, index] = name.split('-');
    const img = new Image();
    img.src = imageRoot + vendor + '/' + imageKeys[index] + '.png';
    img.decode().then(() => {
      rules.sheet.insertRule('.' + name + '{background-image:url("' + img.src + '");--pending:none}');
    }).catch(() => {
      failed.add(name);
      rules.sheet.insertRule('.' + name + '{--pending:none;--native:var(--ink);border-bottom:2px dotted #aa7834}');
      showFallback();
    });
  }
}, { rootMargin: '180px' });

function showFallback() {
  const unavailable = [...failed].some(name => rows.getElementsByClassName(name).length);
  $('fallback').textContent = unavailable
    ? 'Some artwork didn’t load. Underlined emoji use your device’s design. Reload to retry.'
    : rows.querySelector('.missing') ? 'Underlined emoji use your device’s design.' : '';
}

function glyph(token, id) {
  const el = document.createElement('span');
  el.textContent = token.value;
  if (token.index === undefined) {
    el.className = 'glyph missing';
    return el;
  }
  const name = id + '-' + token.index;
  el.className = 'glyph artwork ' + name;
  if (!requested.has(name)) {
    el.dataset.image = name;
    visible.observe(el);
  }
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
  const sample = !input.value;
  rows.classList.toggle('example', sample);
  rows.classList.toggle('short', !sample && tokens.length <= 12 && tokens.every(t => typeof t !== 'string' || !t.trim()));
  rows.classList.toggle('compact', tokens.length <= 3 && tokens.every(t => t.value));
  const top = rows.querySelector('.message')?.scrollTop || 0;
  for (const row of Array.from(rows.children)) {
    if (!selected.includes(row.id)) {
      for (const el of row.querySelectorAll('[data-image]')) visible.unobserve(el);
      row.remove();
    }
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
      node = node.nextSibling;
      index++;
    }
    while (node) {
      if (node.dataset?.image) visible.unobserve(node);
      const next = node.nextSibling;
      node.remove();
      node = next;
    }
    const tail = document.createDocumentFragment();
    for (; index < tokens.length; index++) {
      const token = tokens[index];
      tail.append(typeof token === 'string' ? token : glyph(token, id));
    }
    body.append(tail);
  });
  if (top) for (const box of rows.querySelectorAll('.message')) box.scrollTop = top;
  showFallback();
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
  const manifest = fetch('./emoji.json').then(r => r.json());
  if (source === 'noto' && /Android/.test(navigator.userAgent)) {
    try {
      const info = await navigator.userAgentData?.getHighEntropyValues(['model']);
      source = device(navigator.userAgent, info?.model);
    } catch { /* Use the platform estimate when the model is withheld. */ }
  }
  setup();
  const data = await manifest;
  imageRoot = 'https://raw.githubusercontent.com/RealityRipple/emoji/' + data.revision + '/';
  imageKeys = data.sequences.map(imageKey);
  examples = data.examples;
  tokenize = tokenizer(data);
  update();
}

start().catch(() => {
  $('fallback').textContent = 'Emoji previews couldn’t load. Try reloading this page.';
});
