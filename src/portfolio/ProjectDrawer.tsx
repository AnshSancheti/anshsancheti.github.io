import React, { useEffect, useMemo, useRef, useState } from 'react';
import cabinetClosed from './assets/index-cabinet-closed-transparent.png';
import cabinetStackOpen from './assets/index-cabinet-stack-open-v4.png';
import recordLeft from './assets/index-cabinet-record-v5.png';
import recordCenter from './assets/index-cabinet-record-center-v5.png';
import recordRight from './assets/index-cabinet-record-right-v5.png';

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

type RecordMotion = 'incoming' | 'outgoing' | 'settled';

const RETURN_DURATION = 420;
const RETRIEVE_DURATION = 720;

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

const recordAssets = [recordLeft, recordCenter, recordRight];

export default function ProjectDrawer({ projects }: ProjectDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const settleTimerRef = useRef<number | null>(null);
  const slugs = useMemo(() => projects.map((project) => slugify(project.title)), [projects]);
  const initialIndex = slugs.indexOf(window.location.hash.slice(1));
  const [activeIndex, setActiveIndex] = useState<number | null>(
    initialIndex >= 0 ? initialIndex : null,
  );
  const [outgoingIndex, setOutgoingIndex] = useState<number | null>(null);
  const [motionKey, setMotionKey] = useState(0);
  const [animateIncoming, setAnimateIncoming] = useState(false);

  const clearSettleTimer = () => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  };

  useEffect(() => () => clearSettleTimer(), []);

  useEffect(() => {
    const syncSelectionFromHash = () => {
      clearSettleTimer();
      const index = slugs.indexOf(window.location.hash.slice(1));
      setOutgoingIndex(null);
      setActiveIndex(index >= 0 ? index : null);
      setAnimateIncoming(false);
    };

    window.addEventListener('hashchange', syncSelectionFromHash);
    return () => window.removeEventListener('hashchange', syncSelectionFromHash);
  }, [slugs]);

  const selectProject = (index: number) => {
    clearSettleTimer();
    const previousIndex = activeIndex;

    setOutgoingIndex(previousIndex !== null && previousIndex !== index ? previousIndex : null);
    setActiveIndex(index);
    setAnimateIncoming(true);
    setMotionKey((key) => key + 1);
    window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}#${slugs[index]}`);

    if (previousIndex !== null && previousIndex !== index) {
      settleTimerRef.current = window.setTimeout(() => {
        setOutgoingIndex(null);
        settleTimerRef.current = null;
      }, RETRIEVE_DURATION + 220);
    }
  };

  const closeProject = () => {
    clearSettleTimer();
    setOutgoingIndex(activeIndex);
    setActiveIndex(null);
    setAnimateIncoming(false);
    window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}`);

    settleTimerRef.current = window.setTimeout(() => {
      setOutgoingIndex(null);
      settleTimerRef.current = null;
    }, RETURN_DURATION + 80);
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

  const renderRecord = (index: number, motion: RecordMotion, key: string) => {
    const project = projects[index];
    const slot = tabSlots[index];
    const travel = slot[1] / 0.7;
    const opensInNewTab = project.href.startsWith('http') || project.newTab;
    const style = {
      '--record-travel': `${travel}%`,
      '--record-delay': motion === 'incoming' && outgoingIndex !== null ? '220ms' : '0ms',
    } as React.CSSProperties;

    return (
      <article
        aria-hidden={motion === 'outgoing'}
        className={`drawer-record drawer-record--${motion}`}
        data-record-project={slugs[index]}
        id={motion === 'outgoing' ? undefined : 'drawer-active-record'}
        key={key}
        style={style}
      >
        <img
          alt=""
          aria-hidden="true"
          className="drawer-record-sheet"
          src={recordAssets[index % 3]}
        />
        <div className="drawer-record-content">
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
              href={project.href}
              target={opensInNewTab ? '_blank' : undefined}
              rel={opensInNewTab ? 'noreferrer' : undefined}
              tabIndex={motion === 'outgoing' ? -1 : 0}
            >
              View project <span aria-hidden="true">↗</span>
              <span className="visually-hidden">: {project.title}</span>
            </a>
            <span className="drawer-record-fact">{project.fact}</span>
          </div>
        </div>
      </article>
    );
  };

  const cabinetExpanded = activeIndex !== null || outgoingIndex !== null;

  return (
    <div
      className="project-drawer"
      data-cabinet-open={cabinetExpanded}
      data-open={activeIndex !== null}
      data-testid="project-drawer"
      onKeyDown={handleKeyDown}
      ref={drawerRef}
    >
      {outgoingIndex !== null && renderRecord(
        outgoingIndex,
        'outgoing',
        `outgoing-${outgoingIndex}-${motionKey}`,
      )}
      {activeIndex !== null && renderRecord(
        activeIndex,
        animateIncoming ? 'incoming' : 'settled',
        `active-${activeIndex}-${motionKey}`,
      )}

      <div className="drawer-visuals" aria-hidden="true">
        <img alt="" className="drawer-visual drawer-visual--closed" src={cabinetClosed} />
        <img alt="" className="drawer-visual drawer-visual--open" src={cabinetStackOpen} />
      </div>

      <div className="drawer-tabs" aria-label="Project files">
        {projects.map((project, index) => {
          const [left, top, closedTop, width] = tabSlots[index];
          const isActive = activeIndex === index;
          const isMoving = isActive || outgoingIndex === index;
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
              data-moving={isMoving}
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

      <span className="drawer-label" aria-hidden="true">
        {String(projects.length).padStart(2, '0')} projects
      </span>
    </div>
  );
}
