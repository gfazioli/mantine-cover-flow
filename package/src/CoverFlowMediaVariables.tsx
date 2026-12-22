import {
  getBaseValue,
  getSortedBreakpoints,
  InlineStyles,
  keys,
  useMantineTheme,
  type StyleProp,
} from '@mantine/core';
import React from 'react';
import type { CoverFlowBaseProps } from './CoverFlow';
import { clamp } from './geometry';

type CoverFlowDimensions = Pick<
  CoverFlowBaseProps,
  'itemWidth' | 'ratio' | 'angle' | 'spacing' | 'depth' | 'centerScale' | 'visibleItems'
>;

const VARIABLES: Record<keyof CoverFlowDimensions, [string, (value: any) => string]> = {
  itemWidth: ['--cf-item-width', (value) => (typeof value === 'number' ? `${value}px` : value)],
  ratio: ['--cf-ratio', String],
  // At 90 degrees a cover is edge-on: nothing to see and nothing to click.
  angle: ['--cf-angle', (value: number) => `${clamp(value, 0, 85)}deg`],
  spacing: ['--cf-spacing', String],
  depth: ['--cf-depth', String],
  centerScale: ['--cf-center-scale', String],
  visibleItems: ['--cf-visible', String],
};

const DIMENSIONS = keys(VARIABLES);

interface CoverFlowMediaVariablesProps extends CoverFlowDimensions {
  selector: string;

  /** What an object with no `base` starts from */
  defaults: Record<keyof CoverFlowDimensions, number>;
}

export function CoverFlowMediaVariables({
  selector,
  defaults,
  ...dimensions
}: CoverFlowMediaVariablesProps) {
  const theme = useMantineTheme();

  const styles: Record<string, string> = {};
  const queries: Record<string, Record<string, string>> = {};

  DIMENSIONS.forEach((prop) => {
    const [variable, toCss] = VARIABLES[prop];
    const value = dimensions[prop] as StyleProp<number | string> | undefined;
    styles[variable] = toCss(getBaseValue(value) ?? defaults[prop]);

    if (typeof value === 'object' && value !== null) {
      keys(theme.breakpoints).forEach((breakpoint) => {
        const at = (value as Record<string, number | string | undefined>)[breakpoint];
        if (at !== undefined) {
          queries[breakpoint] = { ...queries[breakpoint], [variable]: toCss(at) };
        }
      });
    }
  });

  const media = getSortedBreakpoints(keys(queries), theme.breakpoints).map((breakpoint) => ({
    query: `(min-width: ${theme.breakpoints[breakpoint.value]})`,
    styles: queries[breakpoint.value],
  }));

  return <InlineStyles styles={styles} media={media} selector={selector} />;
}

/** The largest value of a responsive prop: the covers to mount for every breakpoint. */
export function getLargestValue(value: StyleProp<number> | undefined, fallback: number): number {
  const values =
    typeof value === 'object' && value !== null
      ? Object.values({ base: fallback, ...(value as Record<string, number | undefined>) })
      : [value];
  const numbers = values.filter((item): item is number => typeof item === 'number');
  return numbers.length ? Math.max(...numbers) : fallback;
}
