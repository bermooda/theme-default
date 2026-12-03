# Agent guide — @bermooda/theme-default

## Releases and commit messages

Publishing is automated by
[release-please](https://github.com/googleapis/release-please) on every push to
`main` (see `.github/workflows/publish.yml` and `release-please-config.json`).
**Commit subjects and PR titles must use
[Conventional Commits](https://www.conventionalcommits.org/)** so the correct
semver bump (or no release) is chosen.

### Format

```
<type>(optional-scope): <short description>

[optional body]

[optional footer(s)]
```

- Imperative mood, lowercase description, no trailing period
- Keep the subject ≤ ~72 characters
- Breaking changes: **not marked before v1.0.** This package is below 1.0.0, so
  do not use `!` (`feat!: …`) or a `BREAKING CHANGE:` footer, even for breaking
  changes. Describe the break in the PR body and the changelog/upgrade notes
  instead. `release-please-config.json` sets `bump-minor-pre-major: true` as a
  safety net, so a stray marker bumps the minor version, never to 1.0.0. 1.0.0
  is a deliberate decision, released with a `Release-As: 1.0.0` footer.

### Types and release impact

These match `release-please-config.json` `changelog-sections`. Prefer the most
accurate type for the change.

| Type       | When to use                                      | Release |
| ---------- | ------------------------------------------------ | ------- |
| `feat`     | New user-facing capability                       | minor   |
| `fix`      | Bug fix                                          | patch   |
| `perf`     | Performance improvement                          | patch   |
| `revert`   | Revert a previous commit                         | patch   |
| `docs`     | Docs only                                        | none    |
| `style`    | Formatting / lint noise (no behavior change)     | none    |
| `chore`    | Maintenance, deps, tooling that is not a release | none    |
| `refactor` | Internal restructure, no behavior change         | none    |
| `test`     | Tests only                                       | none    |
| `build`    | Build system / packaging                         | none    |
| `ci`       | CI / GitHub Actions / release workflow           | none    |

### How the release flow works

1. Merge a Conventional Commit PR to `main`.
2. release-please opens or updates a **release PR** (version bump + `CHANGELOG.md`).
3. Merge that release PR. release-please tags `vX.Y.Z`, creates a GitHub Release,
   and the publish job runs `npm publish` via OIDC.

### PR / squash-merge titles

If the PR is squash-merged, **the squash commit subject is what release-please
sees**. Titles must also be Conventional Commits (`feat: …`, `fix: …`, etc.).

### Do not version manually

- Do **not** run `npm version`, edit `"version"` in `package.json` for releases,
  or push `v*` tags by hand.
- Do **not** put release notes or version bumps in feature commits;
  release-please owns that (release PR titled like
  `chore(main): release 1.2.3`).

### npm dependencies

- Put theme-only runtime packages in `dependencies` (installed into
  `app/themes/<slug>/node_modules` by the bermooda CLI / `extensions:install`).
- Put shared shop libraries (`react`, `react-dom`, `react-router`, `clsx`,
  `@heroicons/react`, …) in `peerDependencies` so they resolve from the shop
  root. Local `.npmrc` uses `legacy-peer-deps=true` so peers are not nested.

### npm trusted publishing

Configure this GitHub repo as a trusted publisher on npm for `@bermooda/theme-default`
(OIDC). No `NPM_TOKEN` secret is used.
