import { baseApi } from '../api/baseApi';
import type { Feed } from '../types/models';

export const homeApi = baseApi.injectEndpoints({
  endpoints: build => ({
    home: build.query<Feed, void>({
      query: () => ({ url: '/home' }),
      providesTags: ['Home'],
    }),
  }),
});
