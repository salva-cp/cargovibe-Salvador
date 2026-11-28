# Changelog

What changes for the people using the project, newest first. Version numbers follow [Semantic Versioning](https://semver.org/).

## Unreleased

- Parking requests can be listed, viewed, created and deleted through the API, which starts with six example requests.
- A request's status follows its life cycle: pending, then approved or rejected, then checked in, then checked out. Any other change is refused with an explanation of what is allowed.
- Approving a request requires the parking spot it gets.
- Invalid data is rejected with a message that names each field that is wrong.
- The app lists every parking request with its driver, truck, time window and status, and the list can be refreshed.
- The list can be filtered by status.
- On a wide window the list and the detail are laid out in two columns, and on a phone in one. On a large monitor the content stays centred instead of stretching.
- Pressing a request opens its detail: every field, with the status highlighted.
- From the detail, a request can be approved (the app asks for the parking spot), rejected, checked in and checked out. Only the changes its current status allows are offered.
- Rejecting and checking out ask for confirmation first, because they cannot be undone.
- Every change is followed by a message saying whether it worked. If someone else changed the request in the meantime, the screen updates to its real status.
- While the list loads, when there is nothing to list and when loading fails, the app says so. After a failure it offers to retry.
- The API starts locally with a single command.
