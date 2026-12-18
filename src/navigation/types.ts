import type { Challenge, LegalType } from '../types/models';

export type GuestParams = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  ResetOtp: { challenge: Challenge };
  ResetPassword: { proof: string };
  Legal: { type: LegalType };
};
export type VerificationParams = {
  VerifyRegistration: undefined;
  CompleteProfile: undefined;
  RegistrationSuccess: undefined;
};
export type TabParams = {
  Home: undefined;
  Explore: { query: string } | undefined;
  Activity: undefined;
  Favorite: undefined;
  Settings: undefined;
};
export type ProtectedParams = {
  Tabs: { screen: keyof TabParams } | undefined;
  ItemDetail: { id: string };
  EditProfile: undefined;
  Legal: { type: LegalType };
};
