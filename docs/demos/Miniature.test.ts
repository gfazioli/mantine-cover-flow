import { expect, it } from '@jest/globals';
import { MINIATURE_SOURCE } from './_miniature.source';
import { readFileSync } from 'fs';
import { join } from 'path';

it('shows the code that the demo runs', () => {
  const file = readFileSync(join(__dirname, 'Miniature.tsx'), 'utf8');
  expect(MINIATURE_SOURCE.trim()).toBe(file.trim());
});
