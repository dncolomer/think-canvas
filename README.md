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

Open [http://localhost:3000](http://localhost:3000). The board starts empty. The left rail shows MAGI aesthetic stills (click the still to cycle them) and compact command tiles. **Minimize** collapses the rail to an icon stripe. Select marks on the canvas, then run a command. Dictate asks for the microphone when you click it.

The board is written into the page URL (`#tc1…`) as you draw, so you can bookmark the tab or use **Copy link** in the rail to share a snapshot. API keys stay in the browser and never go into the URL. Very large boards, especially ones with pasted images, may omit images or fail to fit.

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
