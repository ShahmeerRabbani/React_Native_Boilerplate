export type SessionPhase =
  | 'unverified'
  | 'profile_incomplete'
  | 'registration_success'
  | 'authenticated';
export type Challenge = { id: string; expiresAt: number; resendAt: number };
export type Session = {
  phase: SessionPhase;
  accessToken: string;
  refreshToken: string;
  challenge?: Challenge;
};
export type Identity = { email: string; password: string };
export type Registration = Identity & { name: string; consent: boolean };
export type Profile = {
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
};
export type ProfileUpdate = Omit<Profile, 'email'>;
export type Appearance = 'system' | 'light' | 'dark';
export type Preferences = { notifications: boolean; appearance: Appearance };
export type Item = {
  id: string;
  title: string;
  category: string;
  summary: string;
  art: number;
};
export type Activity = {
  id: string;
  title: string;
  detail: string;
  read: boolean;
};
export type Feed = { banner: string; featured: Item[]; updates: Activity[] };
export type ExploreParams = { search: string; category: string; page: number };
export type ExploreResults = { items: Item[]; nextPage: number | null };
export type LegalType = 'terms' | 'privacy';
export type LegalContent = { title: string; paragraphs: string[] };
