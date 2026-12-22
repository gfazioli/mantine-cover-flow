import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { MantineDemo } from '@mantinex/demo';
import { CoverFlowStylesApi } from '../styles-api/CoverFlow.styles-api';
import { ALBUMS } from './_covers';

const code = `
import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { albums } from './albums';

function Demo() {
  return (
    <CoverFlow defaultValue="fisheye"{{props}}>
      {albums.map((album) => (
        <CoverFlow.Item key={album.value} value={album.value} label={album.label} description={album.description}>
          <img src={album.src} alt="" />
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
      <CoverFlow.Scrubber />
    </CoverFlow>
  );
}
`;

function Demo(props: any) {
  return (
    <CoverFlow defaultValue="fisheye" {...props}>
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

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  component: Demo,
  code: code,
  data: CoverFlowStylesApi,
};
