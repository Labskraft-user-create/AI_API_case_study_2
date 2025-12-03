# Playwright Request POJO API Testing Framework

This repository contains a minimal Plain Old JavaScript Object (POJO) framework for API testing built on Playwright's request context.

What's included
- `src/baseApiClient.js`: Base API client that wraps Playwright `request` context and provides `get`, `post`, `put`, `del` helpers.
- `src/models/*.js`: Simple POJO builders / normalizers for requests and responses.
- `src/api/*.js`: Endpoint classes (example: `UsersApi`) that consume `BaseApiClient`.
- `src/utils/*.js`: Utility helpers (query builder, auth header helper).
- `src/testData/*.js`: Test data POJOs for use in tests.
- `examples/runExample.js`: Lightweight example showing usage against a public API.

Quick start
1. Install dependencies (already present if you ran npm before):

```powershell
npm install
```

2. Run the example:

```powershell
npm run api:example
```

Notes
- The framework intentionally uses plain JavaScript objects (no classes for models) so payloads remain simple POJOs.
- `BaseApiClient` uses Playwright's request context under the hood — it performs efficient HTTP requests and supports cookie management, timeouts and headers.

Next steps
- Add more endpoint classes under `src/api/` to match your API surface.
- Integrate with a test runner (e.g., Jest or Playwright Test) and use fixtures to manage client lifecycle.
