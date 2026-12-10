# Contributing

**English | [中文](./CONTRIBUTING.zh-CN.md)**

Thanks for contributing to ew-solid-ui — bug fixes, new components, documentation improvements and reproducible issue reports are all valuable.

## What you can contribute

- **Bug fixes**: interactions, styling, accessibility, SSR, type definitions
- **New components or enhancements**: open an issue first to align on the API and behavior
- **Docs and examples**: component demos, guides, Playground, changelog
- **Companion packages**: ProComponents, charts, bits, admin, CLI and the docs framework under `packages/`
- **Issue reports**: a minimal reproduction is a real contribution

## Environment

- Node.js 18+ (CI runs Node 22)
- pnpm 10 (this is a pnpm workspace; do not commit npm/yarn lockfiles)
- Solid.js `^1.9`

```bash
git clone https://github.com/eveningwater/ew-solid-ui.git
cd ew-solid-ui
pnpm install

pnpm dev        # component showcase http://localhost:5180
pnpm docs:dev   # documentation site http://localhost:5181
```

## Common commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the component showcase |
| `pnpm docs:dev` | Start the docs site (generates component doc data first) |
| `pnpm test` | Run all unit tests |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm test:ssr` | Run SSR tests |
| `pnpm typecheck` | TypeScript type check |
| `pnpm docs:build` | Build the docs site; required after docs or demo changes |
| `pnpm build` | Build every package and artifact |
| `pnpm check:peers` | Verify peer dependency ranges across packages |
| `pnpm check:use-examples` | Validate use-case data |

## Repository layout

```text
src/
├─ components/        # Base components: one folder per component (component, CSS, index, tests)
├─ hooks/             # Headless logic (useSelect, useModal, useStorage…)
├─ utils/             # Pure utilities
├─ styles/            # tokens.css / themes.css / reset.css and the aggregate entry
└─ index.ts           # Main entry and per-component exports
docs/                 # Docs site (hash routing); data/ holds component docs and demos
packages/             # Standalone packages: pro, charts, bits, admin, cli, ew-solid-press…
scripts/              # Build, variable generation, release and site assembly scripts
examples/             # Standalone example app
```

## Component conventions

1. **Compose, don't reimplement**: reuse base components (`Button`, `InputField`, `Checkbox`, `Icon`, `Modal`…) instead of rebuilding native controls and their styles.
2. **Token-only styling**: put component CSS next to the component and reference `var(--ew-*)` for color, spacing, radius and shadows. No CSS-in-JS, no hard-coded brand colors.
3. **Reuse utilities**: check `src/utils`, `@ew-color-picker/utils` and the player packages before hand-writing type checks, DOM helpers, color conversion or debounce/throttle logic.
4. **Types and exports**: add complete prop types and JSDoc, export from the component `index.ts` and the root entry, and keep `ew-solid-ui/components/<name>` working.
5. **Accessibility**: keyboard support, focus management, Esc / outside-click dismissal and ARIA wiring are expected by default.
6. **Localized copy**: built-in copy goes through the `zh-CN` / `en-US` dictionaries instead of hard-coded strings.
7. **Tests**: add `*.test.tsx` next to the source for logic, interactions and edge cases.

## Maintaining packages under `packages/`

`packages/*` are workspace packages with their own versions, artifacts and release cadence (pro, charts, bits, admin, cli, viewer, players, `ew-solid-press` and more). `pnpm-workspace.yaml` already declares `packages/*`, so new folders need no extra registration.

### Package layout

```text
packages/ew-solid-bits/
├─ src/                 # Source and per-entry modules
├─ scripts/             # Package-local build scripts, e.g. CSS copying
├─ package.json         # Version, exports, peerDependencies, files
├─ tsconfig.json        # Editor and type checking
├─ tsconfig.build.json  # Build config extending the repo base
├─ tsup.config.ts       # ESM + CJS + d.ts with solid-js externalized
└─ dist/                # Build output, never committed
```

### Changing an existing package

1. Edit `src` and tests inside the package. Tests live under `src`; the root `pnpm test` already includes `packages/*/src/**/*.{test,spec}.{ts,tsx}`.
2. Build and typecheck per package: `pnpm --filter <package-name> build` and `pnpm --filter <package-name> typecheck`.
3. Host dependencies such as `solid-js` and `ew-solid-ui` belong in `peerDependencies`; optional capabilities go in `peerDependenciesMeta.optional`; keep `devDependencies` limited to build tooling.
4. Inter-package dependencies also use peer ranges — do not ship `workspace:*` as a runtime dependency. Run `pnpm check:peers` afterwards.
5. When a package ships CSS, copy it into `dist` from the package `build` script, keep `**/*.css` in `sideEffects`, and expose `types` / `import` / `require` plus the style subpath in `exports`.
6. Never commit `dist`, caches or local debugging artifacts.
7. When the public API or usage changes, update the Packages table in the root README, the docs site page and both changelogs.

### Adding a package

- Start from the minimal structure of an existing package: `src/index.ts`, `tsup.config.ts` (`solid-js` external, `target: 'es2020'`) and both tsconfig files
- Fill in `package.json`: `name`, `version` (start at `0.0.1`), `type: "module"`, `files: ["dist"]`, `exports`, `peerDependencies`, plus `build` and `typecheck` scripts
- To build it with the repo, add `build:<name>` to the root `package.json` and wire it into the `build` chain
- Add tests, documentation or a README, and record the first version in both `CHANGELOG.md` and `CHANGELOG.zh-CN.md`
- Verify with `pnpm build`, `pnpm check:peers` and `pnpm test`

### Releasing

- The root package uses `pnpm release:beta --version x.y.z-beta.n` or `pnpm release:stable`; the script runs `pnpm build` first
- Packages under `packages/*` are not published by the root release script: enter the package directory, confirm the version and changelog, then build and run `npm publish --access public`
- Before releasing, make sure `files` only contains what should be published and that peer ranges match the current workspace versions

## Docs and demos

- Component documentation lives in `docs/data/*.tsx`, registered as `DocEntry` per group
- New demos need localized `title` / `desc` and a `since` version badge
- Keep Chinese and English guides in sync when adding or editing documentation
- Run `pnpm docs:build` after docs-site changes
- When changing the `ew-solid-press` framework or themes, update the guides under `packages/ew-solid-press/fixtures/basic/content/{en,zh}` as well

## Versions and changelog

See [VERSIONING.md](./VERSIONING.md) for the version lines (`0.0.x` stable, `0.0.x-beta.N` for
small features, `0.1.x` for solid-js 2.x support) and how releases are cut.

This repository follows Semantic Versioning and Keep a Changelog. **Feature work must update both the version and the changelog**:

1. Bump the patch version of every package you touch (e.g. `0.0.10 → 0.0.11`). If that version is not released yet, keep accumulating changes in the same section instead of bumping again.
2. Update `CHANGELOG.md` and `CHANGELOG.zh-CN.md` together with matching sections and entries:
   - English categories: `Added` / `Changed` / `Fixed` / `Docs`
   - Chinese categories: `新增` / `变更` / `修复` / `文档`
3. Write what changed and its impact; do not list file paths.
4. Add `since: 'x.y.z'` to new documentation demos and update the `Since` column for Headless tables.
5. When peer ranges change, update dependent packages and run `pnpm check:peers`.

## Commits and pull requests

- Branch from `main`: `feat/xxx`, `fix/xxx`, `docs/xxx`
- Use `feat:`, `fix:`, `docs:`, `style:`, `test:` or `chore:` prefixes that describe the change
- PR titles are linted against the same prefixes; only automated PRs should use the `skip-title-check` label
- One PR, one concern — avoid unrelated refactors or formatting
- Do not commit build output, caches, `.env` files or local debugging artifacts
- UI changes should include before/after screenshots or a recording

Before opening a PR:

```bash
pnpm typecheck
pnpm test
pnpm docs:build     # when docs or demos change
pnpm check:peers    # when package deps or versions change
```

A good PR description covers: motivation, implementation notes, affected areas, verification (commands and screenshots) and related issues.

PRs also receive an automatic review from CodeRabbit, configured in [.coderabbit.yaml](./.coderabbit.yaml). Treat it as advisory; add `@coderabbitai ignore` to the PR description to skip a specific PR.

## Reporting issues

Please include:

- A minimal reproduction (code snippet or Playground link)
- Versions of `ew-solid-ui`, `solid-js`, Node and the browser
- Expected vs. actual behavior
- Console errors, screenshots or a recording

## Code of conduct

Be kind and respectful, and focus on the technical problem. Maintainers will respond to issues and PRs as soon as they can; this is a project maintained in spare time.

## License

By contributing you agree that your work is licensed under the repository's [MIT License](./LICENSE).