import { CoverFlow, useCoverFlow } from '@gfazioli/mantine-cover-flow';
import { Box, Button, Group } from '@mantine/core';
import { clamp } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';
import { useEffect, useRef } from 'react';
import { ALBUMS, coversFile } from './_covers';

const code = `
import { CoverFlow, useCoverFlow } from '@gfazioli/mantine-cover-flow';
import { Box, Button, Group } from '@mantine/core';
import { clamp } from '@mantine/hooks';
import { useEffect, useRef } from 'react';
import { albums } from './albums';

// A color for each cover: the background blends the two nearest ones.
const colors = [
  '#1c4f9c',
  '#b86a10',
  '#c2255c',
  '#5f3dc4',
  '#087f5b',
  '#e03131',
  '#3b2a7a',
  '#5c1010',
  '#2a6f7a',
  '#e8590c',
  '#6b7680',
  '#9c36b5',
  '#c79a12',
];

function Demo() {
  const flow = useCoverFlow();
  const backdrop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const paint = (position: number) => {
      const at = clamp(position, 0, colors.length - 1);
      const from = colors[Math.floor(at)];
      const to = colors[Math.ceil(at)];
      // Written on the element: nothing renders while the shelf moves.
      backdrop.current!.style.background = \`color-mix(in oklab, \${to} \${(at % 1) * 100}%, \${from})\`;
    };
    paint(flow.getPosition());
    return flow.subscribe((state) => paint(state.position));
  }, [flow]);

  return (
    <Box ref={backdrop} p="md" pt="xl" style={{ borderRadius: 'var(--mantine-radius-md)' }}>
      <CoverFlow controller={flow} defaultValue="three-orbits">
        {albums.map((album) => (
          <CoverFlow.Item key={album.value} value={album.value} label={album.label}>
            <img src={album.src} alt="" />
          </CoverFlow.Item>
        ))}
      </CoverFlow>
      <Group justify="center">
        <Button variant="white" color="dark" onClick={flow.previous}>
          Previous
        </Button>
        <Button variant="white" color="dark" onClick={() => flow.scrollTo('blue-hour')}>
          First
        </Button>
        <Button variant="white" color="dark" onClick={flow.next}>
          Next
        </Button>
      </Group>
    </Box>
  );
}
`;

// A color for each cover: the background blends the two nearest ones.
const colors = [
  '#1c4f9c',
  '#b86a10',
  '#c2255c',
  '#5f3dc4',
  '#087f5b',
  '#e03131',
  '#3b2a7a',
  '#5c1010',
  '#2a6f7a',
  '#e8590c',
  '#6b7680',
  '#9c36b5',
  '#c79a12',
];

function Demo() {
  const flow = useCoverFlow();
  const backdrop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const paint = (position: number) => {
      const at = clamp(position, 0, colors.length - 1);
      const from = colors[Math.floor(at)];
      const to = colors[Math.ceil(at)];
      // Written on the element: nothing renders while the shelf moves.
      backdrop.current!.style.background = `color-mix(in oklab, ${to} ${(at % 1) * 100}%, ${from})`;
    };
    paint(flow.getPosition());
    return flow.subscribe((state) => paint(state.position));
  }, [flow]);

  return (
    <Box ref={backdrop} p="md" pt="xl" style={{ borderRadius: 'var(--mantine-radius-md)' }}>
      <CoverFlow controller={flow} defaultValue="three-orbits">
        {ALBUMS.map((album) => (
          <CoverFlow.Item key={album.value} value={album.value} label={album.label}>
            <img src={album.src} alt="" />
          </CoverFlow.Item>
        ))}
      </CoverFlow>
      <Group justify="center">
        <Button variant="white" color="dark" onClick={flow.previous}>
          Previous
        </Button>
        <Button variant="white" color="dark" onClick={() => flow.scrollTo('blue-hour')}>
          First
        </Button>
        <Button variant="white" color="dark" onClick={flow.next}>
          Next
        </Button>
      </Group>
    </Box>
  );
}

export const controller: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, coversFile('albums', ALBUMS)],
  defaultExpanded: false,
};
