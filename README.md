# Think Canvas

A local Excalidraw work board with AI command actions: **Simplify**, **Subdivide**, **Concepts**, **Do/run**, **Refactor**, plus **dictate** and **pointer/laser**.

This is a standalone thinking tool. It does not talk to Proof of Work, sessions, or any product backend.

## Run locally

```bash
git clone https://github.com/dncolomer/think-canvas.git
cd think-canvas
npm install
cp .env.example .env.local
# put your xAI key in .env.local, or skip this and use Settings in the app
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the board directory, or [http://localhost:3000/board/](http://localhost:3000/board/) for a blank canvas. An old bookmark that still has `#tc1…` on `/` is sent to `/board/`. The left rail shows MAGI aesthetic stills (click the still to cycle them) and compact command tiles. **Minimize** collapses the rail to an icon stripe. Select marks on the canvas, then run a command. Dictate asks for the microphone when you click it.

The board is written into the page URL (`#tc1…`) as you draw, so you can bookmark the tab or copy the address bar to share a snapshot. **Save board** in the rail stores a named copy on this device so it appears in the Boards list next time; it does not replace the live URL. API keys stay in the browser and never go into the URL. Very large boards, especially ones with pasted images, may omit images or fail to fit.

## GitHub Pages

The live directory is [https://dncolomer.github.io/think-canvas/](https://dncolomer.github.io/think-canvas/). Each board link is `/board/#tc1…`. Anyone can open a board and keep drawing; the next snapshot stays in that tab’s address bar.

Save board keeps a snapshot in the Boards list in that browser. To ship a board with the app for everyone, paste the `#tc1…` hash into a new entry at the top of `lib/think-canvas-boards.ts` (or ask the agent). Do not put API keys in that file.

GitHub Pages is a static export, so there is no `/api/canvas-chat` there. Paste an xAI key in **Settings** on the Pages site if you want AI commands. The xAI API may block browser CORS; local `npm run dev` still proxies chat through the Next server.

## API key

Chat completions need an xAI (or OpenAI-compatible) key. Set it in either place:

1. **Environment variables** in `.env.local`:
   - `XAI_API_KEY` and/or `AI_API_KEY`
   - optional `AI_BASE_URL` (default `https://api.x.ai/v1`)
   - optional `AI_CANVAS_ASK_MODEL`, `AI_CANVAS_COMMAND_MODEL`
2. **Settings** in the app (local-only override, never committed). The Settings field is stored in the browser and sent with canvas turns.

Restart `npm run dev` after changing `.env.local`.

## Commands

| Action | What it does |
| --- | --- |
| Simplify | Replace the selection with a plainer rewrite |
| Subdivide | Fan the selection into parts locally |
| Concepts | Ask the model for named concepts, then fan them out |
| Do/run | Work the selection and leave the original in place |
| Refactor | Delete the selection and replace it with a clearer rewrite |
| dictate | Place a Work note from speech |
| pointer | Laser pointer. A question-mark stroke runs Simplify; a line into empty space runs Concepts; a second quick line upgrades that to Subdivide |

## Tests

```bash
npm test
```
