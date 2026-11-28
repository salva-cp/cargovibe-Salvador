# Truck parking requests

A small full-stack prototype for managing truck parking requests, built as a case study for cargovibe.

- **API**: Azure Functions (TypeScript, v4 programming model), run locally with Azure Functions Core Tools.
- **Mobile app**: Expo (TypeScript, Expo Router) for iOS, Android and the web.
- **Shared package**: domain types and rules used by both.

> **Status: work in progress.** The repository skeleton is in place and the app reaches the API end to end. The parking-request features are being built on top of it, and this README grows with each step.

## Requirements

- **Node.js 22 (22.12 or later) or 24** (`.nvmrc` pins 24). Node 26 is not supported yet, see [Troubleshooting](#troubleshooting).
- npm, which ships with Node.
- To run the app natively: Xcode with an iOS simulator, or Android Studio with an emulator. The web version only needs a browser.

Azure Functions Core Tools are a development dependency, so `npm install` provides them and no global install is needed. The first install downloads about 620 MB.

Tested on macOS with Node 24, in the browser and in the iOS simulator (iOS 26.2, Expo Go). The npm scripts avoid shell-specific syntax so they should also work on Windows and Linux, but that and the Android emulator have not been verified yet.

## Getting started

Install everything from the repository root:

```bash
npm install
```

Start the API in one terminal:

```bash
npm run dev:api
```

It listens on `http://localhost:7071/api`. Open <http://localhost:7071/api/parking-requests> to check it.

Start the app in a second terminal:

```bash
npm run dev:mobile
```

Then press `w` to open it in the browser, `i` for the iOS simulator or `a` for the Android emulator.

### API address used by the app

| Where the app runs     | Default API address         |
| ---------------------- | --------------------------- |
| Browser, iOS simulator | `http://localhost:7071/api` |
| Android emulator       | `http://10.0.2.2:7071/api`  |

To point the app at another address, create `apps/mobile/.env.local` with the line below and restart the app:

```
EXPO_PUBLIC_API_URL=http://localhost:7071/api
```

A physical phone is not covered by this setup: the local Functions host only listens on `localhost`, so another device cannot reach it.

## Repository structure

```
apps/
  api/        Azure Functions HTTP API
  mobile/     Expo app (screens live in src/app)
packages/
  shared/     Domain types and rules shared by the API and the app
```

The three packages are npm workspaces. `packages/shared` is compiled to plain JavaScript and imported by the other two as `@cargovibe/shared`, so the API and the app always agree on the data model.

## Scripts

Run them from the repository root.

| Command              | What it does                                                          |
| -------------------- | --------------------------------------------------------------------- |
| `npm run dev:api`    | Builds the shared package and the API, then starts the Functions host |
| `npm run dev:mobile` | Builds the shared package and starts the Expo dev server              |
| `npm run build`      | Compiles the shared package and the API                               |
| `npm test`           | Runs the automated tests (Vitest)                                     |
| `npm run typecheck`  | Type-checks the three packages and the tests                          |
| `npm run format`     | Formats the code with Prettier (`npm run format:check` only reports)  |

## Troubleshooting

- **`npm install` fails with `EBADENGINE`.** The Node version is not supported; use Node 22 or 24. Node 26 is excluded on purpose: the Core Tools npm installer (4.17.0) silently fails to unpack its binaries there, which leaves the `func` command missing.
- **`azure.functions.webjobs.storage: Unhealthy` in the API log.** This is expected. No storage account is configured, and HTTP-triggered functions do not need one.
- **The API restarts whenever a file is saved.** The Functions host keeps serving the old code after a recompile, so the dev script restarts it. Data kept in memory is reset on every restart.
