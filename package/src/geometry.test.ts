import { coverPose, isOffShelf, railTransform, rubber, spring, unrubber } from './geometry';

/** The poses are CSS: read them as a browser would, with the default props. */
function read(distance: number) {
  const vars: Record<string, number> = {
    '--cf-dir': 1,
    '--cf-w': 1,
    '--cf-spacing': 0.28,
    '--cf-gap': 0.8,
    '--cf-depth': 0.9,
    '--cf-angle': 64,
    '--cf-center-scale': 1.2,
  };
  const js = coverPose(distance)
    .transform.replace(/var\((--[\w-]+)\)/g, (_, name) => `(${vars[name]})`)
    .replace(/calc/g, '')
    .replace(/translate3d|rotateY|scale/g, 'out.push')
    .replace(/\)\s+out/g, '); out');
  const out: number[] = [];
  // oxlint-disable-next-line no-new-func
  new Function('out', js)(out);
  const [x, y, z, angle, scale] = out;
  return { x, y, z, angle, scale };
}

describe('coverPose', () => {
  it('stands flat, at its size and unturned at the centre', () => {
    expect(read(0)).toEqual({ x: 0, y: 0, z: 0, angle: 0, scale: 1.2 });
  });

  it.each([0.5, 1, 2.3])('mirrors the covers %s away on the two sides', (distance) => {
    const left = read(-distance);
    const right = read(distance);
    expect(left.x).toBeCloseTo(-right.x, 6);
    expect(left.angle).toBeCloseTo(-right.angle, 6);
    expect(left.z).toBeCloseTo(right.z, 6);
    expect(right.angle).toBeLessThan(0);
  });

  it('puts the first side cover at the gap and the others one spacing apart', () => {
    expect(read(1).x).toBeCloseTo(0.8, 3);
    expect(read(2).x - read(1).x).toBeCloseTo(0.28, 3);
  });

  it('does not stall where the stack begins', () => {
    const slope = (at: number) => (read(at + 0.002).x - read(at - 0.002).x) / 0.004;
    expect(slope(0.99)).toBeCloseTo(slope(1.01), 1);
  });

  it('displays the covers up to one past the visible ones', () => {
    expect(isOffShelf(4.9, 4)).toBe(false);
    expect(isOffShelf(-5, 4)).toBe(true);
  });

  it('keeps the rail in place with one cover', () => {
    expect(railTransform(0, 1)).toContain('* 0)');
    expect(railTransform(3, 7)).toContain('* 0.5)');
  });
});

describe('spring', () => {
  it('starts where it is, at the speed it has', () => {
    expect(spring(-3, 5, 11, 0)).toEqual({ offset: -3, velocity: 5 });
    const step = 1e-5;
    const slope = (spring(-3, 5, 11, step).offset + 3) / step;
    expect(slope).toBeCloseTo(5, 1);
  });

  it('ends on the target', () => {
    const { offset, velocity } = spring(-6, 20, 11, 2);
    expect(Math.abs(offset)).toBeLessThan(1e-6);
    expect(Math.abs(velocity)).toBeLessThan(1e-5);
  });
});

describe('rubber', () => {
  it('gives less than one cover and can be undone', () => {
    expect(rubber(1000)).toBeLessThan(1);
    expect(unrubber(rubber(0.7))).toBeCloseTo(0.7, 6);
  });
});
