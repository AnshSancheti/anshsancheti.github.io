import React, { useEffect, useMemo, useRef, useState } from 'react';
import cabinetClosed from './assets/index-cabinet-closed-transparent.png';
import cabinetEmpty from './assets/index-cabinet-empty-v6.png';
import cabinetForeground from './assets/index-cabinet-foreground-v6.png';
import recordLeft from './assets/index-cabinet-record-v5.png';
import recordCenter from './assets/index-cabinet-record-center-v5.png';
import recordRight from './assets/index-cabinet-record-right-v5.png';

type Project = {
  title: string;
  year?: string;
  tags: string;
  description?: string;
  href: string;
  newTab?: boolean;
};

type ProjectDrawerProps = {
  projects: Project[];
};

type DrawerPhase = 'closed' | 'retrieving' | 'open' | 'returning';

const RETURN_DURATION = 500;
const RETRIEVE_DURATION = 720;
const PASS_STACK_DURATION = 350;
const ENTER_SLOT_DURATION = 350;
// Eleven real files, visually grouped into the four calm depth bands of the
// reference cabinet. Files within a band remain independent layers; removing
// one advances the following files into its exact slot.
const STACK_SLOTS = [66, 66.9, 67.8, 78.5, 79.4, 80.3, 88.5, 89.4, 90.3, 97, 97.9];
const MOBILE_STACK_SLOTS = [51, 52.4, 53.8, 65, 66.4, 67.8, 79, 80.4, 81.8, 93, 94.4];

const slugify = (title: string) => title
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/(^-|-$)/g, '');

const recordAssets = [recordLeft, recordCenter, recordRight];

const CLOSED_TAB_SLOTS = [
  [9.5, 36.5, 25.5], [35.2, 36.5, 29.6], [65.1, 36.5, 25.3],
  [9.0, 45.0, 25.8], [35.0, 45.0, 29.8], [65.0, 45.0, 26.0],
  [8.1, 53.5, 27.0], [35.1, 53.5, 29.7], [65.0, 53.5, 27.0],
  [7.5, 62.2, 35.0], [42.7, 62.2, 31.5],
];

export default function ProjectDrawer({ projects }: ProjectDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const returnTimerRef = useRef<number | null>(null);
  const retrieveTimerRef = useRef<number | null>(null);
  const depthTimerRef = useRef<number | null>(null);
  const pendingIndexRef = useRef<number | null>(null);
  const slugs = useMemo(() => projects.map((project) => slugify(project.title)), [projects]);
  const initialIndex = slugs.indexOf(window.location.hash.slice(1));
  const [activeIndex, setActiveIndex] = useState<number | null>(
    initialIndex >= 0 ? initialIndex : null,
  );
  const [returningIndex, setReturningIndex] = useState<number | null>(null);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const [tuckedIndex, setTuckedIndex] = useState<number | null>(
    initialIndex >= 0 ? initialIndex : null,
  );
  const [phase, setPhase] = useState<DrawerPhase>(initialIndex >= 0 ? 'open' : 'closed');
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;

  const clearTimers = () => {
    if (returnTimerRef.current !== null) window.clearTimeout(returnTimerRef.current);
    if (retrieveTimerRef.current !== null) window.clearTimeout(retrieveTimerRef.current);
    if (depthTimerRef.current !== null) window.clearTimeout(depthTimerRef.current);
    returnTimerRef.current = null;
    retrieveTimerRef.current = null;
    depthTimerRef.current = null;
  };

  useEffect(() => () => clearTimers(), []);

  const writeHash = (index: number | null) => {
    const suffix = index === null ? '' : `#${slugs[index]}`;
    window.history.replaceState(
      {},
      '',
      `${window.location.pathname}${window.location.search}${suffix}`,
    );
  };

  const beginRetrieve = (index: number) => {
    setReturningIndex(null);
    setPendingIndex(null);
    pendingIndexRef.current = null;
    setActiveIndex(index);
    setPhase('retrieving');
    setTuckedIndex(null);

    if (prefersReducedMotion) {
      setTuckedIndex(index);
      setPhase('open');
      return;
    }

    depthTimerRef.current = window.setTimeout(() => {
      setTuckedIndex(index);
      depthTimerRef.current = null;
    }, PASS_STACK_DURATION);

    retrieveTimerRef.current = window.setTimeout(() => {
      setPhase('open');
      retrieveTimerRef.current = null;
    }, RETRIEVE_DURATION);
  };

  const beginReturn = (nextIndex: number | null) => {
    if (activeIndex === null) return;
    if (retrieveTimerRef.current !== null) window.clearTimeout(retrieveTimerRef.current);
    if (depthTimerRef.current !== null) window.clearTimeout(depthTimerRef.current);
    retrieveTimerRef.current = null;
    depthTimerRef.current = null;

    if (prefersReducedMotion) {
      pendingIndexRef.current = null;
      setPendingIndex(null);
      setReturningIndex(null);
      setActiveIndex(null);
      setTuckedIndex(null);
      setPhase('closed');
      if (nextIndex !== null) beginRetrieve(nextIndex);
      return;
    }
    pendingIndexRef.current = nextIndex;
    setPendingIndex(nextIndex);
    setReturningIndex(activeIndex);
    setActiveIndex(null);
    setPhase('returning');

    depthTimerRef.current = window.setTimeout(() => {
      setTuckedIndex(null);
      depthTimerRef.current = null;
    }, ENTER_SLOT_DURATION);

    returnTimerRef.current = window.setTimeout(() => {
      const queuedIndex = pendingIndexRef.current;
      setReturningIndex(null);
      setTuckedIndex(null);
      returnTimerRef.current = null;

      if (queuedIndex === null) {
        setPendingIndex(null);
        setPhase('closed');
        return;
      }

      beginRetrieve(queuedIndex);
    }, RETURN_DURATION);
  };

  useEffect(() => {
    const syncSelectionFromHash = () => {
      clearTimers();
      const index = slugs.indexOf(window.location.hash.slice(1));
      pendingIndexRef.current = null;
      setPendingIndex(null);
      setReturningIndex(null);
      setActiveIndex(index >= 0 ? index : null);
      setTuckedIndex(index >= 0 ? index : null);
      setPhase(index >= 0 ? 'open' : 'closed');
    };

    window.addEventListener('hashchange', syncSelectionFromHash);
    return () => window.removeEventListener('hashchange', syncSelectionFromHash);
  }, [slugs]);

  const selectProject = (index: number) => {
    writeHash(index);

    if (returningIndex !== null) {
      pendingIndexRef.current = index;
      setPendingIndex(index);
      return;
    }

    if (activeIndex === index) {
      writeHash(null);
      beginReturn(null);
      return;
    }

    if (activeIndex !== null) {
      beginReturn(index);
      return;
    }

    beginRetrieve(index);
  };

  const closeProject = () => {
    writeHash(null);

    if (returningIndex !== null) {
      pendingIndexRef.current = null;
      setPendingIndex(null);
      return;
    }

    if (activeIndex !== null) beginReturn(null);
  };

  const focusProject = (index: number) => {
    drawerRef.current
      ?.querySelector<HTMLButtonElement>(`[data-project="${slugs[index]}"]`)
      ?.focus();
  };

  const moveSelection = (direction: number) => {
    const currentIndex = pendingIndex ?? activeIndex ?? returningIndex;
    const nextIndex = currentIndex === null
      ? direction > 0 ? 0 : projects.length - 1
      : (currentIndex + direction + projects.length) % projects.length;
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
    if (event.key === 'Escape' && (activeIndex !== null || returningIndex !== null)) {
      event.preventDefault();
      closeProject();
    }
  };

  const stackGapIndex = activeIndex;

  return (
    <div
      className="project-drawer project-drawer--individual-files"
      data-open={activeIndex !== null}
      data-phase={phase}
      data-testid="project-drawer"
      onKeyDown={handleKeyDown}
      ref={drawerRef}
    >
      <img alt="" aria-hidden="true" className="drawer-cabinet drawer-cabinet--empty" src={cabinetEmpty} />

      <img alt="" aria-hidden="true" className="drawer-cabinet drawer-cabinet--closed" src={cabinetClosed} />

      <div
        aria-hidden={phase !== 'closed'}
        aria-label="Project files"
        className="drawer-closed-tabs"
      >
        {projects.map((project, index) => {
          const [left, top, width] = CLOSED_TAB_SLOTS[index];
          const style = {
            '--closed-tab-left': `${left}%`,
            '--closed-tab-top': `${top}%`,
            '--closed-tab-width': `${width}%`,
          } as React.CSSProperties;

          return (
            <button
              aria-label={project.title}
              className="drawer-closed-tab"
              data-project={slugs[index]}
              key={project.title}
              onClick={() => selectProject(index)}
              style={style}
              tabIndex={phase === 'closed' ? 0 : -1}
              type="button"
            >
              {project.title}
            </button>
          );
        })}
      </div>

      <div aria-hidden={phase === 'closed'} className="drawer-file-stack">
        {projects.map((project, index) => {
          const isActive = activeIndex === index;
          const isReturning = returningIndex === index;
          const isPending = pendingIndex === index;
          const isTucked = tuckedIndex === index;
          const stackIndex = stackGapIndex !== null && index > stackGapIndex ? index - 1 : index;
          const stackTransform = STACK_SLOTS[stackIndex] ?? STACK_SLOTS[STACK_SLOTS.length - 1];
          const mobileStackTransform = MOBILE_STACK_SLOTS[stackIndex]
            ?? MOBILE_STACK_SLOTS[MOBILE_STACK_SLOTS.length - 1];
          const opensInNewTab = project.href.startsWith('http') || project.newTab;
          const tabPosition = index % 3 === 0 ? 'left' : index % 3 === 1 ? 'center' : 'right';
          const style = {
            '--file-stack-transform': `${stackTransform}%`,
            '--file-mobile-stack-transform': `${mobileStackTransform}%`,
            '--file-z': isTucked ? 1 : 2 + stackIndex,
          } as React.CSSProperties;

          return (
            <article
              className={`drawer-file-layer${isActive ? ' is-active' : ''}${isReturning ? ' is-returning' : ''}${isPending ? ' is-pending' : ''}${isTucked ? ' is-tucked' : ''}`}
              data-record-project={slugs[index]}
              data-stack-index={stackIndex}
              key={project.title}
              style={style}
            >
              <img alt="" aria-hidden="true" className="drawer-file-sheet" src={recordAssets[index % 3]} />

              <button
                aria-label={project.title}
                aria-expanded={isActive}
                className={`drawer-file-tab drawer-file-tab--${tabPosition}`}
                data-project={slugs[index]}
                onClick={() => selectProject(index)}
                tabIndex={phase === 'closed' ? -1 : 0}
                type="button"
              >
                <span aria-hidden="true">{project.title}</span>
              </button>

              {(isActive || isReturning) && (
                <div
                  aria-labelledby={`drawer-record-title-${slugs[index]}`}
                  aria-hidden={isReturning}
                  className="drawer-file-content"
                  id={`drawer-record-${slugs[index]}`}
                  role="region"
                >
                  <div className="drawer-file-meta">
                    <span>File {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
                    <span>{project.tags.replace(/,\s*/g, ' · ')} · {project.year ?? 'ongoing'}</span>
                  </div>

                  <div className="drawer-file-copy">
                    <h3 id={`drawer-record-title-${slugs[index]}`}>{project.title}</h3>
                    {project.description && <p>{project.description}</p>}
                  </div>

                  <a
                    className="drawer-file-link"
                    href={project.href}
                    rel={opensInNewTab ? 'noreferrer' : undefined}
                    tabIndex={phase === 'open' && isActive ? 0 : -1}
                    target={opensInNewTab ? '_blank' : undefined}
                  >
                    View project <span aria-hidden="true">↗</span>
                    <span className="visually-hidden"> {project.title}</span>
                  </a>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <img alt="" aria-hidden="true" className="drawer-cabinet drawer-cabinet--foreground" src={cabinetForeground} />
      <span className="drawer-label" aria-hidden="true">
        {String(projects.length).padStart(2, '0')} projects
      </span>
    </div>
  );
}
