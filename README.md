# ScopeLab — CSS `@scope` Donut-Scope & `@layer` Cascade Studio

![ScopeLab Studio Overview](docs/screenshots/01-studio-overview.png)

**ScopeLab** is a **TypeScript** (`Next.js 15`, `React 19`, `Tailwind CSS`) visual debugger for **CSS `@scope` donut scoping** (`@scope (.root) to (.limit)`) and **`@layer` cascade precedence**, paired with a lightweight **FastAPI** preset persistence backend.

Built as **Build #40** (TypeScript edition) with a Nordic Slate & Amber UI (`#F7F8FA` canvas, Apple SF Pro typography, bespoke `ScopeLabLogo`, Light/Dark toggle, and an animated `SCOPELAB` footer wordmark), reusable **RenderJet** DOM Donut Stage, and **RenderJoy** Web Audio haptics.

---

## Full Workbench & Footer

![ScopeLab Full Workbench](docs/screenshots/02-full-workbench.png)

---

## Why ScopeLab?

CSS `@scope` and `@layer` eliminate BEM naming bloat and CSS-in-JS runtime overhead, but reasoning about lower-bound donut exclusions (`to (.slot)`) and unlayered cascade precedence can be subtle:
- **RenderJet DOM Donut Stage** — visualize which nested nodes are **Scoped In** vs **Shielded** by `to (.limit)`, and toggle **Compare Legacy Selector** to see style leaks in action.
- **`@layer` Cascade Priority Stack** — inspect exact layer declaration order and why unlayered CSS overrides every `@layer`.
- **Zero-Runtime Code Export** — export clean **Native CSS**, **React JSX**, and **Tailwind CSS v4** snippets.

---

## Architecture & Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript 5.7, Tailwind CSS |
| **Spatial & Audio** | `components/renderjet/SpatialScopeStage.tsx` (RenderJet), `lib/renderjoy/sound-engine.ts` (RenderJoy) |
| **Core Engine** | `lib/scopeEngine.ts` (`evaluateDonutTree`, `evaluateLayerPrecedence`, `generateScopeCode`) |
| **Backend API** | Python FastAPI (`backend/main.py`, port `8114`) |
| **Testing** | Node.js built-in test runner (`tests/scope.test.ts`) + Python `unittest` (`backend/test_api.py`) |

---

## Getting Started

```bash
npm install
npm run dev
```

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8114 --reload
```

### Run Typecheck, Tests & Build
```bash
npm run typecheck
npm test
npm run build
backend/.venv/bin/python -m unittest backend/test_api.py
```

---

## License

MIT © 2026 Jatin Sharma
