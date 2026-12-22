import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { Led } from '@gfazioli/mantine-led';
import { QRCode } from '@gfazioli/mantine-qr-code';
import { Spinner } from '@gfazioli/mantine-spinner';
import { Center, ColorPicker, Group, RingProgress, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { Led } from '@gfazioli/mantine-led';
import { QRCode } from '@gfazioli/mantine-qr-code';
import { Spinner } from '@gfazioli/mantine-spinner';
import { Center, ColorPicker, Group, RingProgress, Text } from '@mantine/core';
import '@gfazioli/mantine-led/styles.css';
import '@gfazioli/mantine-qr-code/styles.css';
import '@gfazioli/mantine-spinner/styles.css';

const covers = [
  {
    value: 'color',
    label: 'Color picker',
    view: <ColorPicker defaultValue="#4c6ef5" size="xs" data-no-drag />,
  },
  {
    value: 'progress',
    label: 'Progress',
    view: (
      <RingProgress
        size={150}
        thickness={16}
        roundCaps
        sections={[{ value: 68, color: 'teal' }]}
        label={
          <Text ta="center" fw={700}>
            68%
          </Text>
        }
      />
    ),
  },
  { value: 'qr-code', label: 'QR code', view: <QRCode value="https://mantine.dev" size={150} /> },
  { value: 'spinner', label: 'Spinner', view: <Spinner size={120} /> },
  {
    value: 'led',
    label: 'LED',
    view: (
      <Group>
        {['red', 'yellow', 'green'].map((color) => (
          <Led key={color} size="xl" color={color} animate />
        ))}
      </Group>
    ),
  },
];

function Demo() {
  return (
    <CoverFlow defaultValue="qr-code" ariaLabel="Widgets">
      {covers.map((cover) => (
        <CoverFlow.Item key={cover.value} value={cover.value} label={cover.label}>
          <Center h="100%" bg="var(--mantine-color-body)">
            {cover.view}
          </Center>
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
    </CoverFlow>
  );
}
`;

const covers = [
  {
    value: 'color',
    label: 'Color picker',
    view: <ColorPicker defaultValue="#4c6ef5" size="xs" data-no-drag />,
  },
  {
    value: 'progress',
    label: 'Progress',
    view: (
      <RingProgress
        size={150}
        thickness={16}
        roundCaps
        sections={[{ value: 68, color: 'teal' }]}
        label={
          <Text ta="center" fw={700}>
            68%
          </Text>
        }
      />
    ),
  },
  { value: 'qr-code', label: 'QR code', view: <QRCode value="https://mantine.dev" size={150} /> },
  { value: 'spinner', label: 'Spinner', view: <Spinner size={120} /> },
  {
    value: 'led',
    label: 'LED',
    view: (
      <Group>
        {['red', 'yellow', 'green'].map((color) => (
          <Led key={color} size="xl" color={color} animate />
        ))}
      </Group>
    ),
  },
];

function Demo() {
  return (
    <CoverFlow defaultValue="qr-code" ariaLabel="Widgets">
      {covers.map((cover) => (
        <CoverFlow.Item key={cover.value} value={cover.value} label={cover.label}>
          <Center h="100%" bg="var(--mantine-color-body)">
            {cover.view}
          </Center>
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
    </CoverFlow>
  );
}

export const live: MantineDemo = {
  type: 'code',
  component: Demo,
  code: code,
  defaultExpanded: false,
};
