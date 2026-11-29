<p align="center">
  <img src="docs/readme/project-art.webp" alt="Origami bird stitching text, voice, and photo notes together" width="220">
</p>

<h1 align="center">Stitch AI Notes</h1>

<p align="center"><strong>Give text, voice, and image notes a shared workspace where they can be reviewed and discussed.</strong></p>

Stitch is a mobile-first web prototype built with React and Vite. It pairs a browser-persisted note list with audio, vision, and chat panels backed by Gemini.

## Try the workspace

Open the [hosted web prototype](https://ai-powered-notemaking-mobile-app.vercel.app). [Audio](components/AudioPanel.tsx), [vision](components/VisionPanel.tsx), and [chat](components/ChatPanel.tsx) are separate inputs into the same notes interface. [The app shell](App.tsx) coordinates the panels and note state.

## Run locally

With Node.js installed, run `npm install` and `npm run dev`. Set `GEMINI_API_KEY` in a local `.env.local` for the model-backed features. The Vite prototype places the configuration in the browser bundle. Use a development-only key.

## Author

Project by [Suraj Kumar](https://github.com/Suraj-creation).
