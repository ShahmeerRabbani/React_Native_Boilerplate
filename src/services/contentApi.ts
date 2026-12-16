import { baseApi } from '../api/baseApi';
import type { onboarding } from '../data/mocks/fixtures';
import type { LegalContent, LegalType } from '../types/models';

export const contentApi = baseApi.injectEndpoints({
  endpoints: build => ({
    onboarding: build.query<typeof onboarding, void>({
      query: () => ({ url: '/content/onboarding' }),
    }),
    legal: build.query<LegalContent, LegalType>({
      query: type => ({ url: '/content/legal/' + type }),
    }),
  }),
});
