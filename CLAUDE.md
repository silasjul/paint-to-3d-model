@AGENTS.md

# What this project is

The full project description — what the app is and the end goal — lives in [README.md](README.md). **Read it first.**

In short: a "paint to 3D model" demo. The user paints a drawing on a canvas with a brush, then the drawing is exported to PNG, recognised by an image model, turned into a prompt, sent to a text-to-3D generator, and revealed in the scene with an animation. See the README for the full user flow and pipeline.

# Verifying a feature

When you finish building a feature, verify it with **only** these two checks if you feel necessary:

- `npm run lint` — ESLint
- `npx tsc --noEmit` — TypeScript type-check

Never run `npm run build` or start the dev server (`npm run dev` / `npm start`) to verify your work. Ask user to check for you.

# Comments

Write as few comments as possible. Only add one when the code genuinely can't be understood without it — never restate what the code already says. Prefer clear names over explanatory comments.

# Leva tweaks

Controls are split so the panel never resets when the Canvas re-renders. Values are edited in the Leva panel (mounted beside `<Scene>`) and read back from a zustand store, so `<Scene>` can re-render freely without touching Leva.

Flow: `config → hook → LevaControls → store → consumer`

- **Config** — `configs/<name>Config.ts`. Exports a `<Name>Config` type and a `<NAME>_DEFAULTS` object.
- **Hook** — `hooks/leva/use<Name>Tweaks.ts`. Takes the leva store as a parameter, calls `useControls('<Label>', schema, folderSettings, { store })` (schema values come from `<NAME>_DEFAULTS`) and mirrors the live values into the zustand store via its setter inside a `useEffect`. The `{ store }` hook setting is required — without it leva treats the hook as global and can auto-mount its own always-visible panel.
- **Store** — `stores/levaStore.ts`. One typed slice + setter per folder (`<name>` / `set<Name>`), each initialised from its `<NAME>_DEFAULTS`.
- **LevaControls** — `components/LevaControls.tsx`. Creates the leva store with `useCreateStore()`, passes it to every folder hook and renders `<LevaPanel store={store} />` (hidden by default, toggled with the H key). The only place the hooks are called.
- **Consumer** — read values anywhere in the Scene with `useLevaStore((s) => s.<name>)`.

`<LevaControls />` is mounted as a sibling of `<Scene />` in `app/page.tsx`, never inside the Canvas.

## Add a new folder (e.g. "sphere")

1. `configs/sphereConfig.ts` — a `SphereConfig` type and `SPHERE_DEFAULTS`.
2. `stores/levaStore.ts` — add `sphere: SphereConfig` + `setSphere`, initialised to `SPHERE_DEFAULTS`.
3. `hooks/leva/useSphereTweaks.ts` — copy an existing tweaks hook, swap in the sphere config and `setSphere`.
4. `components/LevaControls.tsx` — call `useSphereTweaks(store)`.
5. Consume it: `const { ... } = useLevaStore((s) => s.sphere)`.
