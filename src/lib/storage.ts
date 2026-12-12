const TOKEN_KEY = 'voyara.token'
const REFRESH_TOKEN_KEY = 'voyara.refresh-token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY),
  /** True when the session was stored with "Remember me" (localStorage) */
  isRemembered: () => localStorage.getItem(TOKEN_KEY) !== null,
  /** remember = false keeps the session only until the tab is closed */
  set: (token: string, remember = true) => {
    tokenStorage.clear()
    ;(remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token)
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
  },
}

export const refreshTokenStorage = {
  get: () => localStorage.getItem(REFRESH_TOKEN_KEY) ?? sessionStorage.getItem(REFRESH_TOKEN_KEY),
  set: (token: string, remember = true) => {
    refreshTokenStorage.clear()
    ;(remember ? localStorage : sessionStorage).setItem(REFRESH_TOKEN_KEY, token)
  },
  clear: () => {
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    sessionStorage.removeItem(REFRESH_TOKEN_KEY)
  },
}
