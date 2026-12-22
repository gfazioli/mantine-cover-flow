import {
  filterProps,
  getBaseValue,
  getSortedBreakpoints,
  InlineStyles,
  keys,
  useMantineTheme,
  type StyleProp,
} from '@mantine/core';
import React from 'react';
import { clamp } from './geometry';

export interface CoverFlowDimensions {
  itemWidth?: StyleProp<number | string>;
  ratio?: StyleProp<number>;
  angle?: StyleProp<number>;
  spacing?: StyleProp<number>;
  depth?: StyleProp<number>;
  centerScale?: StyleProp<number>;
  visibleItems?: StyleProp<number>;
}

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

export const DIMENSIONS = keys(VARIABLES);

interface CoverFlowMediaVariablesProps extends CoverFlowDimensions {
  selector: string;
}

export function CoverFlowMediaVariables({ selector, ...dimensions }: CoverFlowMediaVariablesProps) {
  const theme = useMantineTheme();

  const styles: Record<string, string | undefined> = {};
  const queries: Record<string, Record<string, string>> = {};

  DIMENSIONS.forEach((prop) => {
    const [variable, toCss] = VARIABLES[prop];
    const value = dimensions[prop] as StyleProp<number | string> | undefined;
    const base = getBaseValue(value);
    styles[variable] = base === undefined ? undefined : toCss(base);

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

  return <InlineStyles styles={filterProps(styles)} media={media} selector={selector} />;
}

/** The largest value of a responsive prop: the covers to mount for every breakpoint. */
export function getLargestValue(value: StyleProp<number> | undefined, fallback: number): number {
  const values =
    typeof value === 'object' && value !== null
      ? Object.values(value as Record<string, number | undefined>)
      : [value];
  const numbers = values.filter((item): item is number => typeof item === 'number');
  return numbers.length ? Math.max(...numbers) : fallback;
}
