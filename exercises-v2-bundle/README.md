# Distress Tolerance — Interactive Fullscreen V2 Exercises

A self-contained bundle of three interactive, fullscreen exercises:

- **TIPP** (`/exercises/tipp-skill-v2-full`)
- **STOP** (`/exercises/stop-skill-v2-full`)
- **5-4-3-2-1 grounding** (`/exercises/five-four-three-two-one-v2-full`)

Built for **Next.js (App Router) + React + Tailwind CSS**.

---

## 1. Drop the files in

Copy the folders in this bundle into the **root** of your Next.js project, keeping
the structure. They map 1:1 to:

```
app/exercises/tipp-skill-v2-full/page.tsx
app/exercises/stop-skill-v2-full/page.tsx
app/exercises/five-four-three-two-one-v2-full/page.tsx
app/end/page.tsx                      # completion screen (see step 5)

components/exercises/tipp-skill-v2-module.tsx
components/exercises/stop-skill-v2-module.tsx
components/exercises/five-four-three-two-one-v2-module.tsx
components/exercises/tipp-v2/*        # scene-utils.tsx is shared by ALL exercises
components/exercises/stop-v2/*
components/exercises/54321-v2/*
components/ui/button.tsx

lib/i18n/*                            # slim index.ts: only these 3 exercises + common
lib/utils.ts                          # cn() helper
hooks/use-translation.tsx
```

> Note: `components/exercises/tipp-v2/scene-utils.tsx` holds shared canvas helpers
> (colors, sim loop, sparkle bursts) used by the STOP and 5-4-3-2-1 scenes too.
> Keep the `tipp-v2/` folder even if you only want STOP or 5-4-3-2-1.

---

## 2. Path alias

All imports use the `@/` alias (e.g. `@/components/...`, `@/lib/...`).
Make sure your `tsconfig.json` has:

```json
{
  "compilerOptions": {
    "paths": { "@/*": ["./*"] }
  }
}
```

If your project uses a different alias, update the imports accordingly.

---

## 3. NPM dependencies

```bash
npm install framer-motion lucide-react @radix-ui/react-slot \
  class-variance-authority clsx tailwind-merge tailwindcss-animate
```

(Plus your normal `next`, `react`, `react-dom`, `tailwindcss` setup.)

---

## 4. Tailwind config — add the brand tokens

The modules use custom color tokens. Merge these into `theme.extend.colors`
in your `tailwind.config.ts`:

```ts
colors: {
  brand: {
    dark: "#1B1C1C",
    text: "#2F3336",
    "warm-bg": "#FEFAF1",
    "light-gray": "#F3F4F6",
    cloud: "#E0E0E0",
    black: "#000000",
  },
  status: {
    "not-started": { text: "#6B7280", bg: "#F3F4F6" },
  },
},
```

Make sure Tailwind scans these files:

```ts
content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
```

Optional (this project uses Lexend Deca via `font-sans`):
```ts
fontFamily: { sans: ["var(--font-lexend-deca)", "system-ui", "sans-serif"] }
```
If you skip the font, `font-sans` simply falls back to your default.

---

## 5. globals.css — add the exercise surface utility

The interactive canvases suppress iOS long-press / text selection / tap flash.
Add this to your global stylesheet:

```css
@layer utilities {
  .exercise-surface {
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
}
```

---

## 6. The `/end` completion route

When an exercise finishes, the module calls `router.push("/end")`.

- The included `app/end/page.tsx` is a minimal placeholder — customize it, **or**
- change `router.push("/end")` in the three `*-v2-module.tsx` files to your own route.

(Optional) The original project also posts a `window.parent.postMessage` event with
`type: "Z38_EXERCISE_DONE"` from the root layout when the path is `/end` — useful if
you embed the exercise in an iframe. Add that to your own layout if you need it.

---

## 7. Use them

Navigate to any of:

- `/exercises/tipp-skill-v2-full`
- `/exercises/stop-skill-v2-full`
- `/exercises/five-four-three-two-one-v2-full`

Each page already wraps the module in `<TranslationProvider>` and a `<Suspense>`
boundary (required because the translation hook reads `useSearchParams`).

Language: defaults to the browser language, falls back to English, and can be forced
with a `?lang=de` or `?lang=en` query param.

---

## Customizing text

All copy lives in `lib/i18n/`:

- `tipp-skill-v2.ts`, `stop-skill-v2.ts`, `five-four-three-two-one-v2.ts`
- `common.ts` (shared button labels — `back`, `continue`)
- `types.ts` (TypeScript shapes; `TippV2Step` is reused by all three)

To add a language, extend the `Language` union in `types.ts` and add the matching
keys in each translation file + `index.ts`.
