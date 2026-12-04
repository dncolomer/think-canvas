# unsys-canvas

MIT React package: think on an Excalidraw board with a **host-supplied** LLM (`onAsk`). Published as [`unsys-canvas`](https://www.npmjs.com/package/unsys-canvas) (currently 0.1.1).

```bash
npm install unsys-canvas
```

Peer dependencies: `react`, `react-dom`, and `@excalidraw/excalidraw@0.18.0-c0a0ca3`.

```ts
import { UnsysCanvas } from "unsys-canvas";
import "unsys-canvas/styles.css";
```

The package emits raw board changes and takes only a `style` prop for theming. It has no default LLM and knows nothing about proof of work or embeddings. See the [repository README](https://github.com/dncolomer/unsys-canvas) for the public API, event types, and demo.

## License

MIT
