# Paint to 3D Model

An interactive demo where you **paint a drawing by hand and watch it come to life as a 3D model** in the scene.

The user grabs a paintbrush, sketches something on a canvas, and hits a button. Behind the scenes the drawing is recognised, turned into a prompt, and fed to a text-to-3D generator. When the model comes back, a reveal animation brings the drawn object to life in the 3D world.

> **This README is the single source of truth for what the app is and where it's going.** If you're an agent (or a human) picking this up, read this first to understand the goal, then see [CLAUDE.md](CLAUDE.md) / [AGENTS.md](AGENTS.md) for how the code is organised and the conventions to follow.

## The vision / end goal

The finished demo should feel like magic: you doodle something rough, and moments later a real 3D version of it materialises in front of you.

### User flow

1. **Paint.** The user is given a canvas and a paintbrush model. The cursor drives the brush so it feels like genuinely drawing — brush strokes follow the pointer, with real painting mechanics (strokes, color, maybe brush size).
2. **UI to draw.** Simple, unobtrusive UI wraps the canvas so the user can pick up the brush, paint, clear, and confirm when they're happy.
3. **Confirm.** When ready, the user presses a button to submit their drawing.
4. **Export.** The drawing is captured and converted to a **PNG image**.
5. **Recognise.** The PNG is sent to an **image-recognition model** so we know *what* the user drew.
6. **Prompt.** We (optionally) pass the recognition result to a **text-to-text model** to craft a clean, simple prompt describing the object.
7. **Generate.** That prompt is sent to a **text-to-3D model generator**, which returns a 3D model of the drawn object.
8. **Reveal.** When the model returns, we play a **cool reveal animation** so the thing the user drew comes to life in the scene.

### Pipeline at a glance

```text
paint on canvas  →  export to PNG  →  image recognition  →  (text→text prompt)
      →  text→3D generation  →  reveal animation in the scene
```

## Tech stack

- **Next.js 16** + **React 19** (App Router). Note: this is a newer Next.js with breaking changes — see [AGENTS.md](AGENTS.md).
- **React Three Fiber** (`@react-three/fiber`) with **drei** and **postprocessing** for the 3D scene.
- **three.js** for the underlying WebGL.
- **GSAP** (`@gsap/react`) for animation (e.g. the reveal).
- **Leva** for live tweakable controls, wired through a **zustand** store — see the Leva section in [CLAUDE.md](CLAUDE.md).
- **Tailwind CSS 4** for the 2D UI, **lucide-react** for icons.

## Current state

This is an r3f boilerplate template: a single rotating cube scene (`components/Scene.tsx`) with Leva controls. It's the starting point — none of the paint→3D pipeline above is built yet.

## Getting started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).
