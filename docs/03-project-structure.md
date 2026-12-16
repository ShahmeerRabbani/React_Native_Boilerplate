---
title: Project Structure
---

# Project Structure

```text
src/
├── App.tsx          Providers and root
├── api/             Base query, token refresh, mock transport
├── assets/          Images
├── components/
│   ├── layout/      ScreenWrapper
│   └── ui/          Reusable components
├── config/          API mode and base URL
├── data/            Mock data and legal text
├── hooks/           Reusable hooks
├── navigation/      Navigators, route types, navigation ref
├── pages/           Screens
├── redux/           Store, slices, typed hooks
├── services/        RTK Query endpoints
├── storage/         Keychain and Async Storage
├── theme/           Colors, spacing, radius, typography
└── types/           Shared models
__tests__/           Jest tests
scripts/             Security scan
```

## Where to put new code

| You are adding | Folder |
| --- | --- |
| A screen | `src/pages/<feature>/` |
| A reusable control | `src/components/ui/` |
| An API endpoint | `src/services/` |
| Global state | `src/redux/slices/` |
| A route | `src/navigation/` |
