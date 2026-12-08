import { z } from 'zod'

/** Error messages are translation keys */
export const emailField = z.email('acc.errors.email')

export const newPasswordField = z
  .string()
  .min(8, 'acc.errors.passwordRules')
  .regex(/[a-z]/, 'acc.errors.passwordRules')
  .regex(/[A-Z]/, 'acc.errors.passwordRules')
  .regex(/\d/, 'acc.errors.passwordRules')
