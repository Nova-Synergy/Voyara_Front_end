import { z } from 'zod'

/** Error messages are translation keys */
export const emailField = z.email('acc.errors.email')

export const newPasswordField = z
  .string()
  .min(8, 'acc.errors.passwordRules')
  .regex(/[a-z]/, 'acc.errors.passwordRules')
  .regex(/[A-Z]/, 'acc.errors.passwordRules')
  .regex(/\d/, 'acc.errors.passwordRules')
  // The backend (ASP.NET Identity defaults) also requires a non-alphanumeric character
  .regex(/[^a-zA-Z0-9]/, 'acc.errors.passwordRules')
