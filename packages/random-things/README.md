# @-reddacted-/random-things

Miscellaneous UI bits. For now: a coffee machine loader, animated in **pure CSS** and controlled from TypeScript.

![Coffee loader](https://cdn.jsdelivr.net/npm/@-reddacted-/random-things/demo/coffee-loader.gif)

**Live demo:** https://nathan-goebel-reddacted.github.io/packages-node/

Framework-free: a single class plus one stylesheet, usable from plain JavaScript, React, Vue, Twig…

## Install

```sh
npm install @-reddacted-/random-things
```

The stylesheet is shipped separately — import it once, otherwise nothing is displayed:

```ts
import "@-reddacted-/random-things/coffee-loader.css";
```

## Coffee loader

### Client side

```ts
import { CoffeeLoader } from "@-reddacted-/random-things";

const loader = new CoffeeLoader({ size: "120px", label: "Loading data" }).mount(container);

loader.start();          // start, indeterminate: loops on its own (CSS keyframes)
loader.setProgress(0.4); // real progress: fills the glass to 40 %
loader.complete();       // full glass, stream stopped
loader.reset();          // stop: empty glass, stream stopped
loader.destroy();        // removes the element
```

### Real progress (0 → 100 %)

When the real progress is known, pass it as a ratio; when it is not, call `start()`:

```ts
const loader = new CoffeeLoader({ theme: "litha" }).mount(container);

const response = await fetch(url);
const total = Number(response.headers.get("Content-Length"));
if (!total) loader.start(); // unknown size: indeterminate

const reader = response.body!.getReader();
let received = 0;
for (;;) {
  const { done, value } = await reader.read();
  if (done) break;
  received += value.length;
  if (total) loader.setProgress(received / total); // 0 → 1, i.e. 0 → 100 %
}
loader.complete();
```

`aria-valuenow` exposes the percentage (0–100) to assistive technologies.

### Server side (SSR)

`coffeeLoaderMarkup()` builds the HTML as a string, without touching the DOM. A loader rendered in the
`loading` state animates through CSS alone, before any JavaScript is loaded. On the client, `attach()`
takes control of it:

```ts
import { coffeeLoaderMarkup, CoffeeLoader } from "@-reddacted-/random-things";

// server
const html = coffeeLoaderMarkup({ state: "loading", size: "120px" });

// client
const loader = CoffeeLoader.attach(document.querySelector<HTMLElement>(".coffee-loader")!);
loader.setProgress(0.5);
```

### React

```tsx
import { useEffect, useRef } from "react";
import { CoffeeLoader } from "@-reddacted-/random-things";
import "@-reddacted-/random-things/coffee-loader.css";

export function CoffeeLoaderView({ progress }: { progress?: number }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<CoffeeLoader | null>(null);

  useEffect(() => {
    const loader = new CoffeeLoader({ size: "120px" }).mount(hostRef.current!);
    loaderRef.current = loader;
    return () => loader.destroy(); // required with StrictMode
  }, []);

  useEffect(() => {
    if (progress === undefined) loaderRef.current?.start();
    else loaderRef.current?.setProgress(progress);
  }, [progress]);

  return <div ref={hostRef} />;
}
```

### API

| Member | Description |
|---|---|
| `new CoffeeLoader(options?)` | Creates a detached loader in the `idle` state. |
| `new CoffeeLoader(element)` / `CoffeeLoader.attach(element)` | Takes control of an existing `.coffee-loader` element. |
| `mount(parent)` | Appends the loader to `parent`. Returns the loader. |
| `start()` | Indeterminate mode (`loading`). |
| `setProgress(value)` | Determinate mode (`brewing`), `value` from 0 to 1 (0 → 100 %). Reaching 1 calls `complete()`. |
| `complete()` | `done` state: full glass. |
| `reset()` | Stops the loader: `idle` state, empty glass. |
| `destroy()` | Removes the element from the DOM. |
| `state` / `progress` / `element` | Current state, current progress (0 → 1), root element. |
| `coffeeLoaderMarkup(options?)` | DOM-free HTML string. Accepts the options below plus `state` and `progress`. |

Options:

| Option | Type | Default |
|---|---|---|
| `size` | CSS length | `64px` |
| `cycleDuration` | milliseconds, one `loading` cycle | `3200` |
| `label` | accessible label | `"Loading"` |
| `theme` | `"classic"` \| `"litha"` | `"classic"` |

States: `idle` · `loading` · `brewing` · `done`.

### Theming

`theme: "litha"` applies the Litha Espresso colors (green `#005c35`, white), through the
`coffee-loader--litha` class. Every color and timing is a CSS custom property on `.coffee-loader`:

```css
.coffee-loader {
  --cl-size: 64px;
  --cl-body: #2b2b2e;
  --cl-body-light: #45454a;
  --cl-body-dark: #18181a;
  --cl-coffee: #5a3825;
  --cl-coffee-light: #8a5a3b;
  --cl-crema: #c89b6d;
  --cl-glass: #eef3f6;
  --cl-led: #57d977;
  --cl-heat: #ff8a3d;
  --cl-duration: 3.2s;   /* loading cycle */
  --cl-transition: 0.45s; /* progress changes */
}
```

### Responsive

`size` accepts any CSS length, including fluid ones: `size: "min(50vw, 200px)"`. All the geometry is in
`em`, so the machine scales without distortion.

### Accessibility

- The root element is a `role="progressbar"` with an `aria-label`, `aria-valuemin`/`aria-valuemax`
  (0–100), `aria-valuenow` in determinate modes, and `aria-busy` while loading.
- The drawing itself is `aria-hidden`.
- With `prefers-reduced-motion: reduce`, nothing loops or transitions: `loading` shows a still stream over a
  half-full glass, progress changes apply instantly and the LED stays lit.

### Browser support

Smooth filling relies on `@property` (all evergreen browsers, Firefox 128+). Older browsers still show the
right level, without the transition.
