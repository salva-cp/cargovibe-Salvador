# Changelog

What changes for the people using the project, newest first. Version numbers follow [Semantic Versioning](https://semver.org/).

## Unreleased

- Parking requests can be listed, viewed, created and deleted through the API, which starts with six example requests.
- A request's status follows its life cycle: pending, then approved or rejected, then checked in, then checked out. Any other change is refused with an explanation of what is allowed.
- Approving a request requires the parking spot it gets.
- Invalid data is rejected with a message that names each field that is wrong.
- The app starts in the browser and on iOS, and shows whether it can reach the local API.
- The API starts locally with a single command.
