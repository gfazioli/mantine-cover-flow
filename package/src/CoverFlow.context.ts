import { createSafeContext, type GetStylesApi } from '@mantine/core';
import { createContext } from 'react';
import type { CoverFlowFactory } from './CoverFlow';
import type { CoverFlowEngine, CoverFlowEntry, CoverFlowValue } from './engine';

export interface CoverFlowContextValue {
  getStyles: GetStylesApi<CoverFlowFactory>;
  engine: CoverFlowEngine;
  entries: CoverFlowEntry[];
  value: CoverFlowValue | null;
  /** Prefix of the covers' ids, safe in a CSS selector */
  id: string;
  /** The cover at the centre in the first render */
  start: number;
  /** Covers on each side, for the largest `visibleItems` */
  side: number;
}

export const [CoverFlowProvider, useCoverFlowContext] = createSafeContext<CoverFlowContextValue>(
  'CoverFlow component was not found in tree'
);

/** The place of a cover on the shelf, given by the root around each child that has a `value`. */
export const CoverFlowIndexContext = createContext<number | null>(null);
