import { createApi } from '@reduxjs/toolkit/query/react';
import { apiNamespace } from './baseQuery';
import { baseQueryWithReauth } from './baseQueryWithReauth';

export const baseApi = createApi({
  reducerPath: apiNamespace,
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Profile', 'Home', 'Explore', 'Activity', 'Settings'],
  endpoints: () => ({}),
});
