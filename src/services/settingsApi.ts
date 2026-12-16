import { baseApi } from '../api/baseApi';
import type { Preferences } from '../types/models';

export const settingsApi = baseApi.injectEndpoints({
  endpoints: build => ({
    settings: build.query<Preferences, void>({
      query: () => ({ url: '/settings' }),
      providesTags: ['Settings'],
    }),
    updateSettings: build.mutation<Preferences, Partial<Preferences>>({
      query: body => ({ url: '/settings', method: 'PATCH', body }),
      invalidatesTags: (_data, error) => (error ? [] : ['Settings']),
    }),
  }),
});
