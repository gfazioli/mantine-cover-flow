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
import React, { useRef, useState } from 'react';
import { useCoverFlowContext } from './CoverFlow.context';
import { clamp, railTransform, round4 } from './geometry';

export type CoverFlowScrubberStylesNames =
  | 'scrubber'
  | 'scrubberTrack'
  | 'scrubberRail'
  | 'scrubberThumb';

export interface CoverFlowScrubberProps
  extends BoxProps, CompoundStylesApiProps<CoverFlowScrubberFactory>, ElementProps<'div'> {}

export type CoverFlowScrubberFactory = Factory<{
  props: CoverFlowScrubberProps;
  ref: HTMLDivElement;
  stylesNames: CoverFlowScrubberStylesNames;
  compound: true;
}>;

export const CoverFlowScrubber = factory<CoverFlowScrubberFactory>((_props) => {
  const props = useProps('CoverFlowScrubber', null, _props);
  const { classNames, className, style, styles, vars, children, ref, ...others } =
    props as typeof props & { ref?: React.Ref<HTMLDivElement> };
  const ctx = useCoverFlowContext();
  const { engine } = ctx;
  const count = ctx.entries.length;
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  // As for the covers: the first render places the rail, the engine moves it.
  const [transform] = useState(() => railTransform(engine.getPosition(), count));

  useIsomorphicEffect(
    () => engine.attachScrubber(root.current!, rail.current!, thumb.current!),
    [engine]
  );

  const stylesApi = { classNames, styles };

  return (
    <Box
      {...ctx.getStyles('scrubber', { className, style, ...stylesApi })}
      __vars={{ '--cf-thumb': `max(28px, ${round4(clamp(160 / Math.max(1, count), 6.4, 80))}%)` }}
      // A pointer shortcut: the keyboard and the screen reader have the listbox.
      aria-hidden
      {...others}
      ref={useMergedRef(root, ref)}
    >
      <div {...ctx.getStyles('scrubberTrack', stylesApi)} />
      <div {...ctx.getStyles('scrubberRail', { ...stylesApi, style: { transform } })} ref={rail}>
        <div {...ctx.getStyles('scrubberThumb', stylesApi)} ref={thumb} />
      </div>
    </Box>
  );
});

CoverFlowScrubber.displayName = 'CoverFlowScrubber';
