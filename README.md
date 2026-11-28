# Truck parking requests

A small full-stack prototype for managing truck parking requests, built as a case study for cargovibe.

- **API**: Azure Functions (TypeScript, v4 programming model), run locally with Azure Functions Core Tools.
- **Mobile app**: Expo (TypeScript, Expo Router) for iOS, Android and the web.
- **Shared package**: domain types and rules used by both.

The required scope is implemented. The API lists, gets, creates and deletes requests and changes their status, with validation and the status life cycle enforced. The app has a request list (refresh, status filter) and a detail screen whose status actions ask for confirmation and report their result. The optional AI assistant is not built; see [Not done, and how I would continue](#not-done-and-how-i-would-continue).

## Requirements

- **Node.js 24** (`.nvmrc` pins it). Any other version is refused at install time, see [Troubleshooting](#troubleshooting).
- npm, which ships with Node.
- To run the app natively: Xcode with an iOS simulator, or Android Studio with an emulator. The web version only needs a browser.

Azure Functions Core Tools are a development dependency, so `npm install` provides them and no global install is needed. The first install downloads about 620 MB.

Tested on macOS with Node 24: in the browser at phone and desktop widths, and in the iOS simulator (iPhone 17 Pro, iOS 26.2, Expo Go) in portrait and landscape. The npm scripts avoid shell-specific syntax so they should also work on Windows and Linux, but that and the Android emulator have not been verified.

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

Then press `w` to open it in the browser, `i` for the iOS simulator or `a` for the Android emulator. Options after `--` go to Expo, for example `npm run dev:mobile -- --ios`.

The app looks for the API at `http://localhost:7071/api` (in the Android emulator, `http://10.0.2.2:7071/api`). To use another address, create `apps/mobile/.env.local` with the line below and restart the app:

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

### App layers

The app has the same separation, seen from the other side:

| Layer      | Folder                       | Responsibility                                                           |
| ---------- | ---------------------------- | ------------------------------------------------------------------------ |
| Screens    | `apps/mobile/src/app`        | One file per route (Expo Router). Decide what to show for each state     |
| Components | `apps/mobile/src/components` | Reusable pieces that only draw: cards, badges, buttons, dialogs, a toast |
| State      | `apps/mobile/src/hooks`      | Server data through TanStack Query: loading, failed or cached            |
| API        | `apps/mobile/src/api`        | The only code that knows URLs. Returns data or throws one typed error    |

Server data lives in the TanStack Query cache and nowhere else, so there is no global store. What belongs to one screen, such as the status filter or which dialog is open, is plain component state.

Status changes are pessimistic: the screen changes only after the API has answered. The detail then shows the request the API returned and the list is fetched again. A 409 or a 404 means the copy on screen is out of date, so everything is fetched again and the screen shows the real status.

Which actions the detail offers comes from `getStatusActions`, a pure function over the shared transition map. It also says what each action needs first: a parking spot for an approval, a confirmation for a change to a final status.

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

In the app, the two pieces of logic that do not need a screen are tested:

- **API client**: a response becomes data, and every kind of failure (an API error, no connection, an unexpected answer) becomes one typed error.
- **Status actions**: which changes each status offers, that none of them is one the API would refuse, and that a change to a final status is never sent without a confirmation.

## Assumptions and trade-offs

Decisions the case study left open:

- **Truck types are a closed list** (`solo`, `semi`, `tanker`). The brief gives them as examples; a closed list keeps validation strict and is one line to extend.
- **Times must carry a time zone** and are stored in UTC. A time without one does not say which instant it means. The app shows them in the time zone of the device, on a 24-hour clock.
- **Unknown fields are rejected, not ignored.** A client that tries to set `id` or `status` on creation finds out immediately.
- **A parking spot is assigned on approval only**, and it is mandatory there.
- **A refused status change answers 409 Conflict**, not 400: the request is well formed, it just conflicts with the current state of the resource. The message says which changes are allowed.
- **A request can be deleted in any status.** The brief sets no restriction.
- **After a failed refresh the app shows the error, not the previous list.** Where the status drives decisions, an explicit error is better than data that may be out of date.
- **Confirmation dialogs are built on `Modal`.** React Native's `Alert` does nothing in a browser, and one implementation behaves the same on the web, iOS and Android.
- **Few dependencies in the app.** It starts from an empty Expo project instead of the default template: what Expo Router needs, plus TanStack Query. Styling is plain `StyleSheet` with a small set of design tokens.

## Limitations, and what I would do in production

- **Data lives in memory.** It is lost on restart and would not be shared between Function instances. A database implementation of the repository interface solves both.
- **No concurrency control.** Two simultaneous status changes on the same request could both pass the check. With a database I would use optimistic concurrency (a version or ETag).
- **A parking spot can be assigned twice** for overlapping time windows. The brief does not ask for that check.
- **No authentication or pagination.** The API returns every request and the app filters by status on its side, which only suits a small number of requests.
- **Cross-field validation comes second.** "Check-out later than check-in" is only reported once every field is individually valid, so a client may need two rounds.
- **The app trusts the shape of the API's answers.** Both sides share the types at compile time, but the app does not validate responses at run time.
- **The app's requests have no timeout.** If the server accepts a connection and never answers, the screen keeps waiting.
- **On a phone the list does not refresh by itself** when the app returns to the foreground, as it does when a browser tab regains focus. Pulling down and the Refresh button always work.
- **CORS is open (`*`) in the local settings only.** In Azure it would be restricted on the Function App.

## Not done, and how I would continue

**What I prioritised.** First a thin slice that ran end to end (monorepo, one API route, the app reading it), to remove the technical risks early. Then the domain rule in one shared place with the backend tests around it, then the two screens with honest loading, empty and error states, and documentation as each part closed. Extras came last.

**Not done:**

- **The optional AI assistant.** I left it for last and did not build it. My plan was a read-only endpoint, `POST /api/assistant/query`, in two steps: the question becomes a small structured filter that is validated against a schema, and the filter then runs over the real data, so an answer can only contain requests that exist. A deterministic interpreter would come first, with an LLM behind the same interface and a fall-back to the deterministic one whenever its output does not validate. A suggested status change would be returned as a suggestion only, and go through the same confirmation dialog and the same `PATCH` as a manual action.
- **Android, Windows and Linux** have not been run.
- **Creating and deleting requests from the app.** The API supports both; the brief asks the app for two screens, list and detail.
- **Automated tests of the screens.** The app's logic is tested where it is a pure function; the screens were checked by hand in the browser and in the iOS simulator.

## Use of AI

I built this project with Claude Code, Anthropic's coding assistant, and it did most of the typing: the code, the tests and this documentation.

- **How the work went.** A written plan split the project into small steps. For each one I gave the go-ahead, the assistant implemented it, ran the checks, and explained what it had done and why before the next step started.
- **Who decided what.** The assistant proposed most of the design. The scope, the order of the work and the choices it put to me were my decisions: for example, leaving the optional assistant for last, and requiring Node 24 rather than installing Core Tools separately.
- **How it was checked.** Automated tests and type checking on every step, each example in `requests.http` run against the local API, and the app exercised in the browser and in the iOS simulator. Two problems that only show on iOS were found and fixed that way.
- **Traceability.** Every commit made with the assistant carries a `Co-Authored-By` trailer.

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

- **`npm install` fails with `EBADENGINE`.** The project requires Node 24, the only version it has been tested with. Node 26 in particular breaks it: the Core Tools npm installer (4.17.0) silently fails to unpack its binaries there, which leaves the `func` command missing.
- **`azure.functions.webjobs.storage: Unhealthy` in the API log.** This is expected. No storage account is configured, and HTTP-triggered functions do not need one.
- **`npm install` reports vulnerabilities.** In November 2026 `npm audit` lists 8 findings (5 moderate, 3 high). All of them are inside two development tools: the Core Tools installer (`extract-zip`, `glob`, `minimatch`, `brace-expansion`, `rimraf`) and Expo's build tooling (`minimatch`). None is code that runs in the API or ships in the app. `npm audit fix` cannot update them, and `--force` would downgrade Expo or Core Tools, so they are left as they are.
- **Port 7071 or 8081 is already in use.** Expo offers another port by itself. For the API, add `"LocalHttpPort": 7072` under `Host` in `apps/api/local.settings.json`, and point the app at it with `EXPO_PUBLIC_API_URL` as described in [Getting started](#getting-started).
- **The API restarts whenever a file is saved.** The Functions host keeps serving the old code after a recompile, so the dev script restarts it. Data kept in memory is reset on every restart.
