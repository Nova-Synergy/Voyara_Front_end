/** Client-side role marker returned by the mock login for the sample admin account. */
export const MOCK_ADMIN_TOKEN = 'mock-admin-token'

const ROLE_CLAIMS = ['role', 'roles', 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role']

/** The user id (`sub` claim) of a JWT, or null for the mock token or anything unreadable. Display and UI hints only. */
export function getTokenUserId(token: string | null): string | null {
  if (!token || token === MOCK_ADMIN_TOKEN) return null
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/'))) as Record<string, unknown>
    return typeof payload.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}

/** True when the token belongs to an admin: the mock admin token, or a JWT whose role claim contains "Admin". */
export function isAdminToken(token: string | null): boolean {
  if (!token) return false
  if (token === MOCK_ADMIN_TOKEN) return true
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/'))) as Record<string, unknown>
    return ROLE_CLAIMS.some((claim) => [payload[claim]].flat().some((role) => String(role).toLowerCase() === 'admin'))
  } catch {
    return false
  }
}
