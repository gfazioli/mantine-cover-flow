import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { Badge, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';
import { ALBUMS, coversFile } from './_covers';

const code = `
import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { Badge, Group } from '@mantine/core';
import { useState } from 'react';
import { albums } from './albums';

function Demo() {
  const [changes, setChanges] = useState(0);
  const [crossings, setCrossings] = useState(0);

  return (
    <>
      <CoverFlow
        defaultValue="fisheye"
        onChange={() => setChanges((count) => count + 1)}
        onActiveChange={() => setCrossings((count) => count + 1)}
      >
        {albums.map((album) => (
          <CoverFlow.Item key={album.value} value={album.value} label={album.label}>
            <img src={album.src} alt="" />
          </CoverFlow.Item>
        ))}
      </CoverFlow>
      <Group justify="center" mt="md">
        <Badge size="lg" variant="light">
          onChange: {changes}
        </Badge>
        <Badge size="lg" variant="light" color="gray">
          onActiveChange: {crossings}
        </Badge>
      </Group>
    </>
  );
}
`;

function Demo() {
  const [changes, setChanges] = useState(0);
  const [crossings, setCrossings] = useState(0);

  return (
    <>
      <CoverFlow
        defaultValue="fisheye"
        onChange={() => setChanges((count) => count + 1)}
        onActiveChange={() => setCrossings((count) => count + 1)}
      >
        {ALBUMS.map((album) => (
          <CoverFlow.Item key={album.value} value={album.value} label={album.label}>
            <img src={album.src} alt="" />
          </CoverFlow.Item>
        ))}
      </CoverFlow>
      <Group justify="center" mt="md">
        <Badge size="lg" variant="light">
          onChange: {changes}
        </Badge>
        <Badge size="lg" variant="light" color="gray">
          onActiveChange: {crossings}
        </Badge>
      </Group>
    </>
  );
}

export const callbacks: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, coversFile('albums', ALBUMS)],
  defaultExpanded: false,
};
