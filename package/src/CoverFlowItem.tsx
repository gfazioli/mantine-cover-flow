import {
  Box,
  factory,
  useProps,
  type BoxProps,
  type CompoundStylesApiProps,
  type ElementProps,
  type Factory,
} from '@mantine/core';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import React, { useContext, useRef, useState } from 'react';
import { CoverFlowIndexContext, useCoverFlowContext } from './CoverFlow.context';
import type { CoverFlowValue } from './engine';
import { coverPose, isOffShelf } from './geometry';

export type CoverFlowItemStylesNames = 'item' | 'cover';

export interface CoverFlowItemProps
  extends BoxProps, CompoundStylesApiProps<CoverFlowItemFactory>, ElementProps<'div'> {
  /** Value of the cover, unique on the shelf */
  value: CoverFlowValue;

  /** Name of the cover: what a screen reader says and what `CoverFlow.Label` shows */
  label: string;

  /** Second line of the label, read after the name */
  description?: string;

  /** The cover is seen and never rests at the centre, `false` by default */
  disabled?: boolean;

  /** The cover. A direct `img` or `svg` fills it */
  children?: React.ReactNode;
}

export type CoverFlowItemFactory = Factory<{
  props: CoverFlowItemProps;
  ref: HTMLDivElement;
  stylesNames: CoverFlowItemStylesNames;
  compound: true;
}>;

export const CoverFlowItem = factory<CoverFlowItemFactory>((_props) => {
  const index = useContext(CoverFlowIndexContext);
  if (index === null) {
    if (process.env.NODE_ENV !== 'production') {
      // oxlint-disable-next-line no-console
      console.error(
        `[@gfazioli/mantine-cover-flow] CoverFlow.Item "${_props.label}" is not on the shelf: every child of CoverFlow that renders a cover needs the cover's own value and label props.`
      );
    }
    return null;
  }
  return <Cover {..._props} index={index} />;
});

function Cover({ index, ..._props }: CoverFlowItemProps & { index: number }) {
  const props = useProps('CoverFlowItem', null, _props);
  const {
    value,
    label,
    description,
    disabled,
    children,
    classNames,
    className,
    style,
    styles,
    vars,
    mod,
    ref,
    ...others
  } = props as typeof props & { ref?: React.Ref<HTMLDivElement> };
  const ctx = useCoverFlowContext();
  const { engine } = ctx;
  const element = useRef<HTMLDivElement>(null);

  // Computed once and never changed by a render: from here on the engine writes these.
  const [mounted] = useState(() => {
    const distance = index - engine.getPosition();
    return {
      pose: coverPose(distance),
      off: isOffShelf(distance, ctx.side),
      active: index === engine.getActiveIndex(),
    };
  });

  useIsomorphicEffect(() => engine.register(value, element.current!), [engine, value]);

  const id = `${ctx.id}-${index}`;
  const stylesApi = { classNames, styles };

  return (
    <Box
      {...ctx.getStyles('item', { className, style: [mounted.pose, style], ...stylesApi })}
      __vars={{ '--cf-mirror': `-moz-element(#${id}-cover)` }}
      role="option"
      aria-label={description ? `${label}, ${description}` : label}
      aria-selected={value === ctx.value}
      aria-disabled={disabled || undefined}
      aria-setsize={ctx.entries.length}
      aria-posinset={index + 1}
      mod={[{ disabled, off: mounted.off, active: mounted.active }, mod]}
      {...others}
      id={id}
      ref={useMergedRef(element, ref)}
    >
      <div {...ctx.getStyles('cover', stylesApi)} id={`${id}-cover`}>
        {children}
      </div>
    </Box>
  );
}

CoverFlowItem.displayName = 'CoverFlowItem';
