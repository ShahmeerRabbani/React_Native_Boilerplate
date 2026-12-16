---
title: Data Fetching
---

# Data Fetching

API calls use [RTK Query](https://redux-toolkit.js.org/rtk-query/overview).

## Add an endpoint

```ts title="src/services/productApi.ts"
import { baseApi } from '../api/baseApi';

type Product = { id: string; title: string };

export const productApi = baseApi.injectEndpoints({
  endpoints: build => ({
    products: build.query<Product[], void>({
      query: () => ({ url: '/products' }),
    }),
  }),
});

export const { useProductsQuery } = productApi;
```

## Use it in a screen

```tsx
const { data, error, refetch } = useProductsQuery();

if (error) return <ErrorState error={error} retry={refetch} />;
if (!data) return <ScreenSkeleton kind="home" />;
```

In mock mode, also add the route to `src/data/mocks/handlers.ts`.

## Token refresh

`src/api/baseQueryWithReauth.ts` refreshes an expired access token. Concurrent requests share one refresh. If the server rejects the refresh token, the session ends.

## Errors

`errorMessage(error)` from `src/api/baseQuery.ts` turns an error into readable text. Return errors from your backend as JSON with a `message` field.
