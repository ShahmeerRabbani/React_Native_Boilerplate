---
title: API Configuration
---

# API Configuration

The boilerplate does not use `.env` files. API settings are in `src/config/api.ts`.

| Setting | Meaning |
| --- | --- |
| `mode` | `mock` or `live` |
| `baseUrl` | Your backend, HTTPS only |
| `mockDelayMs` | Delay added to mock responses |
| `scenario` | `normal`, `offline`, `server-error`, `empty`, `expired-refresh` |

## Go live

```ts title="src/config/api.ts"
export const apiConfig: ApiConfig = {
  mode: 'live',
  baseUrl: 'https://api.example.com',
  mockDelayMs: 0,
  scenario: 'normal',
};
```

:::warning

This file is part of the app bundle. Do not put secrets in it.

:::
