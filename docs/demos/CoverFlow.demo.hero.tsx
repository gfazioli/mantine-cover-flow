import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { MantineDemo } from '@mantinex/demo';
import { ALBUMS, coversFile } from './_covers';

const code = `
import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { albums } from './albums';

function Demo() {
  return (
    <CoverFlow defaultValue="three-orbits" ariaLabel="Albums">
      {albums.map((album) => (
        <CoverFlow.Item
          key={album.value}
          value={album.value}
          label={album.label}
          description={album.description}
        >
          <img src={album.src} alt="" />
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
      <CoverFlow.Scrubber />
    </CoverFlow>
  );
}
`;

function Demo() {
  return (
    <CoverFlow defaultValue="three-orbits" ariaLabel="Albums">
      {ALBUMS.map((album) => (
        <CoverFlow.Item
          key={album.value}
          value={album.value}
          label={album.label}
          description={album.description}
        >
          <img src={album.src} alt="" />
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
      <CoverFlow.Scrubber />
    </CoverFlow>
  );
}

export const hero: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, coversFile('albums', ALBUMS)],
  defaultExpanded: false,
};
