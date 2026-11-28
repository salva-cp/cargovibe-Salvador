# Truck parking requests

A small full-stack prototype for managing truck parking requests, built as a case study for cargovibe.

- **API**: Azure Functions (TypeScript, v4 programming model), run locally with Azure Functions Core Tools.
- **Mobile app**: Expo (TypeScript, Expo Router) for iOS, Android and the web.
- **Shared package**: domain types and rules used by both.

> **Status: work in progress.** The API is complete and tested, and the app covers the whole flow: a filterable list, the detail and the status changes, on phone and desktop widths. The final check on the iOS simulator and the app section of this README are next.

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

It listens on `http://localhost:7071/api` and starts with six example requests. Open <http://localhost:7071/api/parking-requests> to check it.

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

## Architecture

```
apps/
  api/        Azure Functions HTTP API
  mobile/     Expo app (screens live in src/app)
packages/
  shared/     Domain types and rules shared by the API and the app
```

The three packages are npm workspaces. `packages/shared` is compiled to plain JavaScript and imported by the other two as `@cargovibe/shared`, so the API and the app always agree on the data model.

### One rule, one place

The allowed status changes are a single map in [`packages/shared/src/statusTransitions.ts`](packages/shared/src/statusTransitions.ts). The API consults it to accept or refuse a change, and the app uses it to decide which actions to offer. Final statuses are derived from the same map instead of being listed separately, so the two cannot disagree.

### API layers

A request crosses four small layers, each with one job:

| Layer         | Folder                      | Responsibility                                                          |
| ------------- | --------------------------- | ----------------------------------------------------------------------- |
| Route table   | `apps/api/src/functions`    | Maps a method and a route to a handler                                  |
| HTTP handlers | `apps/api/src/http`         | Read the request, validate the body, call the service, build a response |
| Service       | `apps/api/src/services`     | Business rules. Knows nothing about HTTP or storage                     |
| Repository    | `apps/api/src/repositories` | Data access behind an interface, with an in-memory implementation       |

`apps/api/src/dependencies.ts` is the only file that names the concrete repository. Replacing the in-memory store with a database means writing another implementation of the interface and changing that file; the service, the handlers and their tests stay as they are.

Errors follow the same idea. The service throws typed errors and knows nothing about status codes; a single wrapper turns them into HTTP responses, and anything unexpected becomes a generic 500 whose details are logged, not returned.

## API

| Method   | Route                           | Purpose                                    | Success          | Errors        |
| -------- | ------------------------------- | ------------------------------------------ | ---------------- | ------------- |
| `GET`    | `/parking-requests`             | List all requests, earliest check-in first | 200              |               |
| `GET`    | `/parking-requests/{id}`        | Get one request                            | 200              | 404           |
| `POST`   | `/parking-requests`             | Create a request                           | 201 + `Location` | 400           |
| `PATCH`  | `/parking-requests/{id}/status` | Change the status                          | 200              | 400, 404, 409 |
| `DELETE` | `/parking-requests/{id}`        | Delete a request                           | 204              | 404           |

Successful responses are `{ "data": ... }` and failed ones are `{ "error": { "code", "message", "details" } }`, with a stable `code` for clients to branch on.

The full reference (fields, validation rules, error codes) is in [apps/api/README.md](apps/api/README.md), and [apps/api/requests.http](apps/api/requests.http) has a ready-to-run example of every request.

## Tests

```bash
npm test
```

The tests (Vitest) concentrate on the backend, where the rules live:

- **Status transitions**: every combination of two statuses, 25 in total, against a hand-written list of the four allowed ones.
- **Validation**: required fields, time formats and time zones, check-out later than check-in, and the two shapes of a status change.
- **Service**: a request's whole life, each kind of refused change (which must leave the data untouched) and the not-found cases.
- **HTTP handlers**: status codes and response bodies. Handlers are called directly, without starting the Functions host.
- **App API client**: a response becomes data, and every kind of failure (an API error, no connection, an unexpected answer) becomes one typed error.
- **App status actions**: which changes each status offers, that none of them is one the API would refuse, and that a change to a final status is never sent without a confirmation.

## Assumptions and trade-offs

Decisions the case study left open:

- **Truck types are a closed list** (`solo`, `semi`, `tanker`). The brief gives them as examples; a closed list keeps validation strict and is one line to extend.
- **Times must carry a time zone** and are stored in UTC. A time without one does not say which instant it means.
- **Unknown fields are rejected, not ignored.** A client that tries to set `id` or `status` on creation finds out immediately.
- **A parking spot is assigned on approval only**, and it is mandatory there.
- **A refused status change answers 409 Conflict**, not 400: the request is well formed, it just conflicts with the current state of the resource. The message says which changes are allowed.
- **A request can be deleted in any status.** The brief sets no restriction.

Known limitations, and what I would do about them in production:

- **Data lives in memory.** It is lost on restart and would not be shared between Function instances. A database implementation of the repository interface solves both.
- **No concurrency control.** Two simultaneous status changes on the same request could both pass the check. With a database I would use optimistic concurrency (a version or ETag).
- **A parking spot can be assigned twice** for overlapping time windows. The brief does not ask for that check.
- **Cross-field validation comes second.** "Check-out later than check-in" is only reported once every field is individually valid, so a client may need two rounds.
- **No authentication, pagination or filtering**, all out of scope here.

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
