import { apiConfig } from '../../config/api';
import { z } from 'zod';

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email('Enter a valid email address.');
const password = z.string().min(8, 'Use at least eight characters.');
const name = z
  .string()
  .trim()
  .min(2, 'Enter at least two characters.')
  .max(60, 'Use 60 characters or fewer.');
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
});
export const forgotSchema = z.object({ email });
export const signupSchema = z
  .object({
    email,
    password,
    name,
    confirmation: z.string(),
    consent: z
      .boolean()
      .refine(value => value, 'Accept the terms to continue.'),
  })
  .refine(fields => fields.password === fields.confirmation, {
    path: ['confirmation'],
    message: 'The passwords do not match.',
  });
export const resetSchema = z
  .object({ password, confirmation: z.string() })
  .refine(fields => fields.password === fields.confirmation, {
    path: ['confirmation'],
    message: 'The passwords do not match.',
  });
export const profileSchema = z.object({
  name,
  phone: z
    .string()
    .trim()
    .refine(
      value =>
        !value ||
        (/^\+?[\d()\-\s]{7,22}$/.test(value) &&
          value.replace(/\D/g, '').length >= 7),
      'Enter a valid phone number.',
    ),
  avatar: z
    .string()
    .refine(
      value =>
        value === '' ||
        /^[0-2]$/.test(value) ||
        (apiConfig.mode === 'mock' && /^(file|content):\/\/.+/.test(value)),
      'Choose a demo avatar.',
    ),
});
