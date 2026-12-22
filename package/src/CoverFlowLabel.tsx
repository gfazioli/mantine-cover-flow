import {
  Box,
  factory,
  useProps,
  type BoxProps,
  type CompoundStylesApiProps,
  type ElementProps,
  type Factory,
} from '@mantine/core';
import React, { useSyncExternalStore } from 'react';
import { useCoverFlowContext } from './CoverFlow.context';
import type { CoverFlowEntry } from './engine';

export type CoverFlowLabelStylesNames = 'label' | 'labelTitle' | 'labelDescription';

export interface CoverFlowLabelProps
  extends
    BoxProps,
    CompoundStylesApiProps<CoverFlowLabelFactory>,
    Omit<ElementProps<'div'>, 'children'> {
  /** Replaces the two lines, called with the cover at the centre and its index */
  children?: (item: CoverFlowEntry & { index: number }) => React.ReactNode;
}

export type CoverFlowLabelFactory = Factory<{
  props: CoverFlowLabelProps;
  ref: HTMLDivElement;
  stylesNames: CoverFlowLabelStylesNames;
  compound: true;
}>;

export const CoverFlowLabel = factory<CoverFlowLabelFactory>((_props) => {
  const { children, classNames, className, style, styles, vars, ...others } = useProps(
    'CoverFlowLabel',
    null,
    _props
  );
  const ctx = useCoverFlowContext();
  const index = useSyncExternalStore(
    ctx.engine.subscribeActive,
    ctx.engine.getActiveIndex,
    () => ctx.start
  );
  const entry = ctx.entries[index];
  const stylesApi = { classNames, styles };

  return (
    <Box {...ctx.getStyles('label', { className, style, ...stylesApi })} {...others}>
      {entry && children?.({ ...entry, index })}
      {entry && !children && (
        <>
          <div {...ctx.getStyles('labelTitle', stylesApi)}>{entry.label}</div>
          <div {...ctx.getStyles('labelDescription', stylesApi)}>{entry.description}</div>
        </>
      )}
    </Box>
  );
});

CoverFlowLabel.displayName = 'CoverFlowLabel';
