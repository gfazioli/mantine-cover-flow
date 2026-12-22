import {
  Box,
  createVarsResolver,
  factory,
  getRadius,
  useMantineTheme,
  useProps,
  useRandomClassName,
  useStyles,
  type BoxProps,
  type ElementProps,
  type Factory,
  type MantineRadius,
  type StyleProp,
  type StylesApiProps,
} from '@mantine/core';
import { useIsomorphicEffect } from '@mantine/hooks';
import React, {
  Children,
  Fragment,
  isValidElement,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { CoverFlowIndexContext, CoverFlowProvider } from './CoverFlow.context';
import { CoverFlowItem, type CoverFlowItemStylesNames } from './CoverFlowItem';
import { CoverFlowLabel, type CoverFlowLabelStylesNames } from './CoverFlowLabel';
import { CoverFlowMediaVariables, getLargestValue } from './CoverFlowMediaVariables';
import { CoverFlowScrubber, type CoverFlowScrubberStylesNames } from './CoverFlowScrubber';
import {
  CoverFlowEngine,
  type CoverFlowController,
  type CoverFlowEntry,
  type CoverFlowValue,
} from './engine';
import classes from './CoverFlow.module.css';

export type CoverFlowStylesNames =
  | 'root'
  | 'stage'
  | 'scene'
  | CoverFlowItemStylesNames
  | CoverFlowLabelStylesNames
  | CoverFlowScrubberStylesNames;

export type CoverFlowCssVariables = {
  root:
    | '--cf-item-width'
    | '--cf-ratio'
    | '--cf-angle'
    | '--cf-spacing'
    | '--cf-depth'
    | '--cf-center-scale'
    | '--cf-visible'
    | '--cf-shade'
    | '--cf-radius'
    | '--cf-reflection-opacity'
    | '--cf-reflection-size';
};

export interface CoverFlowBaseProps {
  /** Controlled value. `null` means that nothing is chosen: the shelf rests on the first cover that is not disabled */
  value?: CoverFlowValue | null;

  /** Uncontrolled initial value, the first cover that is not disabled by default */
  defaultValue?: CoverFlowValue | null;

  /** Called once per gesture when another cover is chosen: at once for a key, a click or the controller, on landing for a drag, a flick, the wheel or the scrubber */
  onChange?: (value: CoverFlowValue) => void;

  /** Called every time another cover takes the centre, also while the shelf swings past it */
  onActiveChange?: (value: CoverFlowValue) => void;

  /** Largest width of a cover, a number in px or a CSS length, `220` by default. It is never wider than 52% of the shelf. Supports responsive values */
  itemWidth?: StyleProp<number | string>;

  /** Width / height of a cover, `1` by default. Supports responsive values */
  ratio?: StyleProp<number>;

  /** Turn of the side covers in degrees, from `0` to `85`, `64` by default. Supports responsive values */
  angle?: StyleProp<number>;

  /** Step between two side covers, in cover widths, `0.28` by default. Supports responsive values */
  spacing?: StyleProp<number>;

  /** How far back the side covers stand, in cover widths, `0.9` by default. Supports responsive values */
  depth?: StyleProp<number>;

  /** Scale of the cover at the centre, `1` by default. Supports responsive values */
  centerScale?: StyleProp<number>;

  /** Covers at full opacity, the centre included, `9` by default. Supports responsive values */
  visibleItems?: StyleProp<number>;

  /** How much darker the side covers are, from `0` to `1`, `0.35` by default */
  shade?: number;

  /** Radius of the covers, `'sm'` by default */
  radius?: MantineRadius;

  /** Mirrors the covers on the floor, `true` by default */
  withReflection?: boolean;

  /** Opacity of the reflection where the covers stand, `0.4` by default */
  reflectionOpacity?: number;

  /** Share of a cover's height that is mirrored, `0.4` by default */
  reflectionSize?: number;

  /** Covers dissolve at the sides of the shelf, `true` by default */
  fadeEdges?: boolean;

  /** How far a flick carries, `1` by default. With `0` the shelf snaps to the nearest cover */
  momentum?: number;

  /** A sideways wheel or trackpad swipe moves the shelf, `true` by default. A vertical one always scrolls the page */
  withWheel?: boolean;

  /** Ignores the user, `false` by default */
  disabled?: boolean;

  /** Name of the hidden input, for a form */
  name?: string;

  /** Id of the form the hidden input belongs to */
  form?: string;

  /** Accessible name of the shelf, `'Cover flow'` by default */
  ariaLabel?: string;

  /** Controller created with `useCoverFlow` */
  controller?: CoverFlowController;

  /** The covers, and anything to show under the shelf. A child that has a `value` prop is a cover */
  children?: React.ReactNode;
}

export interface CoverFlowProps
  extends
    BoxProps,
    CoverFlowBaseProps,
    StylesApiProps<CoverFlowFactory>,
    Omit<ElementProps<'div'>, 'value' | 'defaultValue' | 'onChange' | 'children'> {}

export type CoverFlowFactory = Factory<{
  props: CoverFlowProps;
  ref: HTMLDivElement;
  stylesNames: CoverFlowStylesNames;
  vars: CoverFlowCssVariables;
  staticComponents: {
    Item: typeof CoverFlowItem;
    Label: typeof CoverFlowLabel;
    Scrubber: typeof CoverFlowScrubber;
  };
}>;

const defaultProps = {
  itemWidth: 220,
  ratio: 1,
  angle: 64,
  spacing: 0.28,
  depth: 0.9,
  centerScale: 1,
  visibleItems: 9,
  shade: 0.35,
  radius: 'sm',
  withReflection: true,
  reflectionOpacity: 0.4,
  reflectionSize: 0.4,
  fadeEdges: true,
  momentum: 1,
  withWheel: true,
  disabled: false,
  ariaLabel: 'Cover flow',
} satisfies Partial<CoverFlowProps>;

const varsResolver = createVarsResolver<CoverFlowFactory>(
  (_theme, { shade, radius, reflectionOpacity, reflectionSize }) => ({
    // The other variables are responsive: CoverFlowMediaVariables writes them in a style sheet,
    // since an inline value would win over its media queries.
    root: {
      '--cf-shade': String(shade),
      '--cf-radius': getRadius(radius),
      '--cf-reflection-opacity': String(reflectionOpacity),
      '--cf-reflection-size': String(reflectionSize),
    } as Record<CoverFlowCssVariables['root'], string>,
  })
);

/** Children with every fragment opened, at any depth, and a key that is unique among them. */
function flatten(children: React.ReactNode, prefix = ''): [key: string, node: React.ReactNode][] {
  return Children.toArray(children).flatMap((child, i) => {
    const key = `${prefix}${(isValidElement(child) && child.key) || i}`;
    return isValidElement<{ children?: React.ReactNode }>(child) && child.type === Fragment
      ? flatten(child.props.children, `${key}/`)
      : [[key, child] as [string, React.ReactNode]];
  });
}

function readChildren(children: React.ReactNode) {
  const entries: CoverFlowEntry[] = [];
  const covers: React.ReactNode[] = [];
  const rest: React.ReactNode[] = [];
  flatten(children).forEach(([key, child]) => {
    // By its props and not by its type: a server component's child has a lazy type, and a wrapper
    // has its own.
    const cover = isValidElement<Partial<CoverFlowEntry>>(child) ? child.props : null;
    if (cover?.value === undefined) {
      rest.push(<Fragment key={key}>{child}</Fragment>);
      return;
    }
    covers.push(
      <CoverFlowIndexContext.Provider key={key} value={entries.length}>
        {child}
      </CoverFlowIndexContext.Provider>
    );
    entries.push({
      value: cover.value,
      label: cover.label ?? String(cover.value),
      description: cover.description,
      disabled: cover.disabled,
    });
  });
  return { entries, covers, rest };
}

const firstEnabled = (entries: CoverFlowEntry[]) =>
  entries.find((entry) => !entry.disabled)?.value ?? null;

const has = (entries: CoverFlowEntry[], value: CoverFlowValue | null) =>
  entries.some((entry) => entry.value === value);

export const CoverFlow = factory<CoverFlowFactory>((_props) => {
  const props = useProps('CoverFlow', defaultProps, _props);
  const {
    value,
    defaultValue,
    onChange,
    onActiveChange,
    itemWidth,
    ratio,
    angle,
    spacing,
    depth,
    centerScale,
    visibleItems,
    shade,
    radius,
    withReflection,
    reflectionOpacity,
    reflectionSize,
    fadeEdges,
    momentum,
    withWheel,
    disabled,
    name,
    form,
    ariaLabel,
    controller,
    children,
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    mod,
    ...others
  } = props;

  const getStyles = useStyles<CoverFlowFactory>({
    name: 'CoverFlow',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const theme = useMantineTheme();
  const responsiveClassName = useRandomClassName();
  // React's id has characters that a selector, and -moz-element(), do not take.
  const id = `cf-${useId().replace(/\W/g, '')}`;
  const side = (getLargestValue(visibleItems, defaultProps.visibleItems) - 1) / 2;

  const { entries, covers, rest } = useMemo(() => readChildren(children), [children]);

  const controlled = value !== undefined;
  // `undefined` until there is a cover to choose: covers may come after the first render.
  const [chosen, setChosen] = useState<CoverFlowValue | null | undefined>(() => {
    const known = defaultValue === null || !entries.length || has(entries, defaultValue ?? null);
    return known ? defaultValue : (firstEnabled(entries) ?? undefined);
  });
  const current = controlled ? value : (chosen ?? null);

  const [own] = useState(() => new CoverFlowEngine());
  const engine = (controller as CoverFlowEngine | undefined) ?? own;
  const start = useMemo(() => {
    const index = entries.findIndex((entry) => entry.value === current);
    const enabled = entries.findIndex((entry) => !entry.disabled);
    const first = index >= 0 ? index : Math.max(0, enabled);
    engine.prepare(entries, first);
    return first;
    // The first render of this engine only: later the engine keeps its own position.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [engine]);

  const stage = useRef<HTMLDivElement>(null);
  const known = useRef<CoverFlowEntry[]>([]);
  // A report renders once more, so an owner that kept its value gets the shelf back.
  const [, answer] = useReducer((count: number) => count + 1, 0);

  useIsomorphicEffect(() => {
    const element = stage.current!;
    engine.attach(element);
    return () => engine.detach(element);
  }, [engine]);

  // After every render: the engine compares, and does nothing when nothing changed.
  useIsomorphicEffect(() => {
    const previous = known.current;
    known.current = entries;
    let next = current;

    if (!controlled && entries.length && chosen !== null && !has(entries, chosen ?? null)) {
      const index = previous.findIndex((entry) => entry.value === chosen);
      engine.sync(options(), entries, null);
      const replacement = entries[index < 0 ? engine.nearest(0) : engine.nearest(index)];
      next = replacement.disabled ? null : replacement.value;
      setChosen(next ?? undefined);
      if (index >= 0 && next !== null) {
        // The chosen cover is gone: a form must not send it.
        onChange?.(next);
      }
    }
    engine.sync(options(), entries, next);

    function options() {
      return {
        side,
        momentum,
        disabled,
        withWheel,
        onCommit: (committed: CoverFlowValue) => {
          if (!controlled) {
            setChosen(committed);
          }
          answer();
          onChange?.(committed);
        },
        onActive: (active: CoverFlowValue) => onActiveChange?.(active),
      };
    }
  });

  const chosenIndex = entries.findIndex((entry) => entry.value === current);

  return (
    <CoverFlowProvider value={{ getStyles, engine, entries, value: current, id, start, side }}>
      <CoverFlowMediaVariables
        selector={`.${responsiveClassName}`}
        itemWidth={itemWidth}
        ratio={ratio}
        angle={angle}
        spacing={spacing}
        depth={depth}
        centerScale={centerScale}
        visibleItems={visibleItems}
      />
      <Box
        {...getStyles('root', { className: responsiveClassName })}
        mod={[
          {
            'with-reflection': withReflection,
            'fade-edges': fadeEdges,
            disabled,
            single: entries.length < 2,
          },
          mod,
        ]}
        {...others}
      >
        <div
          {...getStyles('stage')}
          ref={stage}
          role="listbox"
          tabIndex={disabled || !entries.length ? -1 : 0}
          aria-label={ariaLabel}
          aria-orientation="horizontal"
          aria-disabled={disabled || undefined}
          aria-activedescendant={chosenIndex >= 0 ? `${id}-${chosenIndex}` : undefined}
          data-focus-ring={theme.focusRing}
        >
          <div {...getStyles('scene')} role="presentation">
            {covers}
          </div>
        </div>
        {rest}
        {name !== undefined && (
          <input type="hidden" name={name} form={form} value={current ?? ''} disabled={disabled} />
        )}
      </Box>
    </CoverFlowProvider>
  );
});

CoverFlow.classes = classes;
CoverFlow.displayName = 'CoverFlow';
CoverFlow.Item = CoverFlowItem;
CoverFlow.Label = CoverFlowLabel;
CoverFlow.Scrubber = CoverFlowScrubber;
