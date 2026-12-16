import { baseApi } from '../api/baseApi';
import type { Activity } from '../types/models';

export const activityApi = baseApi.injectEndpoints({
  endpoints: build => ({
    activities: build.query<Activity[], 'all' | 'unread'>({
      query: filter => ({ url: '/activities', params: { filter } }),
      providesTags: ['Activity'],
    }),
    updateActivity: build.mutation<Activity, { id: string; read: boolean }>({
      query: ({ id, read }) => ({
        url: '/activities/' + encodeURIComponent(id),
        method: 'PATCH',
        body: { read },
      }),
      invalidatesTags: (_data, error) => (error ? [] : ['Activity', 'Home']),
    }),
  }),
});
