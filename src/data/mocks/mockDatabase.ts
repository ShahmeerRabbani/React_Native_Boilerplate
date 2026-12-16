import type {
  Activity,
  Challenge,
  Preferences,
  Profile,
  Session,
} from '../../types/models';
import { activities } from './fixtures';

type Account = {
  profile: Profile;
  password: string;
  verified: boolean;
  complete: boolean;
};
export type MockSession = {
  email: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
};
export type MockChallenge = Challenge & {
  email: string;
  attempts: number;
  purpose: 'register' | 'reset';
};

export const demoEmail = 'demo@example.com';
export const demoPassword = 'Demo@123';
export const demoOtp = '123456';

export const accounts = new Map<string, Account>();
export const sessions = new Map<string, MockSession>();
export const challenges = new Map<string, MockChallenge>();
export const proofs = new Map<string, { email: string; expiresAt: number }>();
export const activityByAccount = new Map<string, Activity[]>();
export const preferencesByAccount = new Map<string, Preferences>();

export function resetMockDatabase() {
  [
    accounts,
    sessions,
    challenges,
    proofs,
    activityByAccount,
    preferencesByAccount,
  ].forEach(map => map.clear());
  accounts.set(demoEmail, {
    profile: { name: 'Demo User', email: demoEmail, avatar: '0' },
    password: demoPassword,
    verified: true,
    complete: true,
  });
}
resetMockDatabase();

export function mockId(prefix: string) {
  return prefix + '-' + Date.now() + '-' + Math.random().toString(36).slice(2);
}

export function createChallenge(
  email: string,
  purpose: MockChallenge['purpose'],
) {
  const now = Date.now();
  const challenge = {
    id: mockId(purpose),
    email,
    purpose,
    attempts: 0,
    expiresAt: now + 300_000,
    resendAt: now + 30_000,
  };
  challenges.set(challenge.id, challenge);
  return challenge;
}

export function publicChallenge({
  id,
  expiresAt,
  resendAt,
}: Challenge): Challenge {
  return { id, expiresAt, resendAt };
}

export function sessionFor(email: string, existing?: MockSession): Session {
  const account = accounts.get(email)!;
  const phase = !account.verified
    ? 'unverified'
    : account.complete
    ? 'authenticated'
    : 'profile_incomplete';
  if (existing) sessions.delete(existing.accessToken);
  const accessToken = mockId('access');
  const refreshToken = [
    'mock',
    encodeURIComponent(email),
    phase,
    Date.now() + 86400_000,
    mockId('refresh'),
  ].join(':');
  sessions.set(accessToken, {
    email,
    accessToken,
    refreshToken,
    expiresAt: Date.now() + 300_000,
  });
  const challenge =
    phase === 'unverified'
      ? [...challenges.values()].find(
          entry => entry.email === email && entry.purpose === 'register',
        ) ?? createChallenge(email, 'register')
      : undefined;
  return {
    phase,
    accessToken,
    refreshToken,
    ...(challenge && { challenge: publicChallenge(challenge) }),
  };
}

export function accountActivity(email: string) {
  if (!activityByAccount.has(email)) {
    activityByAccount.set(
      email,
      activities.map(item => ({ ...item })),
    );
  }
  return activityByAccount.get(email)!;
}
