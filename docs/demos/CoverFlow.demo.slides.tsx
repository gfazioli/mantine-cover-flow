import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { Box, Slider, Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';
import { SLIDES, coversFile } from './_covers';

const code = `
import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { Box, Slider, Stack } from '@mantine/core';
import { useState } from 'react';
import { slides } from './slides';

function Demo() {
  const [width, setWidth] = useState(560);

  return (
    <Stack>
      <Box w={width} maw="100%" mx="auto">
        <CoverFlow ratio={16 / 9} itemWidth={320} defaultValue="slide-5" ariaLabel="Slides">
          {slides.map((slide) => (
            <CoverFlow.Item
              key={slide.value}
              value={slide.value}
              label={slide.label}
              description={slide.description}
            >
              <img src={slide.src} alt="" />
            </CoverFlow.Item>
          ))}
          <CoverFlow.Label />
        </CoverFlow>
      </Box>
      <Slider
        value={width}
        onChange={setWidth}
        min={280}
        max={720}
        label={(value) => \`\${value}px\`}
        thumbLabel="Width of the container"
      />
    </Stack>
  );
}
`;

function Demo() {
  const [width, setWidth] = useState(560);

  return (
    <Stack>
      <Box w={width} maw="100%" mx="auto">
        <CoverFlow ratio={16 / 9} itemWidth={320} defaultValue="slide-5" ariaLabel="Slides">
          {SLIDES.map((slide) => (
            <CoverFlow.Item
              key={slide.value}
              value={slide.value}
              label={slide.label}
              description={slide.description}
            >
              <img src={slide.src} alt="" />
            </CoverFlow.Item>
          ))}
          <CoverFlow.Label />
        </CoverFlow>
      </Box>
      <Slider
        value={width}
        onChange={setWidth}
        min={280}
        max={720}
        label={(value) => `${value}px`}
        thumbLabel="Width of the container"
      />
    </Stack>
  );
}

export const slides: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, coversFile('slides', SLIDES)],
  defaultExpanded: false,
};
