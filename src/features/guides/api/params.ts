/** Query-string values for the API: leaves out the "show everything" defaults and empty values. */
export function toParams(filters: object): Record<string, string | number> {
  const params: Record<string, string | number> = {}
  for (const [key, value] of Object.entries(filters)) {
    if (value === '' || value === 'all' || value === 'any' || value === undefined) continue
    params[key] = value as string | number
  }
  return params
}

export const GUIDES_PAGE_SIZE = 6
