import albumAmberLamp from '../assets/covers/album-amber-lamp.svg';
import albumAurora from '../assets/covers/album-aurora.svg';
import albumBlueHour from '../assets/covers/album-blue-hour.svg';
import albumDeepStack from '../assets/covers/album-deep-stack.svg';
import albumEndlessTape from '../assets/covers/album-endless-tape.svg';
import albumFisheye from '../assets/covers/album-fisheye.svg';
import albumMeditation from '../assets/covers/album-meditation.svg';
import albumMirrorLake from '../assets/covers/album-mirror-lake.svg';
import albumNightBus from '../assets/covers/album-night-bus.svg';
import albumPageCurl from '../assets/covers/album-page-curl.svg';
import albumPaperMoon from '../assets/covers/album-paper-moon.svg';
import albumThreeOrbits from '../assets/covers/album-three-orbits.svg';
import albumWheel from '../assets/covers/album-wheel.svg';
import bookDarkMatter from '../assets/covers/book-dark-matter.svg';
import bookElevenDoors from '../assets/covers/book-eleven-doors.svg';
import bookFieldNotes from '../assets/covers/book-field-notes.svg';
import bookLettersHome from '../assets/covers/book-letters-home.svg';
import bookNoon from '../assets/covers/book-noon.svg';
import bookQuietRooms from '../assets/covers/book-quiet-rooms.svg';
import bookSmallTides from '../assets/covers/book-small-tides.svg';
import bookTheRedMargin from '../assets/covers/book-the-red-margin.svg';
import bookVioletHour from '../assets/covers/book-violet-hour.svg';
import slide1 from '../assets/covers/slide-1.svg';
import slide2 from '../assets/covers/slide-2.svg';
import slide3 from '../assets/covers/slide-3.svg';
import slide4 from '../assets/covers/slide-4.svg';
import slide5 from '../assets/covers/slide-5.svg';
import slide6 from '../assets/covers/slide-6.svg';
import slide7 from '../assets/covers/slide-7.svg';
import slide8 from '../assets/covers/slide-8.svg';
import slide9 from '../assets/covers/slide-9.svg';

// Drawn for these demos: no photo and no third-party art.

export interface CoverArt {
  value: string;
  label: string;
  description: string;
  src: string;
}

export const ALBUMS: CoverArt[] = [
  { value: 'blue-hour', label: 'Blue Hour', description: 'Nova Kline', src: albumBlueHour.src },
  {
    value: 'amber-lamp',
    label: 'Amber Lamp',
    description: 'The Showroom',
    src: albumAmberLamp.src,
  },
  { value: 'page-curl', label: 'Page Curl', description: 'Folio', src: albumPageCurl.src },
  { value: 'deep-stack', label: 'Deep Stack', description: 'Depth', src: albumDeepStack.src },
  { value: 'fisheye', label: 'Fisheye', description: 'Lens', src: albumFisheye.src },
  { value: 'wheel', label: 'Wheel', description: 'Momentum', src: albumWheel.src },
  {
    value: 'three-orbits',
    label: 'Three Orbits',
    description: 'Close to Home',
    src: albumThreeOrbits.src,
  },
  {
    value: 'meditation',
    label: 'Meditation',
    description: 'Software Failure',
    src: albumMeditation.src,
  },
  { value: 'aurora', label: 'Aurora', description: 'Scene', src: albumAurora.src },
  {
    value: 'endless-tape',
    label: 'Endless Tape',
    description: 'Marquee',
    src: albumEndlessTape.src,
  },
  {
    value: 'mirror-lake',
    label: 'Mirror Lake',
    description: 'Reflection',
    src: albumMirrorLake.src,
  },
  { value: 'paper-moon', label: 'Paper Moon', description: 'Cut & Fold', src: albumPaperMoon.src },
  { value: 'night-bus', label: 'Night Bus', description: 'Line 9', src: albumNightBus.src },
];

export const BOOKS: CoverArt[] = [
  { value: 'small-tides', label: 'Small Tides', description: 'Ida Moor', src: bookSmallTides.src },
  {
    value: 'the-red-margin',
    label: 'The Red Margin',
    description: 'J. Farrow',
    src: bookTheRedMargin.src,
  },
  { value: 'field-notes', label: 'Field Notes', description: 'Lena Osk', src: bookFieldNotes.src },
  { value: 'noon', label: 'Noon', description: 'T. Marlow', src: bookNoon.src },
  {
    value: 'letters-home',
    label: 'Letters Home',
    description: 'R. Quill',
    src: bookLettersHome.src,
  },
  { value: 'dark-matter', label: 'Dark Matter', description: 'Ana Voss', src: bookDarkMatter.src },
  {
    value: 'violet-hour',
    label: 'Violet Hour',
    description: 'Cy Laurent',
    src: bookVioletHour.src,
  },
  {
    value: 'eleven-doors',
    label: 'Eleven Doors',
    description: 'M. Adler',
    src: bookElevenDoors.src,
  },
  { value: 'quiet-rooms', label: 'Quiet Rooms', description: 'Nils Berg', src: bookQuietRooms.src },
];

export const SLIDES: CoverArt[] = [
  { value: 'slide-1', label: 'Kick-off', description: 'Slide 1', src: slide1.src },
  { value: 'slide-2', label: 'Growth', description: 'Slide 2', src: slide2.src },
  { value: 'slide-3', label: 'Two columns', description: 'Slide 3', src: slide3.src },
  { value: 'slide-4', label: 'Three cards', description: 'Slide 4', src: slide4.src },
  { value: 'slide-5', label: 'Share', description: 'Slide 5', src: slide5.src },
  { value: 'slide-6', label: 'Trend', description: 'Slide 6', src: slide6.src },
  { value: 'slide-7', label: 'One idea', description: 'Slide 7', src: slide7.src },
  { value: 'slide-8', label: 'Table', description: 'Slide 8', src: slide8.src },
  { value: 'slide-9', label: 'Thank you', description: 'Slide 9', src: slide9.src },
];

/** The data file a demo imports, as its own code tab. The docs import the files instead, for their base path. */
export const coversFile = (name: 'albums' | 'books' | 'slides', covers: CoverArt[]) => ({
  fileName: `${name}.ts`,
  language: 'tsx' as const,
  code: `export const ${name} = [
${covers
  .map(
    ({ value, label, description }) =>
      `  { value: '${value}', label: '${label}', description: '${description}', src: '/covers/${value}.svg' },`
  )
  .join('\n')}
];
`,
});
