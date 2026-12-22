import {
  clamp,
  coverPose,
  isOffShelf,
  railTransform,
  rubber,
  spring,
  unrubber,
  type CoverPose,
} from './geometry';

export type CoverFlowValue = string | number;

export interface CoverFlowEntry {
  value: CoverFlowValue;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface CoverFlowState {
  /** Continuous index: 3.4 is 40% of the way from cover 3 to cover 4 */
  position: number;

  /** Covers per second */
  velocity: number;

  /** Index of the cover at the centre */
  activeIndex: number;

  /** `false` in the last call of a movement */
  moving: boolean;
}

export interface CoverFlowController {
  /** Goes to the next cover that is not disabled */
  next: () => void;

  /** Goes to the previous cover that is not disabled */
  previous: () => void;

  /** Goes to a cover by its value; an unknown or disabled one is ignored */
  scrollTo: (value: CoverFlowValue) => void;

  /** The continuous index of the shelf. Reading it never renders */
  getPosition: () => number;

  /** Calls the listener after every painted frame while the shelf moves and once at rest. Returns the unsubscribe */
  subscribe: (listener: (state: CoverFlowState) => void) => () => void;
}

export interface CoverFlowEngineOptions {
  /** Covers on each side of the centre, for the largest `visibleItems` */
  side: number;
  momentum: number;
  disabled: boolean;
  withWheel: boolean;
  onCommit: (value: CoverFlowValue) => void;
  onActive: (value: CoverFlowValue) => void;
}

const TAU = 0.36; // s: a flick at v covers/s is thrown v * TAU covers
const KAPPA = 1.6; // shape of the slowdown: 1 is pure friction, 2 coasts and then brakes
const W_STEP = 11; // 1/s: keys, clicks, the controller, a value set from outside
const W_SNAP = 12; // 1/s: a release with no throw, the end of a wheel gesture
const V_MAX = 28; // covers/s
const V_MIN = 0.35; // covers/s: below it a release has no throw
const EDGE_BUMP = 0.3; // covers: the most a throw passes an end
const DRAG_STEP = 0.6; // cover widths of travel for one cover
const SLOP = 6; // px: a press that travels less is a click
const STOPPED_MS = 40; // a pointer still for this long has no throw left
const WINDOW_MS = 80; // the velocity is measured over this long
const CATCH_V = 2; // covers/s: above it a press only stops the shelf
const CLICK_MS = 350; // the click a drag leaves behind comes within this long
const WHEEL_IDLE_MS = 90;
const WHEEL_TAIL_PX = 3;
const FAR = 20; // covers: a longer trip starts this far from its target
const LAND = 0.02; // covers from the target: landed, a gesture commits
const LAND_V = 0.3;
const EPS = 0.002;
const EPS_V = 0.02;

const INTERACTIVE = [
  'a[href]',
  'button',
  'input',
  'textarea',
  'select',
  'label',
  'video[controls]',
  'audio[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="button"]',
  '[role="slider"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[data-no-drag]',
].join(',');

/**
 * When a move reports its cover: at once (a key, a click, the controller), on landing (a gesture
 * the hand can still catch), or never (a value that came from outside).
 */
type Commit = 'now' | 'landing' | 'never';

interface Move {
  to: number;
  stiffness: number;
  offset: number;
  velocity: number;
  start: number;
  commit: Commit;
  landed: boolean;
}

interface Drag {
  id: number;
  x: number;
  raw: number;
  sign: number;
  step: number;
  started: boolean;
  caught: boolean;
  points: [time: number, position: number][];
}

const now = () => performance.now();

const sameEntries = (a: CoverFlowEntry[], b: CoverFlowEntry[]) =>
  a.length === b.length &&
  a.every((entry, i) => entry.value === b[i].value && !entry.disabled === !b[i].disabled);

export const indexOfValue = (entries: CoverFlowEntry[], value: CoverFlowValue | null) =>
  entries.findIndex((entry) => entry.value === value);

/** The cover to choose when the one at `index` cannot be: that place first, then its neighbours. */
export function nearestEnabled(entries: CoverFlowEntry[], index: number, direction = 1) {
  const last = Math.max(0, entries.length - 1);
  const from = clamp(Math.round(index), 0, last);
  for (let k = 0; k <= last; k++) {
    for (const at of [from + k * direction, from - k * direction]) {
      if (entries[at] && !entries[at].disabled) {
        return at;
      }
    }
  }
  return from;
}

function capture(element: HTMLElement | null, pointerId: number) {
  try {
    element?.setPointerCapture(pointerId);
  } catch {
    // The pointer is already gone.
  }
}

/**
 * The shelf's position, its motion and its input. It knows nothing of React: it writes the poses
 * on the elements it is given, and nothing runs while the shelf is at rest.
 */
export class CoverFlowEngine implements CoverFlowController {
  private entries: CoverFlowEntry[] = [];
  private options: CoverFlowEngineOptions = {
    side: 4,
    momentum: 1,
    disabled: false,
    withWheel: true,
    onCommit: () => {},
    onActive: () => {},
  };

  private position = 0;
  private painted = 0;
  private velocity = 0;
  private move: Move | null = null;
  private frame = 0;

  private drag: Drag | null = null;
  private scrub: { grip: number } | null = null;
  private clickUntil = 0;
  private wheel = { time: -Infinity, average: 0, peak: 0, tail: false, timer: 0 };
  private lastFade = -Infinity;

  private stage: HTMLElement | null = null;
  private stageListeners: AbortController | null = null;
  private motionQuery: MediaQueryList | null = null;
  private scrubber: HTMLElement | null = null;
  private rail: HTMLElement | null = null;
  private thumb: HTMLElement | null = null;
  private elements = new Map<CoverFlowValue, HTMLElement>();
  private values = new WeakMap<Element, CoverFlowValue>();
  private poses = new WeakMap<Element, CoverPose>();
  private shown: [number, number] = [0, -1];

  private active = -1;
  private activeValue: CoverFlowValue | null = null;
  private activeElement: HTMLElement | null = null;

  /** The owner's value: what the shelf shows when nobody touches it */
  private value: CoverFlowValue | null = null;
  /** The last value reported, until another one comes from outside */
  private reported: CoverFlowValue | null = null;
  /** A value was reported and the owner has not answered yet */
  private waiting = false;
  /** No position to keep: the next value is taken without moving */
  private fresh = true;

  private listeners = new Set<(state: CoverFlowState) => void>();

  // --- The controller ---------------------------------------------------------------------------

  next = () => this.step(1);

  previous = () => this.step(-1);

  scrollTo = (value: CoverFlowValue) => {
    const index = this.indexOf(value);
    if (this.isEnabled(index)) {
      this.goTo(index);
    }
  };

  getPosition = () => this.painted;

  subscribe = (listener: (state: CoverFlowState) => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // --- What the component uses ------------------------------------------------------------------

  getActiveIndex = () => this.active;

  /** Before mount: the first render, on the server too, draws the shelf already in place. */
  prepare(entries: CoverFlowEntry[], start: number) {
    if (this.stage) {
      return;
    }
    this.entries = entries;
    this.position = start;
    this.painted = start;
    this.active = entries.length ? start : -1;
    this.activeValue = entries[start]?.value ?? null;
    this.fresh = true;
  }

  attach(stage: HTMLElement) {
    if (this.stage && this.stage !== stage && process.env.NODE_ENV !== 'production') {
      // oxlint-disable-next-line no-console
      console.warn(
        '[@gfazioli/mantine-cover-flow] One controller drives one CoverFlow: call useCoverFlow() once per shelf.'
      );
    }
    this.stageListeners?.abort();
    this.stage = stage;
    this.motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null;
    this.stageListeners = new AbortController();
    const { signal } = this.stageListeners;

    stage.addEventListener('pointerdown', this.onPointerDown, { signal });
    stage.addEventListener('click', this.onClick, { signal, capture: true });
    stage.addEventListener('dragstart', this.onNativeDrag, { signal });
    stage.addEventListener('keydown', this.onKeyDown, { signal });
    stage.addEventListener('focusin', this.onFocusIn, { signal });
    stage.addEventListener('wheel', this.onWheel, { signal, passive: false });
    // The press is followed on the document: before the slop nothing is captured, and a mouse
    // released outside the stage would leave the drag open.
    document.addEventListener('pointermove', this.onPointerMove, { signal });
    document.addEventListener('pointerup', this.onPointerEnd, { signal });
    document.addEventListener('pointercancel', this.onPointerEnd, { signal });
    document.addEventListener('visibilitychange', this.onVisibility, { signal });
  }

  detach(stage: HTMLElement) {
    if (this.stage !== stage) {
      return;
    }
    this.stageListeners?.abort();
    this.stageListeners = null;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (this.move) {
      this.position = this.move.to;
    }
    this.cancel();
    this.waiting = false;
    this.fresh = true;
    this.stage = null;
  }

  register(value: CoverFlowValue, element: HTMLElement) {
    this.elements.set(value, element);
    this.values.set(element, value);
    this.poses.delete(element);
    // A cover mounted on its own, by a wrapper's state: the shelf will not render for it.
    const index = this.indexOf(value);
    if (this.stage && index >= 0) {
      this.pose(element, index);
      if (index === this.active) {
        this.markActive(element);
      }
    }
    return () => {
      if (this.elements.get(value) === element) {
        this.elements.delete(value);
      }
    };
  }

  attachScrubber(scrubber: HTMLElement, rail: HTMLElement, thumb: HTMLElement) {
    const listeners = new AbortController();
    const { signal } = listeners;
    this.scrubber = scrubber;
    this.rail = rail;
    this.thumb = thumb;
    scrubber.addEventListener('pointerdown', this.onScrubStart, { signal });
    scrubber.addEventListener('pointermove', this.onScrubMove, { signal });
    scrubber.addEventListener('pointerup', this.onScrubEnd, { signal });
    scrubber.addEventListener('pointercancel', this.onScrubEnd, { signal });
    this.paintRail();
    return () => {
      listeners.abort();
      if (this.scrubber === scrubber) {
        this.scrubber = null;
        this.rail = null;
        this.thumb = null;
        this.scrub = null;
      }
    };
  }

  /** After every render of the component: its props, its covers and its value. */
  sync(options: CoverFlowEngineOptions, entries: CoverFlowEntry[], value: CoverFlowValue | null) {
    const sideChanged = options.side !== this.options.side;
    this.options = options;
    this.setEntries(entries);
    if (options.disabled) {
      this.dropGesture();
    }
    this.setValue(value);
    if (sideChanged) {
      this.paint(true);
    }
  }

  // --- Covers and value -------------------------------------------------------------------------

  private indexOf(value: CoverFlowValue | null) {
    return indexOfValue(this.entries, value);
  }

  private nearest(index: number, direction = 1) {
    return nearestEnabled(this.entries, index, direction);
  }

  /** Where the shelf rests: on its value, or on the first cover when nothing is chosen. */
  private get home() {
    return this.value === null && this.entries.length ? this.nearest(0) : this.indexOf(this.value);
  }

  private isEnabled(index: number) {
    const entry = this.entries[index];
    return !!entry && !entry.disabled;
  }

  private get last() {
    return this.entries.length - 1;
  }

  /** New covers: the one at the centre stays there, whatever was added or removed around it. */
  private setEntries(entries: CoverFlowEntry[]) {
    const previous = this.entries;
    this.entries = entries;
    if (sameEntries(previous, entries)) {
      return;
    }

    if (!previous.length || !entries.length) {
      this.cancel();
      this.position = 0;
      this.fresh = true;
      return;
    }

    if (this.move) {
      this.sample();
    }
    const centred = this.indexOf(previous[this.active]?.value ?? null);
    if (centred >= 0) {
      this.position += centred - this.active;
      if (this.drag) {
        this.drag.raw += centred - this.active;
      }
    } else {
      this.position = clamp(this.position, 0, this.last);
      if (!this.move && !this.drag && !this.scrub) {
        this.position = this.nearest(this.position);
      }
    }

    if (this.move) {
      const target = this.indexOf(previous[this.move.to]?.value ?? null);
      // A gesture has not chosen yet, so it cannot land on a cover disabled in the meantime.
      const landing = this.move.commit === 'landing';
      if (target >= 0 && (!landing || this.isEnabled(target))) {
        this.move.to = target;
      } else {
        this.move.to = this.nearest(target >= 0 ? target : this.move.to);
        if (landing && !this.isEnabled(this.move.to)) {
          this.move.commit = 'never';
        }
      }
      this.move.offset = this.position - this.move.to;
      this.move.velocity = this.velocity;
      this.move.start = now();
    }
    this.paint(true);
  }

  private setValue(value: CoverFlowValue | null) {
    const changed = value !== this.value;
    this.waiting = false;
    this.value = value;
    const { home } = this;

    if (this.fresh) {
      this.fresh = false;
      this.position = home >= 0 ? home : this.nearest(this.position);
      this.reported = null;
      this.paint(true);
      return;
    }

    if (this.drag?.started || this.scrub) {
      return;
    }

    if (changed) {
      // A late answer to an earlier report does not pull back a shelf thrown again since.
      const answered =
        value === this.reported && (this.move?.commit === 'landing' || !!this.wheel.timer);
      this.reported = null;
      if (!answered && home >= 0 && (this.move?.to ?? this.position) !== home) {
        this.endWheel();
        this.travel(home, 'never');
      }
      return;
    }
    this.goHome();
  }

  /** At rest on a cover the owner did not accept: back to the value. */
  private goHome() {
    const busy = this.move || this.drag || this.scrub || this.wheel.timer;
    const { home } = this;
    if (!busy && !this.waiting && home >= 0 && home !== this.position) {
      this.travel(home, 'never');
    }
  }

  private commit(index: number) {
    const value = this.entries[index]?.value;
    if (value === undefined || value === (this.waiting ? this.reported : this.value)) {
      return;
    }
    this.reported = value;
    this.waiting = true;
    this.options.onCommit(value);
  }

  // --- Output -----------------------------------------------------------------------------------

  private get reduced() {
    return !!this.motionQuery?.matches;
  }

  private pose(element: HTMLElement, index: number) {
    const distance = index - this.painted;
    const previous = this.poses.get(element);
    if (isOffShelf(distance, this.options.side)) {
      element.toggleAttribute('data-off', true);
      this.poses.delete(element);
      return;
    }
    const pose = coverPose(distance);
    if (!previous) {
      element.removeAttribute('data-off');
    }
    (Object.keys(pose) as (keyof CoverPose)[]).forEach((key) => {
      if (!previous || previous[key] !== pose[key]) {
        element.style[key] = pose[key];
      }
    });
    this.poses.set(element, pose);
  }

  private markActive(element: HTMLElement | null) {
    if (element === this.activeElement) {
      return;
    }
    this.activeElement?.removeAttribute('data-active');
    element?.setAttribute('data-active', '');
    this.activeElement = element;
  }

  private paintRail() {
    if (this.rail) {
      this.rail.style.transform = railTransform(this.painted, this.entries.length);
    }
  }

  private paint(all = false) {
    const count = this.entries.length;
    const { side } = this.options;
    this.painted =
      count && this.reduced ? clamp(Math.round(this.position), 0, this.last) : this.position;

    const first = Math.max(0, Math.floor(this.painted - side - 1));
    const end = Math.min(this.last, Math.ceil(this.painted + side + 1));
    const from = all ? 0 : Math.min(first, this.shown[0]);
    const to = all ? this.last : Math.min(this.last, Math.max(end, this.shown[1]));
    for (let i = from; i <= to; i++) {
      const element = this.elements.get(this.entries[i].value);
      if (element) {
        this.pose(element, i);
      }
    }
    this.shown = [first, end];
    this.paintRail();
    this.setActive(count ? clamp(Math.round(this.painted), 0, this.last) : -1);

    const state: CoverFlowState = {
      position: this.painted,
      velocity: this.velocity,
      activeIndex: this.active,
      moving: !!(this.move || this.drag?.started || this.scrub || this.wheel.timer),
    };
    this.listeners.forEach((listener) => listener(state));
  }

  private setActive(index: number) {
    const value = this.entries[index]?.value ?? null;
    const changed = value !== this.activeValue;
    this.active = index;
    this.activeValue = value;
    this.markActive(value === null ? null : (this.elements.get(value) ?? null));

    if (changed && value !== null) {
      if (this.reduced) {
        this.fade();
      }
      this.options.onActive(value);
    }
  }

  /** Reduced motion: the cover is replaced at once, and a short fade says so. */
  private fade() {
    const time = now();
    if (time - this.lastFade > 200) {
      this.stage?.animate?.([{ opacity: 0.35 }, { opacity: 1 }], {
        duration: 160,
        easing: 'ease-out',
      });
    }
    this.lastFade = time;
  }

  // --- Motion -----------------------------------------------------------------------------------

  private sample() {
    if (this.move) {
      const { offset, velocity, stiffness, start, to } = this.move;
      const at = spring(offset, velocity, stiffness, Math.max(0, now() - start) / 1000);
      this.position = to + at.offset;
      this.velocity = at.velocity;
    }
  }

  private run(to: number, stiffness: number, velocity: number, commit: Commit) {
    this.move = null;
    if (this.reduced || document.hidden) {
      this.velocity = 0;
      this.position = to;
      this.paint();
      if (commit !== 'never') {
        this.commit(to);
      }
      this.rest();
      return;
    }

    // Into an end: slow enough to pass it by a little and no more.
    const limit = EDGE_BUMP * stiffness * Math.E;
    const start = clamp(
      velocity,
      to === 0 ? -limit : -Infinity,
      to === this.last ? limit : Infinity
    );
    this.move = {
      to,
      stiffness,
      offset: this.position - to,
      velocity: start,
      start: now(),
      commit,
      landed: false,
    };
    this.wake();
    if (commit === 'now') {
      this.commit(to);
    }
  }

  private travel(to: number, commit: Commit) {
    this.sample();
    const distance = to - this.position;
    if (Math.abs(distance) > FAR) {
      this.position = to - Math.sign(distance) * FAR;
      this.velocity = 0;
    }
    this.run(to, W_STEP, this.velocity, commit);
  }

  private wake() {
    this.stage?.setAttribute('data-moving', '');
    if (!this.frame) {
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  private tick = () => {
    this.frame = 0;
    const { move } = this;
    if (move) {
      this.sample();
      const away = Math.abs(this.position - move.to);
      if (away < EPS && Math.abs(this.velocity) < EPS_V) {
        this.position = move.to;
        this.velocity = 0;
        this.move = null;
      }
      if (!move.landed && away < LAND && Math.abs(this.velocity) < LAND_V) {
        move.landed = true;
        if (move.commit === 'landing') {
          this.commit(move.to);
        }
      }
    }
    this.paint();
    if (this.move) {
      this.frame ||= requestAnimationFrame(this.tick);
    } else {
      this.rest();
    }
  };

  private rest() {
    if (this.move || this.drag || this.scrub || this.wheel.timer) {
      return;
    }
    this.stage?.removeAttribute('data-moving');
    this.goHome();
  }

  /** Stops where the shelf is now. */
  private halt() {
    this.sample();
    this.move = null;
    this.velocity = 0;
  }

  private cancel() {
    this.move = null;
    this.velocity = 0;
    this.drag = null;
    this.scrub = null;
    this.endWheel();
    this.stage?.removeAttribute('data-dragging');
    this.stage?.removeAttribute('data-moving');
  }

  /** Disabled in the middle of a gesture, which has chosen nothing yet: back to the value. */
  private dropGesture() {
    const landing = this.move?.commit === 'landing';
    if (!this.drag && !this.scrub && !this.wheel.timer && !landing) {
      return;
    }
    this.drag = null;
    this.scrub = null;
    this.endWheel();
    this.stage?.removeAttribute('data-dragging');
    if (!this.move || landing) {
      const { home } = this;
      this.travel(home >= 0 ? home : this.nearest(this.position), 'never');
    }
  }

  private onVisibility = () => {
    const { move } = this;
    if (document.hidden && move) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.run(move.to, move.stiffness, 0, move.commit);
    }
  };

  // --- Destinations -----------------------------------------------------------------------------

  /** A destination that is certain: it is reported at once. */
  private goTo(index: number, direction = 0) {
    if (!this.stage || !this.entries.length || this.options.disabled) {
      return;
    }
    if (this.drag?.started || this.scrub) {
      return;
    }
    const to = this.nearest(index, direction || Math.sign(index - this.position) || 1);
    if (this.isEnabled(to)) {
      this.endWheel();
      this.travel(to, 'now');
    }
  }

  private get destination() {
    return Math.round(this.move ? this.move.to : this.position);
  }

  private step(direction: 1 | -1) {
    let index = this.destination + direction;
    while (this.entries[index]?.disabled) {
      index += direction;
    }
    if (this.entries[index]) {
      this.goTo(index, direction);
    }
  }

  /** The end of a gesture: thrown at `velocity`, it lands exactly on a cover and reports it there. */
  private release(velocity: number, direction = 1) {
    const thrown = Math.abs(velocity) < V_MIN ? 0 : clamp(velocity, -V_MAX, V_MAX);
    const to = this.nearest(
      this.position + thrown * TAU * this.options.momentum,
      Math.sign(thrown) || direction
    );
    const distance = to - this.position;
    const stiffness =
      distance * thrown > 0 ? clamp((KAPPA * thrown) / distance, KAPPA / TAU, W_SNAP) : W_SNAP;
    this.run(to, stiffness, thrown, this.isEnabled(to) ? 'landing' : 'never');
  }

  // --- Input ------------------------------------------------------------------------------------

  private get interactive() {
    return !this.options.disabled && this.entries.length > 0;
  }

  private get movable() {
    return this.interactive && this.entries.length > 1;
  }

  /** 1 when the next cover is on the right, -1 when it is on the left. */
  private get sign() {
    return this.stage && getComputedStyle(this.stage).direction === 'rtl' ? -1 : 1;
  }

  private get dragStep() {
    return (this.activeElement?.offsetWidth || 220) * DRAG_STEP;
  }

  private coverAt(target: EventTarget | null) {
    let element = target instanceof Element ? target : null;
    while (element && element !== this.stage) {
      const value = this.values.get(element);
      if (value !== undefined) {
        return { element, index: this.indexOf(value) };
      }
      element = element.parentElement;
    }
    return null;
  }

  private onPointerDown = (event: PointerEvent) => {
    this.clickUntil = 0;
    if (event.button || !event.isPrimary || !this.movable) {
      return;
    }
    const cover = this.coverAt(event.target);
    const control = (event.target as Element).closest(INTERACTIVE);
    if (cover && control && control !== cover.element && cover.element.contains(control)) {
      return;
    }
    this.sample();
    this.endWheel();
    const caught = Math.abs(this.velocity) > CATCH_V;
    if (caught) {
      this.halt();
    }
    this.drag = {
      id: event.pointerId,
      x: event.clientX,
      raw: 0,
      sign: this.sign,
      step: this.dragStep,
      started: false,
      caught,
      points: [],
    };
  };

  private onPointerMove = (event: PointerEvent) => {
    const { drag } = this;
    if (!drag || event.pointerId !== drag.id) {
      return;
    }
    if (!drag.started) {
      if (Math.abs(event.clientX - drag.x) < SLOP) {
        return;
      }
      this.halt();
      drag.started = true;
      drag.x = event.clientX;
      drag.raw = this.unrubbed();
      this.stage?.setAttribute('data-dragging', '');
      // Only now: captured at the press, the click would go to the stage and not to the cover.
      capture(this.stage, drag.id);
    }
    const raw = drag.raw - (drag.sign * (event.clientX - drag.x)) / drag.step;
    if (raw < 0) {
      this.position = -rubber(-raw);
    } else if (raw > this.last) {
      this.position = this.last + rubber(raw - this.last);
    } else {
      this.position = raw;
    }
    const time = now();
    drag.points.push([time, this.position]);
    while (drag.points.length > 2 && time - drag.points[0][0] > WINDOW_MS) {
      drag.points.shift();
    }
    this.wake();
  };

  private unrubbed() {
    if (this.position < 0) {
      return -unrubber(-this.position);
    }
    return this.position > this.last
      ? this.last + unrubber(this.position - this.last)
      : this.position;
  }

  private onPointerEnd = (event: PointerEvent) => {
    const { drag } = this;
    if (!drag || event.pointerId !== drag.id) {
      return;
    }
    this.drag = null;
    this.stage?.removeAttribute('data-dragging');
    if (!drag.started) {
      if (drag.caught) {
        this.clickUntil = now() + CLICK_MS;
        this.release(0);
      } else if (!this.move && !Number.isInteger(this.position)) {
        // The press ended a wheel gesture between two covers.
        this.release(0);
      } else {
        this.rest();
      }
      return;
    }
    this.clickUntil = now() + CLICK_MS;
    const first = drag.points[0];
    const latest = drag.points[drag.points.length - 1];
    const stopped = now() - latest[0] > STOPPED_MS || latest[0] === first[0];
    this.release(
      stopped || event.type === 'pointercancel'
        ? 0
        : (latest[1] - first[1]) / ((latest[0] - first[0]) / 1000),
      Math.sign(this.position - drag.raw) || 1
    );
  };

  private onClick = (event: MouseEvent) => {
    // The click a drag or a catch leaves behind; one made with the keyboard has no detail.
    if (now() < this.clickUntil && event.detail !== 0) {
      this.clickUntil = 0;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const cover = this.coverAt(event.target);
    if (!cover || !this.interactive || !this.isEnabled(cover.index)) {
      return;
    }
    // Faded out past `visibleItems` at this breakpoint: there is nothing to press.
    if (Math.abs(cover.index - this.painted) < this.visibleSide + 0.95) {
      this.goTo(cover.index);
    }
  };

  private onNativeDrag = (event: Event) => event.preventDefault();

  private onFocusIn = (event: FocusEvent) => {
    const cover = event.target !== this.stage && this.coverAt(event.target);
    if (cover && this.isEnabled(cover.index)) {
      this.goTo(cover.index);
    }
  };

  private onKeyDown = (event: KeyboardEvent) => {
    const ignored = event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented;
    if (ignored || event.target !== this.stage || !this.interactive) {
      return;
    }
    switch (event.key) {
      case 'ArrowRight':
        this.step(this.sign);
        break;
      case 'ArrowLeft':
        this.step(this.sign === 1 ? -1 : 1);
        break;
      case 'Home':
        this.goTo(0, 1);
        break;
      case 'End':
        this.goTo(this.last, -1);
        break;
      case 'PageDown':
        this.goTo(this.destination + this.page, -1);
        break;
      case 'PageUp':
        this.goTo(this.destination - this.page, 1);
        break;
      case 'Enter':
      case ' ':
        if (this.isEnabled(this.destination)) {
          this.goTo(this.destination);
        }
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  /** Covers on a side of the centre at the current breakpoint. */
  private get visibleSide() {
    const visible = this.stage
      ? parseFloat(getComputedStyle(this.stage).getPropertyValue('--cf-visible'))
      : NaN;
    return Number.isNaN(visible) ? this.options.side : (visible - 1) / 2;
  }

  private get page() {
    return Math.max(1, Math.floor(this.visibleSide));
  }

  private endWheel() {
    window.clearTimeout(this.wheel.timer);
    this.wheel.timer = 0;
  }

  /** Sideways only: a vertical wheel is the page's. The system sends its own momentum, so the
   *  shelf follows it one to one and snaps when it fades. */
  private onWheel = (event: WheelEvent) => {
    if (!this.movable || !this.options.withWheel || event.ctrlKey) {
      return;
    }
    let delta = event.deltaX || (event.shiftKey ? event.deltaY : 0);
    if (!delta || (!event.shiftKey && Math.abs(delta) <= Math.abs(event.deltaY))) {
      return;
    }
    // At the ends too, or the browser goes back a page.
    event.preventDefault();
    if (this.drag || this.scrub) {
      return;
    }
    if (event.deltaMode === 1) {
      delta *= 16;
    } else if (event.deltaMode === 2) {
      delta *= 100;
    }

    const { wheel } = this;
    const time = now();
    const size = Math.abs(delta);
    if (time - wheel.time > WHEEL_IDLE_MS) {
      wheel.average = size;
      wheel.peak = 0;
      wheel.tail = false;
    }
    wheel.time = time;
    const average = wheel.average * 0.7 + size * 0.3;
    if (wheel.tail) {
      if (size < wheel.average * 3 + 4) {
        wheel.average = average;
        return;
      }
      wheel.tail = false;
      wheel.peak = 0;
    }
    this.endWheel();
    wheel.average = average;
    wheel.peak = Math.max(wheel.peak, average);

    this.halt();
    this.position = clamp(this.position + (this.sign * delta) / this.dragStep, 0, this.last);
    if (wheel.peak > 8 && wheel.average < WHEEL_TAIL_PX) {
      wheel.tail = true;
      this.release(0);
      return;
    }
    wheel.timer = window.setTimeout(() => {
      wheel.timer = 0;
      this.release(0);
    }, WHEEL_IDLE_MS);
    this.wake();
  };

  // --- Scrubber ---------------------------------------------------------------------------------

  private scrubPosition(event: PointerEvent, grip: number) {
    const track = this.scrubber!.getBoundingClientRect();
    const width = this.thumb!.offsetWidth;
    const room = track.width - width;
    const x = event.clientX - track.left - grip;
    return room > 0 ? clamp((this.sign < 0 ? room - x : x) / room, 0, 1) * this.last : 0;
  }

  private onScrubStart = (event: PointerEvent) => {
    if (event.button || !event.isPrimary || !this.movable) {
      return;
    }
    const thumb = this.thumb!.getBoundingClientRect();
    const held = event.clientX >= thumb.left && event.clientX <= thumb.right;
    const grip = held ? event.clientX - thumb.left : thumb.width / 2;
    this.endWheel();
    this.scrub = { grip };
    capture(this.scrubber, event.pointerId);
    this.sample();
    if (held) {
      this.halt();
    } else {
      // Held, it has not chosen yet: the hand may still drag it elsewhere.
      this.run(this.nearest(this.scrubPosition(event, grip)), W_STEP, this.velocity, 'never');
    }
  };

  private onScrubMove = (event: PointerEvent) => {
    if (this.scrub) {
      this.halt();
      this.position = this.scrubPosition(event, this.scrub.grip);
      this.wake();
    }
  };

  private onScrubEnd = () => {
    if (this.scrub) {
      this.scrub = null;
      if (this.move && this.isEnabled(this.move.to)) {
        this.move.commit = 'landing';
        this.move.landed = false;
      } else {
        this.release(0);
      }
    }
  };
}
