import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { MantineDemo } from '@mantinex/demo';
import { SLIDES, coversFile } from './_covers';

const code = `
import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { slides } from './slides';

function Demo() {
  return (
    <CoverFlow defaultValue="slide-1" ratio={16 / 9} itemWidth={280}>
      {slides.map((slide, index) => (
        <CoverFlow.Item
          key={slide.value}
          value={slide.value}
          label={slide.label}
          description={index % 3 === 1 ? 'Locked' : 'Ready'}
          disabled={index % 3 === 1}
        >
          <img src={slide.src} alt="" />
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
    </CoverFlow>
  );
}
`;

function Demo() {
  return (
    <CoverFlow defaultValue="slide-1" ratio={16 / 9} itemWidth={280}>
      {SLIDES.map((slide, index) => (
        <CoverFlow.Item
          key={slide.value}
          value={slide.value}
          label={slide.label}
          description={index % 3 === 1 ? 'Locked' : 'Ready'}
          disabled={index % 3 === 1}
        >
          <img src={slide.src} alt="" />
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
    </CoverFlow>
  );
}

export const disabled: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, coversFile('slides', SLIDES)],
  defaultExpanded: false,
};
