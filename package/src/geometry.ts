export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Four decimals: enough for a cover's pose, short enough to compare as a string. */
export const round4 = (value: number) =>
  Math.abs(value) < 5e-5 ? '0' : String(Number(value.toFixed(4)));

export interface CoverPose {
  transform: string;
  opacity: string;
  filter: string;
  zIndex: string;
}

/**
 * The pose of a cover `distance` covers away from the centre (`index - position`).
 * The string carries pure numbers and leaves every size to CSS variables, so the server writes the
 * same one and a resize, a breakpoint or a right-to-left page changes the scene without JavaScript.
 */
export function coverPose(distance: number): CoverPose {
  const away = Math.abs(distance);
  const side = distance < 0 ? -1 : 1;
  const t = Math.min(away, 1);
  const turn = t * t * (3 - 2 * t);

  const x =
    `calc(var(--cf-dir) * var(--cf-w) * (var(--cf-spacing) * ${round4(distance)}` +
    ` + (var(--cf-gap) - var(--cf-spacing)) * ${round4(side * turn)}))`;
  const z = `calc(var(--cf-w) * var(--cf-depth) * ${round4(-turn)})`;
  const angle = `calc(var(--cf-dir) * var(--cf-angle) * ${round4(-side * turn)})`;
  const scale = `calc(1 + (var(--cf-center-scale) - 1) * ${round4(1 - turn)})`;

  return {
    transform: `translate3d(${x}, 0, ${z}) rotateY(${angle}) scale(${scale})`,
    opacity: `clamp(0, calc((var(--cf-visible) - 1) / 2 + 1 - ${round4(away)}), 1)`,
    filter: `brightness(calc(1 - var(--cf-shade) * ${round4(turn)}))`,
    zIndex: String(100 - Math.round(away)),
  };
}

/** Covers past this distance are not displayed. `side` is how many covers stand on each side. */
export const isOffShelf = (distance: number, side: number) => Math.abs(distance) >= side + 1;

/** Where the scrubber's rail is: as wide as the track, it carries the thumb by what is left of it. */
export const railTransform = (position: number, count: number) =>
  `translateX(calc(var(--cf-dir) * (100% - var(--cf-thumb)) * ${round4(
    count > 1 ? clamp(position, 0, count - 1) / (count - 1) : 0
  )}))`;

const RUBBER = 0.55;

/** Drag resistance past an end: it never gives more than one cover. */
export const rubber = (travel: number) => 1 - 1 / (travel * RUBBER + 1);
export const unrubber = (shown: number) => (1 / (1 - Math.min(shown, 0.95)) - 1) / RUBBER;

/**
 * A critically damped spring in closed form: `offset` covers from the target, moving at `velocity`,
 * after `t` seconds. No integrator, so it is the same at any frame rate and lands exactly.
 */
export function spring(offset: number, velocity: number, stiffness: number, t: number) {
  const c = velocity + stiffness * offset;
  const decay = Math.exp(-stiffness * t);
  const reached = offset + c * t;
  return { offset: reached * decay, velocity: (c - stiffness * reached) * decay };
}
