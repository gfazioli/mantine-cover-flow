import { useState } from 'react';
import { CoverFlowEngine, type CoverFlowController } from './engine';

/**
 * A stable controller for one `CoverFlow`: pass it to the `controller` prop. Its methods can be
 * handed to an event as they are, and none of them renders the component that calls the hook.
 */
export function useCoverFlow(): CoverFlowController {
  const [controller] = useState(() => new CoverFlowEngine());
  return controller;
}
