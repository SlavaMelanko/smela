---
name: react-artisan
description: |
  React conventions for packages/ui and app shells (apps/web, apps/admin).
  Triggers - React, component, hook, useState, useEffect, context, props,
  state management, composition, layout, JSX, refactor component, re-render,
  memo, file organization.
---

# React Artisan

Code is for humans first, computers second. Prefer simplicity, then optimize
when proven necessary. React components, hooks, and pages live in `packages/ui`;
`apps/web` and `apps/admin` are thin shells.

## Project Rules

These are project conventions — apply them even where general React practice
differs:

- **No manual memoization** — React Compiler handles `memo`, `useMemo`, and
  `useCallback`. Keep manual memoization only in contexts and vendor code (e.g.
  shadcn primitives in `components/ui/`).
- **Arrow function components** — `const Component = () => {}`, not
  `function Component() {}` (exception: `components/ui/` shadcn code keeps its
  upstream style).
- **Inline exports** — `export const Component = ...`, not export lists at the
  bottom of the file.
- **Callback naming by action** — `submit`, `toggleVisibility`, `changePage`;
  not `handleClick`/`handleChange`.
- **Composition over configuration** — small primitives over prop-heavy god
  components.
- **No unnecessary Effects** — derive state during render, handle events in
  handlers (see React docs "You Might Not Need an Effect").
- **Loading states** — show loading indicators only when there's no cached data
  to display.

## Files and Folders

See [files-and-folders.md](references/files-and-folders.md) — `lowercase/` for
grouping, `PascalCase/` for components, flat structure, stories as
`ComponentName.stories.jsx`.

Remember: React is about composition. Build small, combine thoughtfully.
