import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { Badge, Button, Card, Group, Progress, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';
import { MINIATURE_SOURCE } from './_miniature.source';
import { Miniature, type MiniatureProps } from './Miniature';

const code = `
import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { Badge, Button, Card, Group, Progress, Stack, Text } from '@mantine/core';
import { useState } from 'react';
import { Miniature, type MiniatureProps } from './Miniature';

const themes = [
  { color: 'blue', label: 'Harbour', layout: 'dashboard' },
  { color: 'teal', label: 'Meadow', layout: 'mail' },
  { color: 'grape', label: 'Orchid', layout: 'chat' },
  { color: 'orange', label: 'Market', layout: 'shop' },
  { color: 'pink', label: 'Blossom', layout: 'calendar' },
] satisfies (MiniatureProps & { label: string })[];

function Demo() {
  const [color, setColor] = useState<string | number>('grape');

  return (
    <Stack align="center">
      <CoverFlow value={color} onChange={setColor} itemWidth={190} radius="md" ariaLabel="Theme">
        {themes.map((theme) => (
          <CoverFlow.Item key={theme.color} value={theme.color} label={theme.label}>
            <Miniature color={theme.color} layout={theme.layout} />
          </CoverFlow.Item>
        ))}
        <CoverFlow.Label />
      </CoverFlow>
      <Card withBorder w="100%" maw={340}>
        <Group justify="space-between">
          <Text fw={600}>Your workspace</Text>
          <Badge color={color as string}>{color}</Badge>
        </Group>
        <Progress value={64} color={color as string} my="md" />
        <Button color={color as string}>Apply</Button>
      </Card>
    </Stack>
  );
}
`;

const themes = [
  { color: 'blue', label: 'Harbour', layout: 'dashboard' },
  { color: 'teal', label: 'Meadow', layout: 'mail' },
  { color: 'grape', label: 'Orchid', layout: 'chat' },
  { color: 'orange', label: 'Market', layout: 'shop' },
  { color: 'pink', label: 'Blossom', layout: 'calendar' },
] satisfies (MiniatureProps & { label: string })[];

function Demo() {
  const [color, setColor] = useState<string | number>('grape');

  return (
    <Stack align="center">
      <CoverFlow value={color} onChange={setColor} itemWidth={190} radius="md" ariaLabel="Theme">
        {themes.map((theme) => (
          <CoverFlow.Item key={theme.color} value={theme.color} label={theme.label}>
            <Miniature color={theme.color} layout={theme.layout} />
          </CoverFlow.Item>
        ))}
        <CoverFlow.Label />
      </CoverFlow>
      <Card withBorder w="100%" maw={340}>
        <Group justify="space-between">
          <Text fw={600}>Your workspace</Text>
          <Badge color={color as string}>{color}</Badge>
        </Group>
        <Progress value={64} color={color as string} my="md" />
        <Button color={color as string}>Apply</Button>
      </Card>
    </Stack>
  );
}

export const controlled: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', language: 'tsx', code },
    { fileName: 'Miniature.tsx', language: 'tsx', code: MINIATURE_SOURCE },
  ],
  defaultExpanded: false,
};
