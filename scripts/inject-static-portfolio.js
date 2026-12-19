const fs = require('fs');
const path = require('path');
const projects = require('../src/portfolio/projects.json');
const now = require('../src/portfolio/now.json');

const siteUrl = 'https://unch.land/';
const buildIndex = path.join(__dirname, '..', 'build', 'index.html');
const buildNowDirectory = path.join(__dirname, '..', 'build', 'now');
const buildDoorDirectory = path.join(__dirname, '..', 'build', 'door');
const buildObjectsDirectory = path.join(__dirname, '..', 'build', 'objects');

const escapeHtml = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const absoluteUrl = (href) => new URL(href, siteUrl).href;

const projectRows = projects.map((project) => {
  const externalAttributes = project.href.startsWith('http') || project.newTab
    ? ' target="_blank" rel="noreferrer"'
    : '';

  return `
            <a class="minimal-project" href="${escapeHtml(project.href)}"${externalAttributes}>
              <span class="minimal-project-copy">
                <strong>${escapeHtml(project.title)}</strong>
                <span>${escapeHtml(project.description)}</span>
              </span>
              <span class="minimal-arrow minimal-arrow--external" aria-hidden="true"></span>
            </a>`;
}).join('');

const staticPortfolio = `
    <div class="minimal-page">
      <header class="minimal-header">
        <a class="minimal-name" href="/" aria-label="Ansh Sancheti — Home">AS</a>
        <nav aria-label="Primary navigation">
          <a href="/now/">Now</a>
        </nav>
      </header>
      <main id="top">
        <section class="minimal-work" id="work" aria-labelledby="work-heading">
          <div class="minimal-section-title">
            <h2 id="work-heading">Selected work</h2>
          </div>
          <div class="minimal-projects">${projectRows}
          </div>
        </section>
        <section class="minimal-secondary">
          <div class="minimal-column minimal-column-about" id="about">
            <h2>About</h2>
            <p>Mostly the consequences of one thing leading to another. Based in NYC.</p>
          </div>
          <div class="minimal-column">
            <h2>Artifacts</h2>
            <div class="minimal-links">
              <a href="/emoji/">Emoji Preview <span class="minimal-arrow" aria-hidden="true"></span></a>
              <a href="https://claude-explores-earth.fly.dev/" target="_blank" rel="noreferrer">Rendezvous <span class="minimal-arrow minimal-arrow--external" aria-hidden="true"></span></a>
              <a href="/door/">Open Door Policy <span class="minimal-arrow" aria-hidden="true"></span></a>
              <a href="/endless-autumn/">Endless Autumn <span class="minimal-arrow" aria-hidden="true"></span></a>
              <a href="/us-voter-turnout/">Poll Position <span class="minimal-arrow" aria-hidden="true"></span></a>
            </div>
          </div>
        </section>
      </main>
      <footer class="minimal-footer">
        <div>
          <a href="https://github.com/AnshSancheti">GitHub</a>
          <a href="https://www.linkedin.com/in/ansh-sancheti-10b043aa">LinkedIn</a>
          <a href="mailto:ansh.sancheti@gmail.com">Email</a>
        </div>
      </footer>
    </div>`;

const staticNow = `
    <div class="minimal-page">
      <header class="minimal-header">
        <a class="minimal-name" href="/" aria-label="Ansh Sancheti — Home">AS</a>
        <nav aria-label="Primary navigation">
          <a href="/now/" aria-current="page">Now</a>
        </nav>
      </header>
      <main class="minimal-now" aria-label="Now">
        <div class="minimal-now-copy">
          <p>${escapeHtml(now.employment.prefix)}<a href="${escapeHtml(now.employment.href)}"><strong>${escapeHtml(now.employment.company)}</strong></a>.</p>
          <span>Updated ${escapeHtml(now.updated)}</span>
        </div>
      </main>
      <footer class="minimal-footer">
        <div>
          <a href="https://github.com/AnshSancheti">GitHub</a>
          <a href="https://www.linkedin.com/in/ansh-sancheti-10b043aa">LinkedIn</a>
          <a href="mailto:ansh.sancheti@gmail.com">Email</a>
        </div>
      </footer>
    </div>`;

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}#website`,
      url: siteUrl,
      name: 'Ansh Sancheti — Projects',
      description: 'Projects and experiments by Ansh Sancheti, a software engineer in New York.',
      author: { '@id': `${siteUrl}#ansh` },
    },
    {
      '@type': 'Person',
      '@id': `${siteUrl}#ansh`,
      name: 'Ansh Sancheti',
      url: siteUrl,
      jobTitle: 'Software engineer',
      homeLocation: { '@type': 'Place', name: 'New York, NY' },
      sameAs: [
        'https://github.com/AnshSancheti',
        'https://www.linkedin.com/in/ansh-sancheti-10b043aa',
      ],
    },
    {
      '@type': 'ItemList',
      '@id': `${siteUrl}#selected-work`,
      name: 'Selected work by Ansh Sancheti',
      numberOfItems: projects.length,
      itemListElement: projects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': ['CreativeWork', 'SoftwareApplication'],
          name: project.title,
          description: project.description,
          url: absoluteUrl(project.href),
          dateCreated: project.year,
          keywords: project.tags.split(',').map((tag) => tag.trim()),
          creator: { '@id': `${siteUrl}#ansh` },
        },
      })),
    },
  ],
};

const nowStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  '@id': `${siteUrl}now/#page`,
  url: `${siteUrl}now/`,
  name: 'Now — Ansh Sancheti',
  description: `${now.employment.prefix}${now.employment.company}.`,
  dateModified: '2026-08-07',
  mainEntity: {
    '@type': 'Person',
    '@id': `${siteUrl}#ansh`,
    name: 'Ansh Sancheti',
    url: siteUrl,
    worksFor: { '@type': 'Organization', name: 'Teleskope' },
  },
};

const doorStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  '@id': `${siteUrl}door/#page`,
  url: `${siteUrl}door/`,
  name: 'Open Door Policy',
  creator: {
    '@type': 'Person',
    '@id': `${siteUrl}#ansh`,
    name: 'Ansh Sancheti',
    url: siteUrl,
  },
};

// Wraps a page's HTML so that every replacement must match, or the build fails.
// The template is whatever HTML the bundler emits; if its formatting changes, a silent
// no-op replacement would publish the wrong metadata.
class CheckedHtml {
  constructor(html, page) {
    this.html = html;
    this.page = page;
  }

  replace(pattern, replacement) {
    const matches = typeof pattern === 'string'
      ? this.html.includes(pattern)
      : new RegExp(pattern.source, pattern.flags.replace('g', '')).test(this.html);
    if (!matches) {
      throw new Error(`${this.page}: expected replacement did not match in build/index.html: ${pattern}`);
    }
    return new CheckedHtml(this.html.replace(pattern, replacement), this.page);
  }
}

const template = fs.readFileSync(buildIndex, 'utf8');

if (!template.includes('<div id="root"></div>')) {
  throw new Error('Could not find the empty React root in build/index.html.');
}

if (!/<script type="module"[^>]*\ssrc="\/assets\/[^"]+\.js"/.test(template)) {
  throw new Error('Could not find the bundled app script in build/index.html.');
}

const structuredDataMarker = /<script id="portfolio-structured-data"[^>]*>.*?<\/script>/;

if (!structuredDataMarker.test(template)) {
  throw new Error('Could not find the structured-data marker in build/index.html.');
}

const injectPage = (content, data, page) => new CheckedHtml(template, page)
  .replace('<div id="root"></div>', `<div id="root">${content}\n  </div>`)
  .replace(
    structuredDataMarker,
    `<script id="portfolio-structured-data" type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`,
  );

const homeHtml = injectPage(staticPortfolio, structuredData, 'index.html').html;
const nowDescription = 'Ansh Sancheti is a senior software engineer building agentic data security at Teleskope.';
const nowHtml = injectPage(staticNow, nowStructuredData, 'now/index.html')
  .replace('<title>Ansh Sancheti — Projects</title>', '<title>Now — Ansh Sancheti</title>')
  .replace(
    'content="Projects and experiments by Ansh Sancheti, a software engineer in New York: AI agents, large-scale data maps, games, archives, and tools."',
    `content="${nowDescription}"`,
  )
  .replace('href="https://unch.land/"', 'href="https://unch.land/now/"')
  .replace('content="Ansh Sancheti — Projects"', 'content="Now — Ansh Sancheti"')
  .replace(
    'content="AI agents, large-scale data maps, games, archives, and other experiments by Ansh Sancheti."',
    `content="${nowDescription}"`,
  )
  .replace('content="https://unch.land/"', 'content="https://unch.land/now/"')
  .replace('content="Ansh Sancheti — Projects"', 'content="Now — Ansh Sancheti"')
  .replace(
    'content="AI agents, large-scale data maps, games, archives, and other experiments by Ansh Sancheti."',
    `content="${nowDescription}"`,
  );

const doorHtml = new CheckedHtml(template, 'door/index.html')
  .replace(
    structuredDataMarker,
    `<script id="portfolio-structured-data" type="application/ld+json">${JSON.stringify(doorStructuredData).replaceAll('<', '\\u003c')}</script>`,
  )
  .replace('<title>Ansh Sancheti — Projects</title>', '<title>Open Door Policy</title>')
  .replace('content="#f3efe4"', 'content="#0a0a0a"')
  .replace(/\s*<meta name="description" content="[^"]*"\s*\/>/, '')
  .replace('href="https://unch.land/"', 'href="https://unch.land/door/"')
  .replace('content="Ansh Sancheti — Projects"', 'content="Open Door Policy"')
  .replace(/\s*<meta property="og:description" content="[^"]*"\s*\/>/, '')
  .replace('content="https://unch.land/"', 'content="https://unch.land/door/"')
  .replace('content="Ansh Sancheti — Projects"', 'content="Open Door Policy"')
  .replace(/\s*<meta name="twitter:description" content="[^"]*"\s*\/>/, '')
  .replace(
    '<noscript>The project index is available below. JavaScript powers the interactive pieces.</noscript>',
    '<noscript>The Open Door Policy interaction requires JavaScript.</noscript>',
  )
  .replace('href="/llms.txt"', 'href="/door/llms.txt"')
  .replace('href="/about-project.html"', 'href="/door/about-project.html"')
  .replace('<body>', '<body style="background:#0a0a0a">');

fs.writeFileSync(buildIndex, homeHtml);
fs.mkdirSync(buildNowDirectory, { recursive: true });
fs.writeFileSync(path.join(buildNowDirectory, 'index.html'), nowHtml.html);
fs.mkdirSync(buildDoorDirectory, { recursive: true });
fs.writeFileSync(path.join(buildDoorDirectory, 'index.html'), doorHtml.html);
fs.mkdirSync(buildObjectsDirectory, { recursive: true });
fs.writeFileSync(path.join(buildObjectsDirectory, 'index.html'), doorHtml.html);
