import React from 'react';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import projects from './projects.json';
import ProjectDrawer from './ProjectDrawer';
import './portfolio.css';

export default function PortfolioPrototype() {
  return (
    <div className="minimal-page">
      <header className="minimal-header">
        <a className="minimal-name" href="/" aria-label="Ansh Sancheti — Home">AS</a>
        <nav aria-label="Primary navigation">
          <a href="/now/">Now</a>
        </nav>
      </header>

      <main id="top">
        <section className="minimal-work" id="work" aria-labelledby="work-heading">
          <div className="minimal-section-title">
            <h2 id="work-heading">Selected work</h2>
            <span className="visually-hidden">Choose a file · Arrow keys to browse · Esc to close</span>
          </div>
          <ProjectDrawer projects={projects} />
        </section>

        <section className="minimal-secondary">
          <div className="minimal-column minimal-column-about" id="about">
            <h2>About</h2>
            <p>Mostly the consequences of one thing leading to another. Based in NYC.</p>
          </div>
        </section>

      </main>

      <footer className="minimal-footer">
        <div>
          <a href="https://github.com/AnshSancheti">GitHub</a>
          <a href="https://www.linkedin.com/in/ansh-sancheti-10b043aa">LinkedIn</a>
          <a href="mailto:ansh.sancheti@gmail.com">Email</a>
        </div>
      </footer>
    </div>
  );
}
