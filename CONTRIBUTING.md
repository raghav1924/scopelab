# Contributing to ScopeLab

Thank you for contributing to **ScopeLab**!

## Development Workflow

1. Branch from `main` using a descriptive branch name.
2. Keep all frontend code in **TypeScript** (`.ts` / `.tsx`).
3. Run the verification suite before opening a PR:
   ```bash
   npm run typecheck
   npm test
   npm run build
   backend/.venv/bin/python -m unittest backend/test_api.py
   ```

## Cascade Checklist

- Verify `@scope (.root) to (.limit)` and `@layer` priority order emit cleanly.
