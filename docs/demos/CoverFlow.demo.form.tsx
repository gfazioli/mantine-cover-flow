import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { Button, Group, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';
import { BOOKS, coversFile } from './_covers';

const code = `
import { CoverFlow } from '@gfazioli/mantine-cover-flow';
import { Button, Group, Text } from '@mantine/core';
import { useState } from 'react';
import { books } from './books';

function Demo() {
  const [sent, setSent] = useState<string | null>(null);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get('book')));
      }}
    >
      <CoverFlow name="book" ratio={2 / 3} itemWidth={150} ariaLabel="Book">
        {books.map((book) => (
          <CoverFlow.Item key={book.value} value={book.value} label={book.label}>
            <img src={book.src} alt="" />
          </CoverFlow.Item>
        ))}
        <CoverFlow.Label />
      </CoverFlow>
      <Group justify="center" mt="md">
        <Button type="submit">Send</Button>
        <Text size="sm">{sent === null ? 'Nothing sent yet' : \`book=\${sent}\`}</Text>
      </Group>
    </form>
  );
}
`;

function Demo() {
  const [sent, setSent] = useState<string | null>(null);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get('book')));
      }}
    >
      <CoverFlow name="book" ratio={2 / 3} itemWidth={150} ariaLabel="Book">
        {BOOKS.map((book) => (
          <CoverFlow.Item key={book.value} value={book.value} label={book.label}>
            <img src={book.src} alt="" />
          </CoverFlow.Item>
        ))}
        <CoverFlow.Label />
      </CoverFlow>
      <Group justify="center" mt="md">
        <Button type="submit">Send</Button>
        <Text size="sm">{sent === null ? 'Nothing sent yet' : `book=${sent}`}</Text>
      </Group>
    </form>
  );
}

export const form: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, coversFile('books', BOOKS)],
  defaultExpanded: false,
};
