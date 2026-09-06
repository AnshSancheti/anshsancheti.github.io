import React, { useEffect, useMemo, useRef, useState } from 'react';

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

  const moveSelection = (direction: number) => {
    const nextIndex = activeIndex === null
      ? direction > 0 ? 0 : projects.length - 1
      : (activeIndex + direction + projects.length) % projects.length;
    selectProject(nextIndex);
    drawerRef.current
      ?.querySelector<HTMLButtonElement>(`[data-project="${slugs[nextIndex]}"] .drawer-tab`)
      ?.focus();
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
      drawerRef.current
        ?.querySelector<HTMLButtonElement>(`[data-project="${slugs[0]}"] .drawer-tab`)
        ?.focus();
    }
    if (event.key === 'End') {
      event.preventDefault();
      selectProject(projects.length - 1);
      drawerRef.current
        ?.querySelector<HTMLButtonElement>(`[data-project="${slugs[projects.length - 1]}"] .drawer-tab`)
        ?.focus();
    }
    if (event.key === 'Escape' && activeIndex !== null) {
      event.preventDefault();
      closeProject();
    }
  };

  return (
    <div
      className="project-drawer"
      data-open={activeIndex !== null}
      data-testid="project-drawer"
      onKeyDown={handleKeyDown}
      ref={drawerRef}
    >
      <div className="drawer-files" aria-label="Project files">
        {projects.map((project, index) => {
          const isActive = activeIndex === index;
          const stackPosition = activeIndex === null
            ? index
            : index === activeIndex
              ? 0
              : 1 + ((index - activeIndex + projects.length) % projects.length);
          const stackRow = activeIndex === null
            ? Math.floor(index / 3)
            : Math.floor((stackPosition - 1) / 3);
          const y = isActive
            ? 25
            : activeIndex === null
              ? 190 + stackRow * 48
              : 350 + stackRow * 45;
          const z = isActive ? 80 : 10 + stackPosition;
          const tabColumn = index % 3;
          const opensInNewTab = project.href.startsWith('http') || project.newTab;
          const style = {
            '--drawer-y': `${y}px`,
            '--drawer-z': z,
            '--tab-column': tabColumn,
            '--stack-position': stackPosition,
          } as React.CSSProperties;

          return (
            <article
              className={`drawer-file${isActive ? ' is-active' : ''}`}
              data-project={slugs[index]}
              key={project.title}
              style={style}
            >
              <button
                aria-expanded={isActive}
                aria-controls={`drawer-record-${slugs[index]}`}
                className="drawer-tab"
                onClick={() => isActive ? closeProject() : selectProject(index)}
                type="button"
              >
                <span>{project.title}</span>
              </button>

              <div
                aria-hidden={!isActive}
                className="drawer-record"
                id={`drawer-record-${slugs[index]}`}
              >
                <div className="drawer-record-meta">
                  <span>File {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
                  <span>{project.tags.replaceAll(',', ' /')}{project.year ? ` · ${project.year}` : ''}</span>
                </div>

                <div className="drawer-record-copy">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                </div>

                <div className="drawer-record-actions">
                  <a
                    href={isActive ? project.href : undefined}
                    target={isActive && opensInNewTab ? '_blank' : undefined}
                    rel={isActive && opensInNewTab ? 'noreferrer' : undefined}
                    tabIndex={isActive ? 0 : -1}
                  >
                    View project <span aria-hidden="true">↗</span>
                    <span className="visually-hidden">: {project.title}</span>
                  </a>
                  <span className="drawer-record-fact">{project.fact}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="drawer-face" aria-hidden="true">
        <div className="drawer-hardware">
          <i className="drawer-bolt drawer-bolt--left" />
          <span className="drawer-label">{String(projects.length).padStart(2, '0')} projects</span>
          <i className="drawer-bolt drawer-bolt--right" />
          <b className="drawer-pull" />
        </div>
      </div>
    </div>
  );
}
