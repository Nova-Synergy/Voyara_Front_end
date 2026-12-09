/** Pages use sample data until the backend is connected. Set VITE_USE_MOCKS=false in .env to call the real API. */
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'

export const mockResponse = <T>(data: T, ms = 400): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), ms))
