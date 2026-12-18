import type { FetchArgs } from '@reduxjs/toolkit/query';
import { readCredential } from '../../storage/credentials';
import type {
  Challenge,
  ExploreParams,
  Identity,
  Preferences,
  ProfileUpdate,
  Registration,
  Session,
} from '../../types/models';
import { legal } from '../legal/content';
import { items, onboarding } from './fixtures';
import {
  accountActivity,
  accounts,
  challenges,
  createChallenge,
  demoEmail,
  demoOtp,
  mockId,
  preferencesByAccount,
  proofs,
  publicChallenge,
  sessionFor,
  sessions,
} from './mockDatabase';

const ok = (data: unknown) => ({ data });
const fail = (status: number, message: string) => ({
  error: { status, data: { message } },
});

export async function handleMockRequest(
  request: FetchArgs,
  token?: string,
  empty = false,
) {
  const { method = 'GET', url, body, params } = request;
  const key = method + ' ' + url;
  const active = token ? sessions.get(token) : undefined;
  const email = String(body?.email ?? '')
    .trim()
    .toLowerCase();
  const challenge = challenges.get(String(body?.challengeId));
  if (key === 'POST /auth/register') {
    const input = body as Registration;
    if (
      !input.consent ||
      !input.name.trim() ||
      !email.includes('@') ||
      input.password.length < 8
    ) {
      return fail(400, 'Check the registration fields.');
    }
    if (accounts.has(email))
      return fail(409, 'An account with this email already exists.');
    accounts.set(email, {
      profile: { name: input.name.trim(), email },
      password: input.password,
      verified: false,
      complete: false,
    });
    return ok(sessionFor(email));
  }
  if (key === 'POST /auth/login') {
    const input = body as Identity;
    if (accounts.get(email)?.password !== input.password)
      return fail(401, 'Email or password is incorrect.');
    return ok(sessionFor(email));
  }
  if (key === 'POST /auth/forgot-password') {
    return ok(publicChallenge(createChallenge(email, 'reset')));
  }
  if (key === 'POST /auth/refresh-token') {
    const credential = String(body?.refreshToken ?? '');
    const found = [...sessions.values()].find(
      session => session.refreshToken === credential,
    );
    const [kind, encoded, phase, expires] = credential.split(':');
    if (kind !== 'mock' || !encoded || Number(expires) <= Date.now())
      return fail(401, 'The session expired.');
    if (found) return ok(sessionFor(found.email, found));
    if (sessions.size || credential !== (await readCredential()))
      return fail(401, 'The session expired.');
    // A simulator-only credential restored from its own Keychain namespace.
    const restoredEmail = decodeURIComponent(encoded);
    if (!accounts.has(restoredEmail) && restoredEmail !== demoEmail) {
      accounts.set(restoredEmail, {
        profile: { name: 'Returning user', email: restoredEmail },
        password: '',
        verified: phase !== 'unverified',
        complete: phase === 'authenticated',
      });
    }
    return accounts.has(restoredEmail)
      ? ok(sessionFor(restoredEmail))
      : fail(401, 'The session expired.');
  }
  if (key === 'POST /auth/reset-password') {
    const proof = proofs.get(String(body?.proof));
    if (!proof || proof.expiresAt <= Date.now())
      return fail(400, 'Reset verification expired. Request a new code.');
    if (String(body?.password ?? '').length < 8)
      return fail(400, 'Use at least eight characters.');
    proofs.delete(String(body.proof));
    const account = accounts.get(proof.email);
    if (account) {
      account.password = body.password;
      for (const session of sessions.values()) {
        if (session.email === proof.email) sessions.delete(session.accessToken);
      }
    }
    return ok({ success: true });
  }
  if (
    key === 'POST /auth/verify-reset-otp' ||
    key === 'POST /auth/verify-otp' ||
    key === 'POST /auth/resend-otp'
  ) {
    const purpose = key.endsWith('verify-reset-otp')
      ? 'reset'
      : key.endsWith('verify-otp')
      ? 'register'
      : body?.purpose;
    if (
      !challenge ||
      challenge.purpose !== purpose ||
      (purpose === 'register' && active?.email !== challenge.email)
    ) {
      return fail(400, 'Request a new code.');
    }
    if (key.endsWith('resend-otp')) {
      if (challenge.resendAt > Date.now())
        return fail(429, 'Wait before requesting another code.');
      challenges.delete(challenge.id);
      return ok(
        publicChallenge(createChallenge(challenge.email, challenge.purpose)),
      );
    }
    if (challenge.expiresAt <= Date.now())
      return fail(400, 'This code expired. Request a new code.');
    if (challenge.attempts >= 5)
      return fail(429, 'Too many attempts. Request a new code.');
    challenge.attempts += 1;
    if (body?.code !== demoOtp) return fail(400, 'That code is incorrect.');
    challenges.delete(challenge.id);
    if (purpose === 'reset') {
      const proof = mockId('reset-proof');
      proofs.set(proof, {
        email: challenge.email,
        expiresAt: Date.now() + 300_000,
      });
      return ok({ proof });
    }
    accounts.get(challenge.email)!.verified = true;
    return ok(sessionFor(challenge.email, active));
  }
  if (key === 'GET /content/onboarding') return ok(onboarding);
  if (method === 'GET' && url.startsWith('/content/legal/')) {
    const type = url.split('/').pop();
    return type === 'terms' || type === 'privacy'
      ? ok(legal[type])
      : fail(404, 'Document unavailable.');
  }
  if (!active || active.expiresAt <= Date.now())
    return fail(401, 'Sign in to continue.');
  const account = accounts.get(active.email)!;
  if (key === 'GET /auth/session') {
    const phase = !account.verified
      ? 'unverified'
      : account.complete
      ? 'authenticated'
      : 'profile_incomplete';
    const current = [...challenges.values()].find(
      entry => entry.email === active.email && entry.purpose === 'register',
    );
    return ok({
      phase,
      ...(current && { challenge: publicChallenge(current as Challenge) }),
    } satisfies Partial<Session>);
  }
  if (key === 'POST /auth/logout') {
    sessions.delete(active.accessToken);
    return ok({ success: true });
  }
  if (!account.verified) return fail(403, 'Verify your account to continue.');
  if (key === 'GET /user/profile') return ok({ ...account.profile });
  if (key === 'PATCH /user/profile') {
    const input = body as ProfileUpdate;
    if (!input.name?.trim()) return fail(400, 'Name is required.');
    account.profile = { ...input, email: active.email };
    account.complete = true;
    return ok({ ...account.profile });
  }
  if (!account.complete) return fail(403, 'Complete your profile first.');
  const activity = accountActivity(active.email);
  if (key === 'GET /home') {
    return ok({
      banner: 'A fresh place to start.',
      featured: empty ? [] : items.slice(0, 3),
      updates: empty ? [] : activity.slice(0, 2),
    });
  }
  if (key === 'GET /explore') {
    const { search, category, page } = params as ExploreParams;
    const matches = empty
      ? []
      : items.filter(
          item =>
            (category === 'All' || item.category === category) &&
            (item.title + ' ' + item.summary)
              .toLowerCase()
              .includes(search.toLowerCase().trim()),
        );
    return ok({
      items: matches.slice(page * 4, page * 4 + 4),
      nextPage: (page + 1) * 4 < matches.length ? page + 1 : null,
    });
  }
  if (method === 'GET' && url.startsWith('/explore/')) {
    const item = items.find(entry => entry.id === url.split('/').pop());
    return item ? ok(item) : fail(404, 'This item is unavailable.');
  }
  if (key === 'GET /activities') {
    return ok(
      empty
        ? []
        : activity.filter(item => params?.filter !== 'unread' || !item.read),
    );
  }
  if (method === 'PATCH' && url.startsWith('/activities/')) {
    const index = activity.findIndex(item => item.id === url.split('/').pop());
    if (index < 0) return fail(404, 'Activity was not found.');
    activity[index] = { ...activity[index], read: Boolean(body?.read) };
    return ok(activity[index]);
  }
  const preferences: Preferences = preferencesByAccount.get(active.email) ?? {
    appearance: 'system',
    notifications: false,
  };
  if (key === 'GET /settings') return ok(preferences);
  if (key === 'PATCH /settings') {
    const updated = { ...preferences, ...body } as Preferences;
    preferencesByAccount.set(active.email, updated);
    return ok(updated);
  }
  return fail(404, 'This endpoint is unavailable.');
}
