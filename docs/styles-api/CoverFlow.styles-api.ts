import type { CoverFlowFactory } from '@gfazioli/mantine-cover-flow';
import type { StylesApiData } from '../components/styles-api.types';

export const CoverFlowStylesApi: StylesApiData<CoverFlowFactory> = {
  selectors: {
    root: 'Root element, the container the covers are sized on',
    stage: 'The listbox: it takes the focus and every gesture, and draws the focus ring',
    scene: 'Box with the perspective and the mask that fades the edges and the reflections',
    item: "CoverFlow.Item root, an option of the listbox: its transform, opacity, filter and z-index are the shelf's, so style the cover",
    cover: 'Face of a cover, with its radius, shadow and background',
    label: 'CoverFlow.Label root',
    labelTitle: 'First line of the label',
    labelDescription: 'Second line of the label',
    scrubber: 'CoverFlow.Scrubber root, the area that can be pressed',
    scrubberTrack: 'Track of the scrubber',
    scrubberRail: 'Invisible rail that carries the thumb along the track',
    scrubberThumb: 'Thumb of the scrubber',
  },

  vars: {
    root: {
      '--cf-item-width': 'Largest width of a cover',
      '--cf-ratio': 'Width / height of a cover',
      '--cf-angle': 'Turn of the side covers',
      '--cf-spacing': 'Step between two side covers, in cover widths',
      '--cf-depth': 'How far back the side covers stand, in cover widths',
      '--cf-center-scale': 'Scale of the cover at the centre',
      '--cf-visible': 'Covers at full opacity, the centre included',
      '--cf-shade': 'How much darker the side covers are',
      '--cf-radius': 'Radius of the covers',
      '--cf-reflection-opacity': 'Opacity of the reflection where the covers stand',
      '--cf-reflection-size': "Share of a cover's height that is mirrored",
    },
  },

  modifiers: [
    { modifier: 'data-with-reflection', selector: 'root', condition: '`withReflection` is set' },
    { modifier: 'data-fade-edges', selector: 'root', condition: '`fadeEdges` is set' },
    { modifier: 'data-disabled', selector: 'root', condition: '`disabled` is set' },
    { modifier: 'data-single', selector: 'root', condition: 'There are fewer than two covers' },
    { modifier: 'data-moving', selector: 'stage', condition: 'The covers are moving' },
    { modifier: 'data-dragging', selector: 'stage', condition: 'The shelf is being dragged' },
    { modifier: 'data-active', selector: 'item', condition: 'The cover is at the centre' },
    { modifier: 'data-off', selector: 'item', condition: 'The cover is too far to be displayed' },
    {
      modifier: 'data-disabled',
      selector: 'item',
      condition: '`disabled` is set on CoverFlow.Item',
    },
  ],
};
