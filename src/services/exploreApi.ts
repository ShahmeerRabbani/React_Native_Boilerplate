import { baseApi } from '../api/baseApi';
import type { ExploreParams, ExploreResults, Item } from '../types/models';

export const exploreApi = baseApi.injectEndpoints({
  endpoints: build => ({
    explore: build.infiniteQuery<
      ExploreResults,
      Omit<ExploreParams, 'page'>,
      number
    >({
      infiniteQueryOptions: {
        initialPageParam: 0,
        getNextPageParam: page => page.nextPage ?? undefined,
      },
      query: ({ queryArg, pageParam }) => ({
        url: '/explore',
        params: { ...queryArg, page: pageParam },
      }),
      providesTags: ['Explore'],
    }),
    item: build.query<Item, string>({
      query: id => ({ url: '/explore/' + encodeURIComponent(id) }),
      providesTags: ['Explore'],
    }),
  }),
});
