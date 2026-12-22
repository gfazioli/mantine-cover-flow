# Mantine Cover Flow

<img alt="Mantine Cover Flow" src="https://mantine-extensions.vercel.app/images/mantine-cover-flow.jpeg" />

<div align="center">

  [![NPM version](https://img.shields.io/npm/v/%40gfazioli%2Fmantine-cover-flow?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-cover-flow)
  [![NPM Downloads](https://img.shields.io/npm/dm/%40gfazioli%2Fmantine-cover-flow?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-cover-flow)
  [![NPM Downloads](https://img.shields.io/npm/dy/%40gfazioli%2Fmantine-cover-flow?style=for-the-badge&label=%20&color=f90)](https://www.npmjs.com/package/@gfazioli/mantine-cover-flow)
  ![NPM License](https://img.shields.io/npm/l/%40gfazioli%2Fmantine-cover-flow?style=for-the-badge)

---

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)  

</div>

<div align="center">
  <p><img src="https://raw.githubusercontent.com/gfazioli/gfazioli/master/glancecard/mantine-cover-flow.svg" width="880" alt="mantine-cover-flow at a glance, refreshed daily: commits, releases, stars, issues and pull requests, a year of commit activity, the weekly rhythm, languages, latest commits and releases, contributors" /><br>
  <sub>Made with <a href="https://github.com/gfazioli/glancecard">glancecard</a> · refreshed daily</sub></p>
</div>

## Overview

This component is created on top of the [Mantine](https://mantine.dev/) library.
It requires **Mantine 9.x** and **React 19**.

[Mantine Cover Flow](https://gfazioli.github.io/mantine-cover-flow/) is a shelf of covers in 3D to choose from by sight: albums, books, templates, themes. Drag it and let it go, swipe on a trackpad, press a cover or use the arrow keys: it slows down, lands exactly on a cover and mirrors them all on the floor. It is a select, with `value`, `onChange` and a hidden input for forms.

> [!note]
>
> → [Demo and Documentation](https://gfazioli.github.io/mantine-cover-flow/) → [More Mantine Components](https://mantine-extensions.vercel.app/)

## Video tutorial

[![Add a cover flow to your page | Mantine Extensions Tutorial 12](https://i.ytimg.com/vi/_oMZQ_woOsI/maxresdefault.jpg)](https://www.youtube.com/watch?v=_oMZQ_woOsI)

**Add a cover flow to your page** (2:03): install CoverFlow, fill the shelf from an array with one CoverFlow.Item each, name the cover at the center with CoverFlow.Label and run through them with CoverFlow.Scrubber, drag it, flick it, click it and use the arrow keys, read the choice with value and onChange, set the ratio for books, change the scene with angle, spacing and depth, and put a live component on the shelf, reflection included. More in the [Mantine Extensions Tutorials](https://www.youtube.com/playlist?list=PLdYqZHmBU1Bk) playlist.

## Features

- 💿 **A select, not a slider**: `value`, `defaultValue`, `onChange`, disabled covers and a hidden input for forms
- 🌀 **One motion for everything**: a flick, a key and a click move on the same spring, the same at any frame rate; it can be caught in flight and lands exactly on a cover
- 🪞 **Live reflections**: the mirror paints the cover itself, with no second copy in the page
- 📐 **Any shape, any width**: `ratio` for books and slides, and distances in cover widths, so the shelf follows its container without retuning
- 🎛️ **Your look**: `angle`, `spacing`, `depth`, `centerScale`, `visibleItems`, `shade`, `radius` and `fadeEdges`, most of them responsive, as CSS media queries with no re-render
- 🏷️ **Label and scrubber**: `CoverFlow.Label` names the cover at the centre, `CoverFlow.Scrubber` crosses the shelf in one move
- 🎮 **A controller**: `useCoverFlow` with `next`, `previous`, `scrollTo` and the position as a continuous number, read without a render
- ♿ **Accessible**: a listbox with one tab stop, arrows, Page Up and Down, Home and End, right-to-left pages, forced colors
- 🐢 **Reduced motion**: a short fade instead of the swing
- 💤 **Nothing at rest**: no animation frame and no timer when the shelf is still
- 🎨 **Styles API** and **TypeScript** support, like every Mantine component

## Installation

```sh
npm install @gfazioli/mantine-cover-flow
```
or 

```sh
yarn add @gfazioli/mantine-cover-flow
```

After installation import package styles at the root of your application:

```tsx
import '@gfazioli/mantine-cover-flow/styles.css';
```

## Usage

```tsx
import { useState } from 'react';
import { CoverFlow } from '@gfazioli/mantine-cover-flow';

const albums = [
  { value: 'blue-hour', label: 'Blue Hour', artist: 'Nova Kline', src: '/covers/blue-hour.jpg' },
  { value: 'aurora', label: 'Aurora', artist: 'Scene', src: '/covers/aurora.jpg' },
  { value: 'night-bus', label: 'Night Bus', artist: 'Line 9', src: '/covers/night-bus.jpg' },
];

function Demo() {
  const [album, setAlbum] = useState<string | number>('aurora');

  return (
    <CoverFlow value={album} onChange={setAlbum} ariaLabel="Albums">
      {albums.map(({ value, label, artist, src }) => (
        <CoverFlow.Item key={value} value={value} label={label} description={artist}>
          <img src={src} alt="" />
        </CoverFlow.Item>
      ))}
      <CoverFlow.Label />
      <CoverFlow.Scrubber />
    </CoverFlow>
  );
}
```

## Sponsor

<div align="center">

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

Your support helps me:

- Keep the project actively maintained with timely bug fixes and security updates	
- Add new features, improve performance, and refine the developer experience	
- Expand test coverage and documentation for smoother adoption	
- Ensure long‑term sustainability without relying on ad hoc free time	
- Prioritize community requests and roadmap items that matter most

Open source thrives when those who benefit can give back—even a small monthly contribution makes a real difference. Sponsorships help cover maintenance time, infrastructure, and the countless invisible tasks that keep a project healthy.

Your help truly matters.

💚 [Become a sponsor](https://github.com/sponsors/gfazioli?o=esc) today and help me keep this project reliable, up‑to‑date, and growing for everyone.
