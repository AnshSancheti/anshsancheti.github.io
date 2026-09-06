import React, { useEffect, useMemo, useRef, useState } from 'react';
import cabinetClosed from './assets/index-cabinet-closed-transparent.png';
import cabinetOpen from './assets/index-cabinet-open-transparent.png';

type Project = {
  title: string;
  year?: string;
  tags: string;
  description: string;
  fact: string;
  href: string;
  newTab?: boolean;
};

type ProjectDrawerProps = {
  projects: Project[];
};

const slugify = (title: string) => title
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/(^-|-$)/g, '');

const tabSlots = [
  [9.5, 47.4, 36.5, 25.5], [35.2, 47.4, 36.5, 29.6], [65.1, 47.4, 36.5, 25.3],
  [9.0, 56.5, 45.0, 25.8], [35.0, 56.5, 45.0, 29.8], [65.0, 56.5, 45.0, 26.0],
  [8.1, 64.6, 53.5, 27.0], [35.1, 64.6, 53.5, 29.7], [65.0, 64.6, 53.5, 27.0],
  [7.5, 72.3, 62.2, 35.0], [42.7, 72.3, 62.2, 31.5],
];

export default function ProjectDrawer({ projects }: ProjectDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const slugs = useMemo(() => projects.map((project) => slugify(project.title)), [projects]);
  const initialIndex = slugs.indexOf(window.location.hash.slice(1));
  const [activeIndex, setActiveIndex] = useState<number | null>(
    initialIndex >= 0 ? initialIndex : null,
  );

  useEffect(() => {
    const syncSelectionFromHash = () => {
      const index = slugs.indexOf(window.location.hash.slice(1));
      setActiveIndex(index >= 0 ? index : null);
    };

    window.addEventListener('hashchange', syncSelectionFromHash);
    return () => window.removeEventListener('hashchange', syncSelectionFromHash);
  }, [slugs]);

  const selectProject = (index: number) => {
    setActiveIndex(index);
    window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}#${slugs[index]}`);
  };

  const closeProject = () => {
    setActiveIndex(null);
    window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}`);
  };

  const focusProject = (index: number) => {
    drawerRef.current
      ?.querySelector<HTMLButtonElement>(`[data-project="${slugs[index]}"]`)
      ?.focus();
  };

  const moveSelection = (direction: number) => {
    const nextIndex = activeIndex === null
      ? direction > 0 ? 0 : projects.length - 1
      : (activeIndex + direction + projects.length) % projects.length;
    selectProject(nextIndex);
    focusProject(nextIndex);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveSelection(1);
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      moveSelection(-1);
    }
    if (event.key === 'Home') {
      event.preventDefault();
      selectProject(0);
      focusProject(0);
    }
    if (event.key === 'End') {
      event.preventDefault();
      selectProject(projects.length - 1);
      focusProject(projects.length - 1);
    }
    if (event.key === 'Escape' && activeIndex !== null) {
      event.preventDefault();
      closeProject();
    }
  };

  const activeProject = activeIndex === null ? null : projects[activeIndex];
  const opensInNewTab = activeProject
    ? activeProject.href.startsWith('http') || activeProject.newTab
    : false;

  return (
    <div
      className="project-drawer"
      data-open={activeProject !== null}
      data-testid="project-drawer"
      onKeyDown={handleKeyDown}
      ref={drawerRef}
    >
      <div className="drawer-visuals" aria-hidden="true">
        <img alt="" className="drawer-visual drawer-visual--closed" src={cabinetClosed} />
        <img alt="" className="drawer-visual drawer-visual--open" src={cabinetOpen} />
      </div>

      <div className="drawer-tabs" aria-label="Project files">
        {projects.map((project, index) => {
          const [left, top, closedTop, width] = tabSlots[index];
          const isActive = activeIndex === index;
          const style = {
            '--tab-left': `${left}%`,
            '--tab-top': `${top}%`,
            '--tab-closed-top': `${closedTop}%`,
            '--tab-width': `${width}%`,
          } as React.CSSProperties;

          return (
            <button
              aria-expanded={isActive}
              aria-controls="drawer-active-record"
              className="drawer-tab"
              data-project={slugs[index]}
              key={project.title}
              onClick={() => isActive ? closeProject() : selectProject(index)}
              style={style}
              type="button"
            >
              {project.title}
            </button>
          );
        })}
      </div>

      <article
        aria-hidden={!activeProject}
        className="drawer-record"
        id="drawer-active-record"
        key={activeProject?.title ?? 'closed'}
      >
        {activeProject && activeIndex !== null && (
          <>
            <div className="drawer-record-meta">
              <span>File {String(activeIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
              <span>{activeProject.tags.replaceAll(',', ' /')}{activeProject.year ? ` · ${activeProject.year}` : ''}</span>
            </div>

            <div className="drawer-record-copy">
              <h3>{activeProject.title}</h3>
              <p>{activeProject.description}</p>
            </div>

            <div className="drawer-record-actions">
              <a
                href={activeProject.href}
                target={opensInNewTab ? '_blank' : undefined}
                rel={opensInNewTab ? 'noreferrer' : undefined}
                tabIndex={0}
              >
                View project <span aria-hidden="true">↗</span>
                <span className="visually-hidden">: {activeProject.title}</span>
              </a>
              <span className="drawer-record-fact">{activeProject.fact}</span>
            </div>
          </>
        )}
      </article>

      <span className="drawer-label" aria-hidden="true">
        {String(projects.length).padStart(2, '0')} projects
      </span>
    </div>
  );
}
