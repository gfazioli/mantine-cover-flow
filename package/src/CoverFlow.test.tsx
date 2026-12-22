import { MantineProvider } from '@mantine/core';
import { act, fireEvent, render as testingRender, screen } from '@testing-library/react';
import React, { createRef, StrictMode, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { CoverFlow, useCoverFlow, type CoverFlowController, type CoverFlowProps } from './index';

// jsdom has no PointerEvent
class PointerEventMock extends MouseEvent {
  pointerId: number;
  isPrimary: boolean;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 1;
    this.isPrimary = init.isPrimary ?? true;
  }
}
window.PointerEvent ??= PointerEventMock as unknown as typeof PointerEvent;

const NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

/** One cover of drag: 0.6 of the 220px that the engine takes when there is no layout. */
const STEP = 132;

const items = (names = NAMES, disabled: string[] = []) =>
  names.map((name) => (
    <CoverFlow.Item
      key={name}
      value={name}
      label={`Cover ${name}`}
      description={`By ${name}`}
      disabled={disabled.includes(name)}
    >
      <img src={`${name}.png`} alt="" />
    </CoverFlow.Item>
  ));

const ui = (node: React.ReactNode) => <MantineProvider>{node}</MantineProvider>;
const render = (node: React.ReactNode) => {
  const view = testingRender(ui(node));
  return { ...view, update: (next: React.ReactNode) => view.rerender(ui(next)) };
};

const stage = () => screen.getByRole('listbox');
const cover = (name: string) =>
  document.querySelector<HTMLElement>(`[role="option"][aria-label^="Cover ${name}"]`)!;
const centre = () => document.querySelector('[data-active]')?.getAttribute('aria-label');
const chosen = () => document.querySelector('[aria-selected="true"]')?.getAttribute('aria-label');
const at = (name: string) => `Cover ${name}, By ${name}`;
const wait = (ms: number) => act(() => void jest.advanceTimersByTime(ms));
const settle = () => wait(3000);
const key = (name: string) => fireEvent.keyDown(stage(), { key: name });

/** Moves the pointer by `distance` px in `ms`, and lets it go. */
function flick(distance: number, ms = 64, from: Element = stage()) {
  fireEvent.pointerDown(from, { clientX: 500 });
  for (let i = 1; i <= 4; i++) {
    wait(ms / 4);
    fireEvent.pointerMove(document, { clientX: 500 + (distance * i) / 4 });
  }
  fireEvent.pointerUp(document, { clientX: 500 + distance });
}

/** The same drag, held still before the release: no throw. */
function drag(distance: number, from: Element = stage()) {
  fireEvent.pointerDown(from, { clientX: 500 });
  fireEvent.pointerMove(document, { clientX: 500 + Math.sign(distance) * 6 });
  fireEvent.pointerMove(document, { clientX: 500 + distance + Math.sign(distance) * 6 });
  wait(100);
  fireEvent.pointerUp(document, { clientX: 500 + distance });
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
  document.dir = '';
});

describe('CoverFlow', () => {
  it('is a listbox of named options that rests on the first cover', () => {
    const onChange = jest.fn();
    render(<CoverFlow onChange={onChange}>{items()}</CoverFlow>);
    expect(stage()).toHaveAttribute('aria-label', 'Cover flow');
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(NAMES.length);
    expect(chosen()).toBe(at('a'));
    expect(centre()).toBe(at('a'));
    expect(cover('a')).toHaveAttribute('aria-posinset', '1');
    expect(cover('a')).toHaveAttribute('aria-setsize', '7');
    expect(stage()).toHaveAttribute('aria-activedescendant', cover('a').id);
    settle();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('starts on defaultValue and displays only the covers around it', () => {
    render(
      <CoverFlow defaultValue="d" visibleItems={3}>
        {items()}
      </CoverFlow>
    );
    expect(centre()).toBe(at('d'));
    expect(cover('b')).toHaveAttribute('data-off');
    expect(cover('c')).not.toHaveAttribute('data-off');
    expect(cover('f')).toHaveAttribute('data-off');
  });

  it('shows an explicit value even when its cover is disabled', () => {
    render(<CoverFlow defaultValue="c">{items(NAMES, ['c'])}</CoverFlow>);
    expect(centre()).toBe(at('c'));
  });

  it('takes a ref, a class and Styles API on every part', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <CoverFlow
        ref={ref}
        className="mine"
        classNames={{ stage: 'my-stage', cover: 'my-cover', scrubberThumb: 'my-thumb' }}
      >
        {items()}
        <CoverFlow.Label classNames={{ labelTitle: 'my-title' }} />
        <CoverFlow.Scrubber />
      </CoverFlow>
    );
    expect(ref.current).toHaveClass('mine');
    expect(container.querySelector('.my-stage')).toBe(stage());
    expect(container.querySelectorAll('.my-cover')).toHaveLength(7);
    expect(container.querySelector('.my-title')).toHaveTextContent('Cover a');
    expect(container.querySelector('.my-thumb')).toBeInTheDocument();
  });

  it('has its static components and display names', () => {
    expect(CoverFlow.Item.displayName).toBe('CoverFlowItem');
    expect(CoverFlow.Label.displayName).toBe('CoverFlowLabel');
    expect(CoverFlow.Scrubber.displayName).toBe('CoverFlowScrubber');
  });

  it('writes the responsive props in a style sheet, the angle within its limits', () => {
    const { container } = render(
      <CoverFlow angle={{ base: 50, md: 120 }} itemWidth="10rem">
        {items()}
      </CoverFlow>
    );
    const css = Array.from(container.querySelectorAll('style'), (el) => el.innerHTML).join('\n');
    expect(css).toMatch(/--cf-angle:\s*50deg/);
    expect(css).toMatch(/min-width[^}]*--cf-angle:\s*85deg/);
    expect(css).toMatch(/--cf-item-width:\s*10rem/);
  });
});

describe('children', () => {
  it('starts from the default below the first breakpoint of an object with no base', () => {
    const { container } = render(
      <CoverFlow ratio={{ sm: 0.5 }} visibleItems={{ md: 3 }}>
        {items()}
      </CoverFlow>
    );
    const css = [...container.querySelectorAll('style')]
      .map((style) => style.textContent!)
      .find((text) => text.includes('--cf-ratio'));
    expect(css).toMatch(/^[^@]*--cf-ratio:\s*1;/);
    expect(css).toMatch(/^[^@]*--cf-visible:\s*9;/);
    // Four on a side below md: `e` is one of them.
    expect(cover('e')).not.toHaveAttribute('data-off');
  });

  it('opens fragments, takes a wrapper with a value as a cover and leaves the rest below', () => {
    const Mine = ({ value, label }: { value: string; label: string }) => (
      <CoverFlow.Item value={value} label={label}>
        {label}
      </CoverFlow.Item>
    );
    render(
      <CoverFlow defaultValue="mine">
        <>
          {items(['a'])}
          <>
            <Mine value="mine" label="Cover mine" />
          </>
        </>
        <button type="button">Below</button>
        {items(['z'])}
      </CoverFlow>
    );
    const options = Array.from(document.querySelectorAll('[role="option"]'));
    expect(options.map((option) => option.getAttribute('aria-posinset'))).toEqual(['1', '2', '3']);
    expect(centre()).toBe('Cover mine');
    expect(stage()).not.toContainElement(screen.getByText('Below'));
  });

  it('says what is wrong with an item the shelf cannot see', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <CoverFlow>
        <div>{items(['a'])}</div>
      </CoverFlow>
    );
    expect(error.mock.calls[0][0]).toContain('is not on the shelf');
    error.mockRestore();
  });
});

describe('keyboard', () => {
  it('reports a key at once, before any frame', () => {
    const onChange = jest.fn();
    render(<CoverFlow onChange={onChange}>{items()}</CoverFlow>);
    key('ArrowRight');
    expect(onChange.mock.calls).toEqual([['b']]);
    expect(chosen()).toBe(at('b'));
    expect(centre()).toBe(at('a'));
    settle();
    expect(centre()).toBe(at('b'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('adds up repeated keys, pages, and reaches both ends', () => {
    render(<CoverFlow visibleItems={5}>{items()}</CoverFlow>);
    key('ArrowRight');
    key('ArrowRight');
    expect(chosen()).toBe(at('c'));
    key('PageDown');
    expect(chosen()).toBe(at('e'));
    key('End');
    expect(chosen()).toBe(at('g'));
    key('ArrowRight');
    expect(chosen()).toBe(at('g'));
    key('Home');
    expect(chosen()).toBe(at('a'));
  });

  it('skips disabled covers', () => {
    render(<CoverFlow defaultValue="b">{items(NAMES, ['a', 'c', 'g'])}</CoverFlow>);
    key('ArrowRight');
    expect(chosen()).toBe(at('d'));
    key('End');
    expect(chosen()).toBe(at('f'));
    key('Home');
    expect(chosen()).toBe(at('b'));
    key('ArrowLeft');
    expect(chosen()).toBe(at('b'));
  });

  it('follows the reading direction', () => {
    render(
      <div style={{ direction: 'rtl' }}>
        <CoverFlow defaultValue="d">{items()}</CoverFlow>
      </div>
    );
    // jsdom does not inherit the direction
    stage().style.direction = 'rtl';
    key('ArrowLeft');
    expect(chosen()).toBe(at('e'));
  });

  it('leaves the page its own keys and shortcuts', () => {
    render(<CoverFlow>{items()}</CoverFlow>);
    expect(key('ArrowDown')).toBe(true);
    expect(fireEvent.keyDown(stage(), { key: 'ArrowRight', metaKey: true })).toBe(true);
    expect(key('ArrowRight')).toBe(false);
    expect(chosen()).toBe(at('b'));
  });

  it('chooses the centre cover with Enter when nothing is chosen', () => {
    const onChange = jest.fn();
    render(
      <CoverFlow value={null} onChange={onChange}>
        {items()}
      </CoverFlow>
    );
    expect(chosen()).toBeUndefined();
    key('Enter');
    expect(onChange.mock.calls).toEqual([['a']]);
  });
});

describe('gestures', () => {
  it('reports a flick once, on landing', () => {
    const onChange = jest.fn();
    render(<CoverFlow onChange={onChange}>{items()}</CoverFlow>);
    flick(-STEP);
    expect(onChange).not.toHaveBeenCalled();
    wait(50);
    expect(onChange).not.toHaveBeenCalled();
    settle();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(chosen()).toBe(centre());
    // Thrown further than the hand moved
    expect(['a', 'b'].map(at)).not.toContain(chosen());
  });

  it('snaps to the nearest cover when the hand stops, or without momentum', () => {
    const { unmount } = render(<CoverFlow>{items()}</CoverFlow>);
    drag(-STEP * 2.2);
    settle();
    expect(chosen()).toBe(at('c'));
    unmount();
    render(<CoverFlow momentum={0}>{items()}</CoverFlow>);
    flick(-STEP);
    settle();
    expect(chosen()).toBe(at('b'));
  });

  it('can be caught in flight, and reports only where it ends', () => {
    const onChange = jest.fn();
    render(<CoverFlow onChange={onChange}>{items()}</CoverFlow>);
    flick(-STEP * 1.5, 48);
    wait(60);
    fireEvent.pointerDown(cover('g'), { clientX: 500 });
    fireEvent.pointerUp(document, { clientX: 500 });
    // The click of the catch chooses nothing
    fireEvent.click(cover('g'), { detail: 1 });
    settle();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(centre()!.slice(-1));
    expect(centre()).not.toBe(at('g'));
  });

  it('chooses a pressed cover, and not after a drag', () => {
    render(<CoverFlow>{items()}</CoverFlow>);
    fireEvent.pointerDown(cover('d'), { clientX: 500 });
    fireEvent.pointerUp(document, { clientX: 500 });
    fireEvent.click(cover('d'), { detail: 1 });
    expect(chosen()).toBe(at('d'));
    settle();
    drag(STEP, cover('a'));
    fireEvent.click(cover('a'), { detail: 1 });
    settle();
    expect(chosen()).toBe(at('c'));
  });

  it('ends the drag of a mouse released outside the shelf', () => {
    render(<CoverFlow>{items()}</CoverFlow>);
    fireEvent.pointerDown(stage(), { clientX: 500 });
    fireEvent.pointerUp(document.body, { clientX: 500 });
    fireEvent.pointerMove(document, { clientX: 100 });
    expect(stage()).not.toHaveAttribute('data-dragging');
  });

  it('leaves a control on the centre cover to itself', () => {
    render(
      <CoverFlow>
        <CoverFlow.Item value="x" label="Cover x">
          <button type="button">Play</button>
        </CoverFlow.Item>
        {items()}
      </CoverFlow>
    );
    const button = screen.getByText('Play');
    drag(-STEP * 2, button);
    settle();
    expect(chosen()).toBe('Cover x');
    fireEvent.keyDown(button, { key: 'ArrowRight' });
    expect(chosen()).toBe('Cover x');
  });

  it('never rests on a disabled cover', () => {
    render(<CoverFlow>{items(NAMES, ['c'])}</CoverFlow>);
    drag(-STEP * 2);
    settle();
    expect(centre()).toBe(at('d'));
    drag(STEP);
    settle();
    expect(centre()).toBe(at('b'));
    wait(400);
    fireEvent.click(cover('c'), { detail: 1 });
    expect(chosen()).toBe(at('b'));
  });

  it('comes back from past an end', () => {
    render(<CoverFlow>{items()}</CoverFlow>);
    drag(STEP * 3);
    settle();
    expect(centre()).toBe(at('a'));
    expect(stage()).not.toHaveAttribute('data-moving');
  });
});

describe('wheel', () => {
  const wheel = (init: WheelEventInit) => fireEvent.wheel(stage(), init);

  it('takes the sideways wheel and leaves the vertical one to the page', () => {
    const onChange = jest.fn();
    render(<CoverFlow onChange={onChange}>{items()}</CoverFlow>);
    expect(wheel({ deltaY: 100 })).toBe(true);
    expect(wheel({ deltaX: 20, deltaY: 100 })).toBe(true);
    expect(wheel({ deltaX: STEP * 2 })).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
    settle();
    expect(onChange.mock.calls).toEqual([['c']]);
  });

  it('is off without withWheel, with one cover and when disabled', () => {
    const { update } = render(<CoverFlow withWheel={false}>{items()}</CoverFlow>);
    expect(wheel({ deltaX: 100 })).toBe(true);
    update(<CoverFlow>{items(['a'])}</CoverFlow>);
    expect(wheel({ deltaX: 100 })).toBe(true);
    update(<CoverFlow disabled>{items()}</CoverFlow>);
    expect(wheel({ deltaX: 100 })).toBe(true);
  });

  it('does not stay between two covers when a press ends the gesture', () => {
    render(<CoverFlow>{items()}</CoverFlow>);
    wheel({ deltaX: STEP * 0.4 });
    fireEvent.pointerDown(stage(), { clientX: 500 });
    fireEvent.pointerUp(document, { clientX: 500 });
    settle();
    expect(centre()).toBe(at('a'));
    expect(cover('a').style.zIndex).toBe('100');
    expect(cover('a').style.transform).toContain(
      'rotateY(calc(var(--cf-dir) * var(--cf-angle) * 0))'
    );
  });
});

describe('value', () => {
  function Controlled({ accept, ...props }: CoverFlowProps & { accept: (v: any) => boolean }) {
    const [value, setValue] = useState<string | number>('a');
    return (
      <CoverFlow {...props} value={value} onChange={(v) => accept(v) && setValue(v)}>
        {items()}
      </CoverFlow>
    );
  }

  it('goes back to the value when the owner refuses another, after the swing', () => {
    render(<Controlled accept={() => false} />);
    key('ArrowRight');
    wait(400);
    expect(centre()).toBe(at('b'));
    expect(chosen()).toBe(at('a'));
    settle();
    expect(centre()).toBe(at('a'));
    flick(-STEP);
    settle();
    // React answers when this act() ends: only then does the shelf turn back
    settle();
    expect(centre()).toBe(at('a'));
  });

  it('stays where it went when the owner accepts', () => {
    render(<Controlled accept={() => true} />);
    flick(-STEP);
    settle();
    expect(chosen()).toBe(centre());
    expect(chosen()).not.toBe(at('a'));
  });

  it('follows a value from outside without reporting it', () => {
    const onChange = jest.fn();
    const shelf = (value: string) => (
      <CoverFlow value={value} onChange={onChange}>
        {items()}
      </CoverFlow>
    );
    const { update } = render(shelf('a'));
    update(shelf('f'));
    expect(centre()).toBe(at('a'));
    settle();
    expect(centre()).toBe(at('f'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('gives way to a value from outside in the middle of a wheel gesture', () => {
    const onChange = jest.fn();
    const shelf = (value: string) => (
      <CoverFlow value={value} onChange={onChange}>
        {items()}
      </CoverFlow>
    );
    const { update } = render(shelf('a'));
    fireEvent.wheel(stage(), { deltaX: 2 * STEP });
    update(shelf('g'));
    settle();
    expect(centre()).toBe(at('g'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('goes back to the first cover when the value is cleared', () => {
    const onChange = jest.fn();
    const shelf = (value: string | null) => (
      <CoverFlow value={value} onChange={onChange}>
        {items(NAMES, ['a'])}
      </CoverFlow>
    );
    const { update } = render(shelf('e'));
    update(shelf(null));
    settle();
    expect(centre()).toBe(at('b'));
    expect(chosen()).toBeUndefined();
    expect(onChange).not.toHaveBeenCalled();

    // And when the owner refuses another.
    key('ArrowRight');
    expect(onChange.mock.calls).toEqual([['c']]);
    settle();
    expect(centre()).toBe(at('b'));
  });

  it.each([
    ['a wheel gesture', () => fireEvent.wheel(stage(), { deltaX: 2 * STEP })],
    ['a flick', () => flick(-150)],
    ['a drag', () => fireEvent.pointerDown(stage(), { clientX: 500 })],
  ])('chooses nothing when it is disabled during %s', (_name, gesture) => {
    const onChange = jest.fn();
    const shelf = (disabled: boolean) => (
      <CoverFlow defaultValue="b" disabled={disabled} onChange={onChange}>
        {items()}
      </CoverFlow>
    );
    const { update } = render(shelf(false));
    gesture();
    wait(32);
    update(shelf(true));
    settle();
    expect(onChange).not.toHaveBeenCalled();
    expect(centre()).toBe(at('b'));
    expect(chosen()).toBe(at('b'));
  });

  it('calls onActiveChange at every crossing, and not on mount', () => {
    const onActiveChange = jest.fn();
    render(<CoverFlow onActiveChange={onActiveChange}>{items()}</CoverFlow>);
    expect(onActiveChange).not.toHaveBeenCalled();
    key('ArrowRight');
    key('ArrowRight');
    key('ArrowRight');
    settle();
    expect(onActiveChange.mock.calls).toEqual([['b'], ['c'], ['d']]);
  });

  it('sends the value with a form, empty when nothing is chosen', () => {
    const input = () => document.querySelector<HTMLInputElement>('input[name="album"]')!;
    const { update } = render(<CoverFlow name="album">{items()}</CoverFlow>);
    expect(input().value).toBe('a');
    key('ArrowRight');
    expect(input().value).toBe('b');
    update(
      <CoverFlow name="album" value={null} disabled>
        {items()}
      </CoverFlow>
    );
    expect(input().value).toBe('');
    expect(input()).toBeDisabled();
  });

  it('ignores everything but its value when disabled', () => {
    const onChange = jest.fn();
    render(
      <CoverFlow disabled onChange={onChange}>
        {items()}
      </CoverFlow>
    );
    key('ArrowRight');
    flick(-STEP * 2);
    fireEvent.click(cover('c'), { detail: 1 });
    settle();
    expect(centre()).toBe(at('a'));
    expect(onChange).not.toHaveBeenCalled();
    expect(stage()).toHaveAttribute('tabindex', '-1');
  });
});

describe('covers that change', () => {
  it('keeps the centre when covers are added or removed around it', () => {
    const onChange = jest.fn();
    const shelf = (names: string[]) => (
      <CoverFlow defaultValue="d" onChange={onChange}>
        {items(names)}
      </CoverFlow>
    );
    const { update } = render(shelf(NAMES));
    update(shelf(['x', 'y', ...NAMES]));
    expect(centre()).toBe(at('d'));
    expect(cover('d').style.zIndex).toBe('100');
    expect(stage()).not.toHaveAttribute('data-moving');
    update(shelf(['c', 'd']));
    expect(centre()).toBe(at('d'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps going to the same cover when others arrive in flight', () => {
    const shelf = (names: string[]) => <CoverFlow>{items(names)}</CoverFlow>;
    const { update } = render(shelf(NAMES));
    key('End');
    wait(100);
    update(shelf(['x', 'y', ...NAMES]));
    settle();
    expect(centre()).toBe(at('g'));
    expect(chosen()).toBe(at('g'));
  });

  it('chooses the cover that takes the place of a removed one, once', () => {
    const onChange = jest.fn();
    const shelf = (names: string[]) => (
      <CoverFlow defaultValue="c" name="album" onChange={onChange}>
        {items(names)}
      </CoverFlow>
    );
    const { update } = render(shelf(NAMES));
    update(shelf(['a', 'b', 'd', 'e']));
    expect(chosen()).toBe(at('d'));
    expect(centre()).toBe(at('d'));
    expect(onChange.mock.calls).toEqual([['d']]);
    update(shelf(['a', 'b']));
    expect(chosen()).toBe(at('b'));
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('sends nothing while the shelf is empty, and keeps the choice for when its cover is back', () => {
    const onChange = jest.fn();
    const shelf = (names: string[]) => (
      <CoverFlow name="cover" defaultValue="b" onChange={onChange}>
        {items(names)}
      </CoverFlow>
    );
    const input = () => document.querySelector<HTMLInputElement>('input[name="cover"]')!.value;
    const { update } = render(shelf(['a', 'b']));
    update(shelf([]));
    expect(input()).toBe('');
    update(shelf(['a', 'b']));
    expect(input()).toBe('b');
    expect(centre()).toBe(at('b'));
    expect(onChange).not.toHaveBeenCalled();
    update(shelf([]));
    update(shelf(['c', 'd']));
    expect(input()).toBe('d');
    expect(onChange.mock.calls).toEqual([['d']]);
  });

  it('does not land on a cover disabled in flight', () => {
    const onChange = jest.fn();
    const shelf = (disabled: string[]) => (
      <CoverFlow onChange={onChange}>{items(NAMES, disabled)}</CoverFlow>
    );
    const { update } = render(shelf([]));
    drag(-1.7 * STEP);
    wait(16);
    update(shelf(['c']));
    settle();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalledWith('c');
    expect(chosen()).toBe(centre());
  });

  it('leaves a controlled value alone when its cover is removed', () => {
    const onChange = jest.fn();
    const shelf = (names: string[]) => (
      <CoverFlow value="c" onChange={onChange}>
        {items(names)}
      </CoverFlow>
    );
    const { update } = render(shelf(NAMES));
    update(shelf(['a', 'b', 'd']));
    settle();
    expect(centre()).toBe(at('d'));
    expect(chosen()).toBeUndefined();
    expect(stage()).not.toHaveAttribute('aria-activedescendant');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('takes its default when the covers come later', () => {
    const shelf = (names: string[], defaultValue?: string) => (
      <CoverFlow defaultValue={defaultValue}>
        {items(names)}
        <CoverFlow.Label />
      </CoverFlow>
    );
    const { update, unmount } = render(shelf([], 'e'));
    expect(stage()).toHaveAttribute('tabindex', '-1');
    update(shelf(NAMES, 'e'));
    expect(centre()).toBe(at('e'));
    expect(stage()).not.toHaveAttribute('data-moving');
    unmount();
    const second = render(shelf([]));
    second.update(shelf(NAMES));
    expect(chosen()).toBe(at('a'));
  });

  it('shows a shelf where everything is disabled, with nothing chosen', () => {
    const onChange = jest.fn();
    render(<CoverFlow onChange={onChange}>{items(['a', 'b'], ['a', 'b'])}</CoverFlow>);
    expect(centre()).toBe(at('a'));
    expect(chosen()).toBeUndefined();
    key('ArrowRight');
    drag(-STEP);
    settle();
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('label and scrubber', () => {
  it('shows the cover at the centre, with its own content if given', () => {
    const { update } = render(
      <CoverFlow>
        {items()}
        <CoverFlow.Label data-testid="label" />
      </CoverFlow>
    );
    expect(screen.getByTestId('label')).toHaveTextContent('Cover aBy a');
    key('ArrowRight');
    expect(screen.getByTestId('label')).toHaveTextContent('Cover aBy a');
    settle();
    expect(screen.getByTestId('label')).toHaveTextContent('Cover bBy b');
    update(
      <CoverFlow>
        {items()}
        <CoverFlow.Label>{({ value, index }) => `${index + 1}: ${value}`}</CoverFlow.Label>
      </CoverFlow>
    );
    expect(screen.getByText('2: b')).toBeInTheDocument();
  });

  it('goes where the track is pressed and reports on landing', () => {
    const onChange = jest.fn();
    render(
      <CoverFlow onChange={onChange}>
        {items()}
        <CoverFlow.Scrubber data-testid="scrubber" />
      </CoverFlow>
    );
    const scrubber = screen.getByTestId('scrubber');
    expect(scrubber).toHaveAttribute('aria-hidden', 'true');
    scrubber.getBoundingClientRect = () => ({ left: 0, right: 300, width: 300 }) as DOMRect;
    fireEvent.pointerDown(scrubber, { clientX: 150 });
    fireEvent.pointerUp(scrubber, { clientX: 150 });
    expect(onChange).not.toHaveBeenCalled();
    settle();
    expect(onChange.mock.calls).toEqual([['d']]);

    // Held until the shelf gets there, then dragged on: still one gesture.
    fireEvent.pointerDown(scrubber, { clientX: 0 });
    settle();
    fireEvent.pointerMove(scrubber, { clientX: 300 });
    settle();
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.pointerUp(scrubber, { clientX: 300 });
    settle();
    expect(onChange.mock.calls).toEqual([['d'], ['g']]);
  });
});

describe('useCoverFlow', () => {
  let flow: CoverFlowController;
  let renders = 0;
  function Driven(props: CoverFlowProps) {
    flow = useCoverFlow();
    renders += 1;
    return (
      <>
        <CoverFlow controller={flow} {...props}>
          {props.children ?? items()}
        </CoverFlow>
        <button type="button" onClick={flow.next}>
          Next
        </button>
      </>
    );
  }

  it('drives the shelf, also with its methods as event handlers', () => {
    const onChange = jest.fn();
    render(<Driven defaultValue="b" onChange={onChange} />);
    expect(flow.getPosition()).toBe(1);
    fireEvent.click(screen.getByText('Next'));
    expect(chosen()).toBe(at('c'));
    act(() => flow.previous());
    act(() => flow.scrollTo('f'));
    act(() => flow.scrollTo('nope'));
    settle();
    expect(flow.getPosition()).toBe(5);
    expect(onChange.mock.calls).toEqual([['c'], ['b'], ['f']]);
  });

  it('tells its subscribers every frame and once at rest, without a render', () => {
    render(<Driven />);
    const states: { position: number; moving: boolean }[] = [];
    const stop = flow.subscribe((state) => states.push(state));
    renders = 0;
    act(() => flow.next());
    settle();
    expect(renders).toBe(0);
    expect(states.length).toBeGreaterThan(10);
    expect(states.filter((state) => !state.moving)).toHaveLength(1);
    expect(states[states.length - 1]).toMatchObject({ position: 1, moving: false });
    stop();
    const heard = states.length;
    act(() => flow.next());
    settle();
    expect(states).toHaveLength(heard);
  });
});

describe('cost, server and reduced motion', () => {
  it('has no frame or timer pending at rest', () => {
    render(<CoverFlow>{items()}</CoverFlow>);
    settle();
    expect(jest.getTimerCount()).toBe(0);
    flick(-STEP);
    expect(jest.getTimerCount()).toBeGreaterThan(0);
    settle();
    expect(jest.getTimerCount()).toBe(0);
    expect(stage()).not.toHaveAttribute('data-moving');
  });

  it('renders the same on the server, already in place', () => {
    // jsdom lacks what react-dom/server asks for when it loads, and renderToString does not use it
    const channel = { port1: {}, port2: { postMessage: () => {} } };
    Object.assign(globalThis, {
      MessageChannel: jest.fn(() => channel),
      TextEncoder: jest.requireActual('util').TextEncoder,
    });
    // oxlint-disable-next-line typescript/no-require-imports
    const { renderToString } = require('react-dom/server');
    const node = ui(
      <CoverFlow defaultValue="d" visibleItems={3}>
        {items()}
        <CoverFlow.Label />
        <CoverFlow.Scrubber />
      </CoverFlow>
    );
    const host = document.createElement('div');
    document.body.append(host);
    host.innerHTML = renderToString(node);
    expect(centre()).toBe(at('d'));
    expect(cover('a')).toHaveAttribute('data-off');
    const before = cover('c').style.transform;
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    let root: ReturnType<typeof hydrateRoot>;
    act(() => {
      root = hydrateRoot(host, node);
    });
    expect(error).not.toHaveBeenCalled();
    expect(cover('c').style.transform).toBe(before);
    act(() => root.unmount());
    host.remove();
    error.mockRestore();
  });

  it('works in strict mode', () => {
    const onChange = jest.fn();
    render(
      <StrictMode>
        <CoverFlow defaultValue="b" onChange={onChange}>
          {items()}
        </CoverFlow>
      </StrictMode>
    );
    key('ArrowRight');
    settle();
    expect(centre()).toBe(at('c'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('is at the chosen cover in the same tick under reduced motion', () => {
    const { matchMedia } = window;
    window.matchMedia = (query) => ({
      ...matchMedia(query),
      matches: query.includes('reduce'),
    });
    const onChange = jest.fn();
    render(<CoverFlow onChange={onChange}>{items()}</CoverFlow>);
    key('End');
    expect(centre()).toBe(at('g'));
    drag(STEP);
    expect(centre()).toBe(at('f'));
    expect(onChange.mock.calls).toEqual([['g'], ['f']]);
    settle();
    expect(jest.getTimerCount()).toBe(0);
    window.matchMedia = matchMedia;
  });
});
