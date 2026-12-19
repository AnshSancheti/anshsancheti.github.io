// Monochrome marks for the platform labels, drawn on a 24-unit grid.
export const platforms = {
  apple: ['iOS', 'Apple', 'M17.2 1c.2 1.5-.5 3-1.4 4.1-.9 1-2.4 1.8-3.7 1.6-.2-1.5.6-3 1.5-4C14.6 1.7 16.1 1.1 17.2 1ZM20.8 8.9c-3.8 2.3-3.3 7.1.6 8.6-.5 1.4-2.6 5.8-4.9 5.6-1.3 0-2.3-.9-3.9-.9s-2.8 1-4 1c-2.1.1-5.8-5.2-5.8-10.2 0-3.9 2.5-6.1 5.5-6.1 1.6 0 3 1 4.1 1 .9 0 2.8-1.2 4.6-1.1 1.6.1 3 .7 3.8 2.1Z'],
  noto: ['Android', 'Google', 'M.4 17.7c.3-3.9 2.5-7 5.8-8.8L4.3 5.6a.5.5 0 0 1 .9-.5l2 3.3a12 12 0 0 1 9.6 0l2-3.3a.5.5 0 0 1 .9.5l-1.9 3.3c3.3 1.8 5.5 4.9 5.8 8.8ZM7 12.3a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 1 0 0-2.2Zm10 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 1 0 0-2.2Z'],
  whatsapp: ['WhatsApp', 'WhatsApp', 'M1 23l1.6-5.7A10.9 10.9 0 1 1 6.8 21.4ZM7 19.4a9 9 0 1 0-2.4-2.3l-.9 3.3ZM9 7.1c.4 0 .5.2.7.6l.9 2.1c.2.5-.3 1-1 1.7.7 1.6 2.2 2.9 3.8 3.4l1.1-1.3c.3-.3.5-.3.9-.1l2.2 1.1c.4.2.1 1.5-.3 2-1 1.1-2.4 1.2-4.1.5-2.5-.9-4.6-2.8-6-5.4-1.4-2.6.3-4.6 1.1-4.6Z'],
  oneui: ['Samsung', 'Samsung', 'M5 4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3ZM7 4v16a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1ZM11 5a1 1 0 1 0 2 0 1 1 0 1 0-2 0Z'],
  facebook: ['Facebook', 'Facebook', 'M23 12a11 11 0 1 0-13 10.82V15H7.2v-3.1H10V9.4c0-3 1.8-4.5 4.5-4.5 1.2 0 2.4.2 2.4.2V8h-1.6c-1.4 0-1.9.9-1.9 1.8v2.1h3.3l-.5 3.1h-2.8v7.9A11 11 0 0 0 23 12Z'],
  twemoji: ['X', 'Twemoji', 'M2 2h6.3l5.2 7.1L19.6 2h2.2l-7.3 8.5L22.8 22h-6.3l-5.7-7.8L4 22H1.8l8-9.2ZM5 3.5l12.3 17h2.5L7.5 3.5Z'],
};

export function logo(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'logo');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('fill-rule', 'evenodd');
  path.setAttribute('d', platforms[id][2]);
  svg.append(path);
  return svg;
}
