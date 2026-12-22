import { Button, Center } from '@mantine/core';
import React, { useState } from 'react';
import { CoverFlow, type CoverFlowProps } from './index';

export default {
  title: 'Components/CoverFlow',
  args: {
    itemWidth: 220,
    ratio: 1,
    angle: 64,
    spacing: 0.28,
    depth: 0.9,
    centerScale: 1,
    visibleItems: 9,
    shade: 0.35,
    momentum: 1,
    withReflection: true,
    fadeEdges: true,
    withWheel: true,
    disabled: false,
  },
};

const COLORS = ['blue', 'teal', 'grape', 'orange', 'pink', 'cyan', 'lime', 'red', 'indigo'];

const covers = (count: number, disabled: number[] = []) =>
  Array.from({ length: count }, (_, i) => (
    <CoverFlow.Item
      key={i}
      value={i}
      label={`Cover ${i + 1}`}
      description={COLORS[i % COLORS.length]}
      disabled={disabled.includes(i)}
    >
      <Center h="100%" bg={`${COLORS[i % COLORS.length]}.7`} c="white" fz={64} fw={800}>
        {i + 1}
      </Center>
    </CoverFlow.Item>
  ));

export const Default = (props: CoverFlowProps) => (
  <CoverFlow {...props} defaultValue={4}>
    {covers(12)}
    <CoverFlow.Label />
    <CoverFlow.Scrubber />
  </CoverFlow>
);

export const ManyCovers = (props: CoverFlowProps) => (
  <CoverFlow {...props} defaultValue={60}>
    {covers(120)}
    <CoverFlow.Label />
    <CoverFlow.Scrubber />
  </CoverFlow>
);

export const DisabledCovers = (props: CoverFlowProps) => (
  <CoverFlow {...props}>{covers(9, [0, 3, 4, 8])}</CoverFlow>
);

export const OneCover = (props: CoverFlowProps) => (
  <CoverFlow {...props}>
    {covers(1)}
    <CoverFlow.Label />
    <CoverFlow.Scrubber />
  </CoverFlow>
);

export const RightToLeft = (props: CoverFlowProps) => (
  <div dir="rtl">
    <CoverFlow {...props} defaultValue={2}>
      {covers(9)}
      <CoverFlow.Label />
      <CoverFlow.Scrubber />
    </CoverFlow>
  </div>
);

export const RefusedValue = (props: CoverFlowProps) => (
  <CoverFlow {...props} value={2}>
    {covers(9)}
    <CoverFlow.Label />
  </CoverFlow>
);

export const CoversThatChange = (props: CoverFlowProps) => {
  const [names, setNames] = useState([1, 2, 3, 4, 5]);
  return (
    <>
      <CoverFlow {...props} defaultValue={3}>
        {names.map((name) => (
          <CoverFlow.Item key={name} value={name} label={`Cover ${name}`}>
            <Center h="100%" bg="blue.7" c="white" fz={64}>
              {name}
            </Center>
          </CoverFlow.Item>
        ))}
        <CoverFlow.Label />
      </CoverFlow>
      <Button onClick={() => setNames((all) => [all[0] - 1, ...all])}>Add before</Button>
      <Button onClick={() => setNames((all) => all.filter((name) => name !== 3))}>Remove 3</Button>
    </>
  );
};
