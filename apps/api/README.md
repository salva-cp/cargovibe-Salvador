# Parking requests API

HTTP API built with Azure Functions (Node.js, v4 programming model). Start it with `npm run dev:api` from the repository root; it listens on `http://localhost:7071/api`.

[requests.http](requests.http) has a ready-to-run example of every request, including the error cases.

## Endpoints

| Method   | Route                           | Purpose                                    | Success          | Errors        |
| -------- | ------------------------------- | ------------------------------------------ | ---------------- | ------------- |
| `GET`    | `/parking-requests`             | List all requests, earliest check-in first | 200              |               |
| `GET`    | `/parking-requests/{id}`        | Get one request                            | 200              | 404           |
| `POST`   | `/parking-requests`             | Create a request                           | 201 + `Location` | 400           |
| `PATCH`  | `/parking-requests/{id}/status` | Change the status                          | 200              | 400, 404, 409 |
| `DELETE` | `/parking-requests/{id}`        | Delete a request                           | 204              | 404           |

## Parking request

| Field            | Type                         | Notes                                              |
| ---------------- | ---------------------------- | -------------------------------------------------- |
| `id`             | string                       | Assigned by the server: `parking_<uuid>`           |
| `driverName`     | string                       | Required, 1 to 100 characters                      |
| `licensePlate`   | string                       | Required, 1 to 20 characters                       |
| `truckType`      | `solo` \| `semi` \| `tanker` | Required                                           |
| `requestedFrom`  | string                       | Required. ISO 8601 with a time zone, stored in UTC |
| `requestedUntil` | string                       | Required. Must be later than `requestedFrom`       |
| `status`         | see below                    | Set by the server, starts as `pending`             |
| `parkingSpotId`  | string                       | Optional. Assigned when the request is approved    |
| `note`           | string                       | Optional, up to 500 characters                     |

## Status transitions

```
pending ──► approved ──► checked_in ──► checked_out
   │
   └──────► rejected
```

`rejected` and `checked_out` are final: a request in one of them cannot change any more. The rule is a single map in [`packages/shared/src/statusTransitions.ts`](../../packages/shared/src/statusTransitions.ts), which the app also uses to decide which actions to offer.

## Request bodies

**Create** (`POST /parking-requests`): the fields `driverName`, `licensePlate`, `truckType`, `requestedFrom`, `requestedUntil` and, optionally, `note`. Text is trimmed and times are converted to UTC. Unknown fields are rejected, so a client cannot set `id` or `status`.

**Change the status** (`PATCH /parking-requests/{id}/status`) has two shapes:

```json
{ "status": "approved", "parkingSpotId": "A-12" }
```

```json
{ "status": "rejected" }
```

Approving must carry the parking spot. Every other change carries only the status, and sending a parking spot with it is an error.

Two different checks apply to a status change, and they fail with different codes:

- Is the body well formed? Checked at the HTTP boundary. Fails with **400**.
- Is the change allowed from the request's current status? Checked by the service against the transition map. Fails with **409**, and the stored request is left untouched.

## Responses

A successful response wraps its payload in `data`:

```json
{ "data": { "id": "parking_...", "status": "pending" } }
```

A failed response always has the same shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request body is not valid",
    "details": [{ "field": "driverName", "message": "is required" }]
  }
}
```

| `code`                      | HTTP status | When                                                                   |
| --------------------------- | ----------- | ---------------------------------------------------------------------- |
| `VALIDATION_ERROR`          | 400         | The body is not valid JSON, or fields are wrong (`details` lists them) |
| `NOT_FOUND`                 | 404         | No request has that id                                                 |
| `INVALID_STATUS_TRANSITION` | 409         | The change is not allowed from the current status                      |
| `INTERNAL_ERROR`            | 500         | Unexpected failure. Details are logged, never returned                 |

Clients should branch on `code`; `message` is meant for people.

## Example data and settings

The API starts with six example requests, one per status at least, with times relative to the moment it starts and fixed ids (`parking_00000000-0000-4000-8000-00000000000N`). Everything is kept in memory, so a restart brings the original six back.

To start with an empty store, set `"SEED_DATA": "false"` under `Values` in `local.settings.json`. That file is created from `local.settings.example.json` the first time the API starts.

## Code layout

```
src/
  functions/      Route table: which handler answers which method and route
  http/           Handlers, body parsing, responses and error-to-status mapping
  validation/     zod schemas for request bodies
  services/       Business rules; no HTTP and no storage details
  repositories/   Repository interface, in-memory implementation, example data
  errors.ts       Errors the API knows how to explain to a client
  dependencies.ts The one place that wires a concrete repository to the service
test/             Vitest tests; handlers are called directly, without the Functions host
```
