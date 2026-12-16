---
title: Storage
---

# Storage

| Data | Where | File |
| --- | --- | --- |
| Refresh token | Keychain or Keystore | `src/storage/credentials.ts` |
| Onboarding, appearance | Async Storage | `src/storage/preferences.ts` |
| Access token | Memory only (Redux) | `src/redux/slices/authSlice.ts` |

Mock and live modes use separate credential entries.

```ts
import { saveAppearance, readPreferences } from '../storage/preferences';

await saveAppearance('dark');
const { appearance } = await readPreferences();
```

Do not store passwords or tokens in Async Storage.
