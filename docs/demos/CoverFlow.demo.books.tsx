import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { MantineDemo } from '@mantinex/demo';
import { BOOKS, coversFile } from './_covers';

const code = `
import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { books } from './books';

function Demo() {
  return (
    <CoverFlow ratio={2 / 3} itemWidth={180} defaultValue="letters-home" ariaLabel="Books">
      {books.map((book) => (
        <CoverFlow.Item
          key={book.value}
          value={book.value}
          label={book.label}
          description={book.description}
        >
          <img src={book.src} alt="" />
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
    </CoverFlow>
  );
}
`;

function Demo() {
  return (
    <CoverFlow ratio={2 / 3} itemWidth={180} defaultValue="letters-home" ariaLabel="Books">
      {BOOKS.map((book) => (
        <CoverFlow.Item
          key={book.value}
          value={book.value}
          label={book.label}
          description={book.description}
        >
          <img src={book.src} alt="" />
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
    </CoverFlow>
  );
}

export const books: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, coversFile('books', BOOKS)],
  defaultExpanded: false,
};
