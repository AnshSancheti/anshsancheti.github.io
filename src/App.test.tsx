import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  window.history.pushState({}, '', '/');
});

test('renders the portfolio homepage', () => {
  jest.useFakeTimers();
  render(<App />);

  expect(
    screen.getByRole('heading', { name: 'Selected work' })
  ).toBeInTheDocument();
  expect(screen.getByText('11 projects')).toBeInTheDocument();
  expect(screen.queryByText('Artificial Taste')).not.toBeInTheDocument();
  expect(
    within(screen.getByRole('navigation')).queryByRole('link', { name: 'Email' })
  ).not.toBeInTheDocument();
  expect(
    screen.queryByText('Some projects take a few seconds to wake up.')
  ).not.toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /.+/ })).toHaveLength(11);

  fireEvent.click(screen.getByRole('button', { name: /Rendezvous/ }));
  act(() => jest.advanceTimersByTime(720));
  expect(screen.getByText('Two agents navigate New York through Street View, communicating only in drawings.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /View project.*Rendezvous/ }))
    .toHaveAttribute('href', 'https://claude-explores-earth.fly.dev/');

  fireEvent.click(screen.getByRole('button', { name: /Endless Autumn/ }));
  act(() => jest.advanceTimersByTime(1220));
  expect(screen.getByRole('link', { name: /View project.*Endless Autumn/ }))
    .toHaveAttribute('href', '/endless-autumn/');

  fireEvent.click(screen.getByRole('button', { name: /Open Door Policy/ }));
  act(() => jest.advanceTimersByTime(1220));
  expect(screen.getByRole('link', { name: /View project.*Open Door Policy/ }))
    .toHaveAttribute('href', '/door/');

  fireEvent.click(screen.getByRole('button', { name: /Poll Position/ }));
  act(() => jest.advanceTimersByTime(1220));
  expect(screen.getByRole('link', { name: /View project.*Poll Position/ }))
    .toHaveAttribute('href', '/us-voter-turnout/');
  jest.useRealTimers();
});

test('browses and closes project files from the keyboard', () => {
  jest.useFakeTimers();
  render(<App />);
  const drawer = screen.getByTestId('project-drawer');

  fireEvent.keyDown(drawer, { key: 'ArrowDown' });
  expect(drawer).toHaveAttribute('data-open', 'true');
  expect(window.location.hash).toBe('#reddit-atlas');
  act(() => jest.advanceTimersByTime(720));
  expect(screen.getByText(/Every Reddit post and comment/)).toBeInTheDocument();

  fireEvent.keyDown(drawer, { key: 'ArrowRight' });
  expect(window.location.hash).toBe('#new-new-york');
  act(() => jest.advanceTimersByTime(1220));
  expect(screen.getByText('Weekly updating map of new and closing restaurants in NYC')).toBeInTheDocument();

  fireEvent.keyDown(drawer, { key: 'End' });
  expect(window.location.hash).toBe('#poll-position');

  fireEvent.keyDown(drawer, { key: 'Escape' });
  expect(drawer).toHaveAttribute('data-open', 'false');
  expect(window.location.hash).toBe('');
  act(() => jest.runOnlyPendingTimers());
  jest.useRealTimers();
});

test('returns the current physical file before settling the next selection', () => {
  jest.useFakeTimers();
  const { container } = render(<App />);

  fireEvent.click(screen.getByRole('button', { name: /Open Door Policy/ }));
  fireEvent.click(screen.getByRole('button', { name: /New New York/ }));

  const outgoing = container.querySelector('[data-record-project="open-door-policy"]');
  const incoming = container.querySelector('[data-record-project="new-new-york"]');
  expect(outgoing).toHaveClass('is-returning');
  expect(incoming).toHaveClass('is-pending');
  expect(container.querySelectorAll('.drawer-file-layer')).toHaveLength(11);

  act(() => jest.advanceTimersByTime(500));
  expect(outgoing).not.toHaveClass('is-returning');
  expect(incoming).toHaveClass('is-active');
  act(() => jest.advanceTimersByTime(350));
  expect(incoming).toHaveClass('is-tucked');
  act(() => jest.advanceTimersByTime(370));
  expect(screen.getByTestId('project-drawer')).toHaveAttribute('data-phase', 'open');
  jest.useRealTimers();
});

test('settles project retrieval immediately when reduced motion is requested', () => {
  const originalMatchMedia = window.matchMedia;
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  const { container } = render(<App />);
  const drawer = screen.getByTestId('project-drawer');

  fireEvent.click(screen.getByRole('button', { name: 'Rendezvous' }));
  expect(drawer).toHaveAttribute('data-phase', 'open');
  expect(container.querySelector('[data-record-project="rendezvous"]'))
    .toHaveClass('is-active', 'is-tucked');

  fireEvent.click(screen.getByRole('button', { name: 'Endless Autumn' }));
  expect(drawer).toHaveAttribute('data-phase', 'open');
  expect(container.querySelector('[data-record-project="rendezvous"]'))
    .not.toHaveClass('is-active', 'is-tucked');
  expect(container.querySelector('[data-record-project="endless-autumn"]'))
    .toHaveClass('is-active', 'is-tucked');

  window.matchMedia = originalMatchMedia;
});

test('opens a project file from a shared hash URL', () => {
  window.history.pushState({}, '', '/#endless-autumn');
  render(<App />);

  expect(screen.getByTestId('project-drawer')).toHaveAttribute('data-open', 'true');
  expect(screen.getByText('digital senescence')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Endless Autumn/ })).toHaveAttribute(
    'aria-expanded',
    'true'
  );
});

test('renders Open Door Policy as a full-page experience', () => {
  window.history.pushState({}, '', '/door/');
  const { container } = render(<App />);

  expect(screen.getByTestId('endless-door')).toBeInTheDocument();
  expect(screen.queryByTestId('trifold-map')).not.toBeInTheDocument();
  expect(container.querySelectorAll('filter')).toHaveLength(0);
  expect(container.querySelectorAll('feTurbulence')).toHaveLength(0);
  expect(container.querySelectorAll('feDisplacementMap')).toHaveLength(0);
  const door = screen.getByRole('button', { name: /drag left to open/i });

  fireEvent.keyDown(door, { key: 'ArrowLeft' });
  expect(door).toHaveAttribute('data-transition-mode', 'opening');
});

test('keeps the objects URL as an alias to Open Door Policy', () => {
  window.history.pushState({}, '', '/objects/');
  render(<App />);

  expect(screen.getByTestId('endless-door')).toBeInTheDocument();
  expect(screen.queryByTestId('trifold-map')).not.toBeInTheDocument();
});

test('does not run an animation loop while Open Door Policy is idle', () => {
  const requestAnimationFrame = jest.spyOn(window, 'requestAnimationFrame');
  window.history.pushState({}, '', '/door/');

  render(<App />);

  expect(requestAnimationFrame).not.toHaveBeenCalled();
  requestAnimationFrame.mockRestore();
});

test('does not preview the door on hover', () => {
  window.history.pushState({}, '', '/door/');
  render(<App />);

  const door = screen.getByTestId('door-stage');
  const leaf = screen.getByTestId('door-leaf');
  const mouseEnter = new Event('pointerover', { bubbles: true });
  Object.defineProperty(mouseEnter, 'pointerType', { value: 'mouse' });
  fireEvent(door, mouseEnter);

  expect(door).not.toHaveClass('is-hover-preview');
  expect((leaf as HTMLElement).style.transform).toBe('');
});

test('finishes a door animation without leaving background frame work running', () => {
  const frames: FrameRequestCallback[] = [];
  const requestAnimationFrame = jest
    .spyOn(window, 'requestAnimationFrame')
    .mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
  window.history.pushState({}, '', '/door/');
  render(<App />);

  const door = screen.getByTestId('door-stage');
  const leaf = screen.getByTestId('door-leaf');
  fireEvent.keyDown(door, { key: 'ArrowLeft' });

  expect(frames).toHaveLength(1);
  act(() => frames.shift()?.(0));
  expect(frames).toHaveLength(1);
  act(() => frames.shift()?.(160));
  expect((leaf as HTMLElement).style.transform).toContain('rotateY(-11.25deg)');
  expect(frames).toHaveLength(1);
  act(() => frames.shift()?.(640));

  expect(door).toHaveAttribute('data-transition-mode', 'idle');
  expect(door).toHaveAttribute('data-opened-count', '1');
  expect((leaf as HTMLElement).style.transform).toContain('rotateY(-180deg)');
  expect(frames).toHaveLength(1);
  act(() => frames.shift()?.(656));

  expect((leaf as HTMLElement).style.transform).toBe('');
  expect(frames).toHaveLength(0);

  fireEvent.keyDown(door, { key: 'ArrowRight' });
  expect(frames).toHaveLength(1);
  act(() => frames.shift()?.(1000));
  act(() => frames.shift()?.(1160));
  expect((leaf as HTMLElement).style.transform).toContain('rotateY(-168.75deg)');
  act(() => frames.shift()?.(1640));

  expect(door).toHaveAttribute('data-transition-mode', 'idle');
  expect(door).toHaveAttribute('data-opened-count', '0');
  expect((leaf as HTMLElement).style.transform).toBe('');
  expect(frames).toHaveLength(0);
  requestAnimationFrame.mockRestore();
});

test('keeps the old door query as an alias to Open Door Policy', () => {
  window.history.pushState({}, '', '/?door');
  render(<App />);

  expect(screen.getByTestId('endless-door')).toBeInTheDocument();
  expect(screen.queryByTestId('trifold-map')).not.toBeInTheDocument();
});

test('renders the Now page as a concise prose update', () => {
  window.history.pushState({}, '', '/now/');
  render(<App />);

  const teleskope = screen.getByRole('link', { name: 'Teleskope' });
  expect(teleskope).toHaveAttribute('href', 'https://www.teleskope.ai/');
  expect(teleskope.querySelector('strong')).not.toBeNull();
  expect(screen.queryByText('Artificial Taste')).not.toBeInTheDocument();
  expect(screen.queryByText('ForecastBench')).not.toBeInTheDocument();
  expect(screen.queryByText('This site')).not.toBeInTheDocument();
});

test('leaves a dragged door where it was released until it is 90% of the way to either end', () => {
  // jsdom has no PointerEvent; a MouseEvent subclass gives the handlers button and clientX.
  class TestPointerEvent extends MouseEvent {
    pointerId: number;
    pointerType: string;

    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 0;
      this.pointerType = init.pointerType ?? 'mouse';
    }
  }
  const originalPointerEvent = window.PointerEvent;
  (window as any).PointerEvent = TestPointerEvent;

  const frames: FrameRequestCallback[] = [];
  const requestAnimationFrame = jest
    .spyOn(window, 'requestAnimationFrame')
    .mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
  const originalCapture = {
    setPointerCapture: HTMLElement.prototype.setPointerCapture,
    releasePointerCapture: HTMLElement.prototype.releasePointerCapture,
    hasPointerCapture: HTMLElement.prototype.hasPointerCapture,
  };
  HTMLElement.prototype.setPointerCapture = jest.fn();
  HTMLElement.prototype.releasePointerCapture = jest.fn();
  HTMLElement.prototype.hasPointerCapture = jest.fn(() => false);

  window.history.pushState({}, '', '/door/');
  render(<App />);
  const door = screen.getByTestId('door-stage');
  const leaf = screen.getByTestId('door-leaf') as HTMLElement;
  const leafAngle = () => -Number(/rotateY\((-?[\d.]+)deg\)/.exec(leaf.style.transform)?.[1] ?? 0);

  // Pixels for a fraction of the 180 degree swing at 0.38 degrees per pixel.
  const dragFor = (fraction: number) => Math.round((180 * fraction) / 0.38);
  let clock = 0;
  const runFrames = () => {
    while (frames.length > 0) {
      const frame = frames.shift();
      clock += 10_000;
      const now = clock;
      act(() => frame?.(now));
    }
  };
  // Positive pixels pull the door open (leftwards); negative push it shut.
  const dragAndRelease = (pixels: number) => {
    const startX = 600;
    const nudge = pixels > 0 ? -6 : 6;
    fireEvent.pointerDown(door, { pointerId: 1, button: 0, clientX: startX, clientY: 300 });
    fireEvent.pointerMove(door, { pointerId: 1, clientX: startX + nudge, clientY: 300 });
    fireEvent.pointerMove(door, { pointerId: 1, clientX: startX + nudge - pixels, clientY: 300 });
    fireEvent.pointerUp(door, { pointerId: 1, clientX: startX + nudge - pixels, clientY: 300 });
    runFrames();
  };

  // A plain click no longer swings the door.
  fireEvent.pointerDown(door, { pointerId: 1, button: 0, clientX: 600, clientY: 300 });
  fireEvent.pointerUp(door, { pointerId: 1, clientX: 600, clientY: 300 });
  runFrames();
  expect(door).toHaveAttribute('data-opened-count', '0');
  expect(door).toHaveAttribute('data-transition-mode', 'idle');

  // Pulled 60% open and let go: it rests there.
  dragAndRelease(dragFor(0.6));
  expect(door).toHaveAttribute('data-opened-count', '0');
  expect(door).toHaveAttribute('data-transition-mode', 'opening');
  expect(leafAngle()).toBeCloseTo(108, 0);

  // Pulled a further 35% (to 95%): it finishes opening on its own.
  dragAndRelease(dragFor(0.35));
  expect(door).toHaveAttribute('data-opened-count', '1');
  expect(door).toHaveAttribute('data-transition-mode', 'idle');

  // Pushed 50% shut and let go: it rests there.
  dragAndRelease(-dragFor(0.5));
  expect(door).toHaveAttribute('data-opened-count', '1');
  expect(door).toHaveAttribute('data-transition-mode', 'closing');
  expect(leafAngle()).toBeCloseTo(90, 0);

  // Pushed a further 45% (to 5% open): it finishes closing on its own.
  dragAndRelease(-dragFor(0.45));
  expect(door).toHaveAttribute('data-opened-count', '0');
  expect(door).toHaveAttribute('data-transition-mode', 'idle');

  Object.assign(HTMLElement.prototype, originalCapture);
  (window as any).PointerEvent = originalPointerEvent;
  requestAnimationFrame.mockRestore();
});
