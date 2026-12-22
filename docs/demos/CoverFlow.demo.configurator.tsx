import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { MantineDemo } from '@mantinex/demo';
import { ALBUMS, coversFile } from './_covers';

const code = `
import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { albums } from './albums';

function Demo() {
  return (
    <CoverFlow defaultValue="fisheye"{{props}}>
      {albums.map((album) => (
        <CoverFlow.Item key={album.value} value={album.value} label={album.label}>
          <img src={album.src} alt="" />
        </CoverFlow.Item>
      ))}
    </CoverFlow>
  );
}
`;

function Demo(props: any) {
  return (
    <CoverFlow defaultValue="fisheye" {...props}>
      {ALBUMS.map((album) => (
        <CoverFlow.Item key={album.value} value={album.value} label={album.label}>
          <img src={album.src} alt="" />
        </CoverFlow.Item>
      ))}
    </CoverFlow>
  );
}

const number = (prop: string, value: number, min: number, max: number, step: number) =>
  ({ type: 'number', prop, initialValue: value, libraryValue: value, min, max, step }) as const;
const boolean = (prop: string) =>
  ({ type: 'boolean', prop, initialValue: true, libraryValue: true }) as const;

export const configurator: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, coversFile('albums', ALBUMS)],
  controls: [
    number('itemWidth', 220, 120, 320, 10),
    number('angle', 64, 0, 85, 1),
    number('spacing', 0.28, 0.1, 1, 0.02),
    number('depth', 0.9, 0, 2, 0.1),
    number('centerScale', 1, 0.8, 1.5, 0.05),
    number('visibleItems', 9, 1, 13, 2),
    number('shade', 0.35, 0, 1, 0.05),
    { type: 'size', prop: 'radius', initialValue: 'sm', libraryValue: 'sm' },
    boolean('withReflection'),
    number('reflectionOpacity', 0.4, 0, 1, 0.05),
    number('reflectionSize', 0.4, 0, 1, 0.05),
    boolean('fadeEdges'),
    number('momentum', 1, 0, 2, 0.1),
  ],
};
