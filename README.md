# Unsys Canvas

MIT open-source **React package** for thinking on an [Excalidraw](https://docs.excalidraw.com/) board with an LLM behind it, plus a public demo on GitHub Pages.

The package knows nothing about Uncertain Systems sessions, proof of work, auth, Supabase, orgs, or any embeddings service. Every host supplies its own model connection through **`onAsk`**.

- Package: [`packages/unsys-canvas`](packages/unsys-canvas)
- Demo: [`apps/demo`](apps/demo)
- Live directory: [https://dncolomer.github.io/unsys-canvas/](https://dncolomer.github.io/unsys-canvas/)

## Install the package from git

This repo is not published to npm. Install the workspace package from GitHub (the `prepare` script builds `dist/`):

```bash
npm install github:dncolomer/unsys-canvas#main:packages/unsys-canvas
```

Equivalent spec in `package.json`:

```json
{
  "dependencies": {
    "unsys-canvas": "github:dncolomer/unsys-canvas#main:packages/unsys-canvas"
  }
}
```

Peer dependencies (install these in the host app): `react`, `react-dom`, and `@excalidraw/excalidraw@0.18.0-c0a0ca3`.

```ts
import { UnsysCanvas } from "unsys-canvas";
import "unsys-canvas/styles.css";
```

Server-safe scene helpers, prompt builders, and the event collector live at `unsys-canvas/core` (no React).

## Public API

### `UnsysCanvas` props

| Prop | Required | What it does |
| --- | --- | --- |
| `onAsk` | **yes** | Host LLM connection. The package never imports or calls a provider. |
| `scene` / `initialScene` | | Load a versioned scene (`v: 1` in the hash payload). |
| `onSceneChange` | **yes** | Save hook. Debounced persist of the live scene. |
| `onEvent` / `onCanvasEvents` | | Verbose raw event feed (batched high-frequency updates, nothing dropped). |
| `style` | | Sidebar tokens, optional `backgroundImage`, board settings. Missing fields use defaults. Applied as `--unsys-canvas-sidebar-*` CSS variables, `--unsys-canvas-sidebar-wash`, and Excalidraw chrome. The package does not fetch styles. |
| `slots` | | Replace the rail (`slots.rail`, or `null` to hide it) or fill `topic`, `commands`, `footer`, `actions`. Collapsing is the host’s choice (`railCollapsed` / `onRailCollapsedChange`). |
| `commands` | | Extra command catalog entries merged with the built-in set. |

Built-in commands: **Simplify**, **Subdivide**, **Concepts**, **Do/run**, **Refactor**.

### Scene format

JSON `{ elements, appState, files }` plus hash encoding `#tc1…` (gzip + base64url, payload `{ v: 1, elements, appState, files }`). Old Think Canvas hash links keep working.

### Event types

Monotonic `seq`, `ts` (epoch ms), `type`, and `payload`:

`element:added`, `element:updated`, `element:deleted`, `element:moved`, `element:resized`, `text:edited`, `selection:changed`, `tool:changed`, `viewport:changed`, `command:run`, `prompt:submit`, `dictate:start`, `dictate:stop`, `dictate:text`, `laser:gesture`, `latex:render`, `undo`, `redo`.

Raw only: no classification or proof-of-work semantics.

### `onAsk`

```ts
onAsk: (input: {
  prompt: string;
  selectedElements: UnsysCanvasElement[];
  scene: UnsysCanvasScene;
  kind?: UnsysCanvasAskKind;
}) => Promise<{ text: string; elements?: unknown; origin?: { x?: number; y?: number }; raw?: string | null }>
```

## Run the demo locally

```bash
git clone https://github.com/dncolomer/unsys-canvas.git
cd unsys-canvas
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the board directory, or [http://localhost:3000/board/](http://localhost:3000/board/) for a blank canvas. An old bookmark that still has `#tc1…` on `/` is sent to `/board/`.

The demo holds an xAI / OpenAI-compatible key in the browser (Settings) and, locally, proxies chat through `/api/canvas-chat`. GitHub Pages has no API route; paste a key in Settings there. The demo’s `onAsk` is that proxy — it is not inside the package.

GitHub Pages `basePath` comes from `NEXT_PUBLIC_BASE_PATH` and defaults to `/unsys-canvas/` when `GITHUB_PAGES=true`.

## License

MIT
