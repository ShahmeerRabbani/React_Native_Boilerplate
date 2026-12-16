type ApiConfig = {
  mode: 'mock' | 'live';
  baseUrl: string;
  mockDelayMs: number;
  scenario: 'normal' | 'offline' | 'server-error' | 'empty' | 'expired-refresh';
};
export const apiConfig: ApiConfig = {
  mode: 'mock',
  baseUrl: '',
  mockDelayMs: 850,
  scenario: 'normal',
};

if (apiConfig.mode === 'live' && !apiConfig.baseUrl.startsWith('https://')) {
  throw new Error('Live API mode requires an HTTPS base URL.');
}
