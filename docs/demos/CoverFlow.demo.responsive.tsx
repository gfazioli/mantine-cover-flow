import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { MantineDemo } from '@mantinex/demo';
import { ALBUMS, coversFile } from './_covers';

const code = `
import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { albums } from './albums';

function Demo() {
  return (
    <CoverFlow
      defaultValue="fisheye"
      itemWidth={{ base: 160, md: 220 }}
      angle={{ base: 50, md: 64 }}
      visibleItems={{ base: 3, md: 9 }}
    >
      {albums.map((album) => (
        <CoverFlow.Item key={album.value} value={album.value} label={album.label}>
          <img src={album.src} alt="" />
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
    </CoverFlow>
  );
}
`;

function Demo() {
  return (
    <CoverFlow
      defaultValue="fisheye"
      itemWidth={{ base: 160, md: 220 }}
      angle={{ base: 50, md: 64 }}
      visibleItems={{ base: 3, md: 9 }}
    >
      {ALBUMS.map((album) => (
        <CoverFlow.Item key={album.value} value={album.value} label={album.label}>
          <img src={album.src} alt="" />
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
    </CoverFlow>
  );
}

export const responsive: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, coversFile('albums', ALBUMS)],
  defaultExpanded: false,
};
