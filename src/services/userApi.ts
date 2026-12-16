import { baseApi } from '../api/baseApi';
import type { Profile, ProfileUpdate } from '../types/models';

export const userApi = baseApi.injectEndpoints({
  endpoints: build => ({
    profile: build.query<Profile, void>({
      query: () => ({ url: '/user/profile' }),
      providesTags: ['Profile'],
    }),
    updateProfile: build.mutation<Profile, ProfileUpdate>({
      query: body => ({ url: '/user/profile', method: 'PATCH', body }),
      invalidatesTags: (_data, error) => (error ? [] : ['Profile', 'Home']),
    }),
  }),
});
