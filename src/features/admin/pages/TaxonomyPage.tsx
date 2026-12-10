import { useEffect, useMemo, useState } from 'react'
import {
  cloneTaxonomy,
  formatCoordinates,
  nextTaxonomyId,
  parseCoordinates,
  seedCategories,
  seedCities,
  seedCountries,
  type Category,
  type City,
  type Country,
} from '../mock/taxonomyData'
import { Icon, Modal, Toast } from '../components/AdminPrimitives'

export type EntityKind = 'countries' | 'cities' | 'categories'
export type EditorState =
  | { kind: 'countries'; mode: 'edit' | 'create'; snapshot: Country }
  | { kind: 'cities'; mode: 'edit' | 'create'; snapshot: City }
  | { kind: 'categories'; mode: 'edit' | 'create'; snapshot: Category }
export type PendingDelete = { kind: EntityKind; id: string; name: string; attached: number }
export type TaxonomyCopy = (typeof copy)[EntityKind]

const PAGE_SIZE = 7

export function blankCountry(ids: string[] = []): Country {
  return { id: nextTaxonomyId('CTY', ids), nameEn: '', nameAr: '', isoCode: '', region: '', cityCount: 0, isActive: true }
}

export function blankCity(countries: Country[], ids: string[] = []): City {
  const country = countries[0]
  return { id: nextTaxonomyId(country?.id ?? 'EGY', ids), nameEn: '', nameAr: '', countryCode: country?.id ?? 'EGY', countryName: country?.nameEn ?? 'Egypt', region: '', governorate: '', latitude: 0, longitude: 0, destinationCount: 0, isActive: true }
}

export function blankCategory(ids: string[] = []): Category {
  return { id: nextTaxonomyId('CAT', ids), nameEn: '', nameAr: '', group: '', destinationCount: 0, isActive: true }
}

export const copy = {
  countries: { tab: 'Countries', plural: 'countries', search: 'Filter countries by name or region...', columns: ['Country Entity', 'ISO', 'Region', 'Cities', 'Status', 'Actions'], footer: 'registered countries', edit: 'Edit Country', add: 'Add Country', save: 'Save Country', cascade: 'Changing a country status hides its cities, destinations, and transit nodes from client routing.' },
  cities: { tab: 'Cities', plural: 'cities', search: 'Filter cities by name or region...', columns: ['City Entity', 'Country', 'Region', 'Destinations', 'Status', 'Actions'], footer: 'registered municipal zones', edit: 'Edit City', add: 'Add City', save: 'Save City', cascade: 'Altering city status directly modifies routing indices for all attached terminal checkpoints and transit nodes.' },
  categories: { tab: 'Categories', plural: 'categories', search: 'Filter categories by name or group...', columns: ['Category Entity', 'Scope', 'Group', 'Destinations', 'Status', 'Actions'], footer: 'registered categories', edit: 'Edit Category', add: 'Add Category', save: 'Save Category', cascade: 'Deactivating a category removes it from destination filters without deleting the places already tagged with it.' },
} as const

export function TaxonomyPage() {
  const [countries, setCountries] = useState(() => cloneTaxonomy(seedCountries))
  const [cities, setCities] = useState(() => cloneTaxonomy(seedCities))
  const [categories, setCategories] = useState(() => cloneTaxonomy(seedCategories))
  const [kind, setKind] = useState<EntityKind>('cities')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [editor, setEditor] = useState<EditorState>({ kind: 'cities', mode: 'edit', snapshot: cloneTaxonomy(seedCities[1]) })
  const [draft, setDraft] = useState<Country | City | Category>(cloneTaxonomy(seedCities[1]))
  const [coordinates, setCoordinates] = useState(formatCoordinates(seedCities[1].latitude, seedCities[1].longitude))
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => { document.title = 'Spatial Hierarchy — VOYARA' }, [])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (kind === 'countries') return countries.filter((item) => `${item.nameEn} ${item.nameAr} ${item.region} ${item.isoCode}`.toLowerCase().includes(needle))
    if (kind === 'cities') return cities.filter((item) => `${item.nameEn} ${item.nameAr} ${item.region} ${item.governorate} ${item.countryName}`.toLowerCase().includes(needle))
    return categories.filter((item) => `${item.nameEn} ${item.nameAr} ${item.group}`.toLowerCase().includes(needle))
  }, [categories, cities, countries, kind, query])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const activeCount = filtered.filter((item) => item.isActive).length

  function openEditor(next: EditorState) {
    setEditor(next)
    setDraft(cloneTaxonomy(next.snapshot))
    setCoordinates(next.kind === 'cities' ? formatCoordinates(next.snapshot.latitude, next.snapshot.longitude) : '')
    setError('')
  }

  function switchKind(next: EntityKind) {
    setKind(next)
    setQuery('')
    setPage(1)
    if (next === 'countries') openEditor({ kind: 'countries', mode: 'edit', snapshot: cloneTaxonomy(countries[0] ?? blankCountry()) })
    if (next === 'cities') openEditor({ kind: 'cities', mode: 'edit', snapshot: cloneTaxonomy(cities.find((city) => city.id === 'EGY-LXR') ?? cities[0] ?? blankCity(countries)) })
    if (next === 'categories') openEditor({ kind: 'categories', mode: 'edit', snapshot: cloneTaxonomy(categories[0] ?? blankCategory()) })
  }

  function refresh() {
    setRefreshing(true)
    window.setTimeout(() => {
      setCountries(cloneTaxonomy(seedCountries))
      setCities(cloneTaxonomy(seedCities))
      setCategories(cloneTaxonomy(seedCategories))
      setQuery('')
      setPage(1)
      setKind('cities')
      openEditor({ kind: 'cities', mode: 'edit', snapshot: cloneTaxonomy(seedCities[1]) })
      setRefreshing(false)
      setToast('Taxonomy reloaded from the latest snapshot')
    }, 450)
  }

  function saveCountry() {
    const item = draft as Country
    if (!item.nameEn.trim() || !item.nameAr.trim() || !item.isoCode.trim() || !item.region.trim()) {
      setError('English name, Arabic name, ISO code, and region are required.')
      return
    }
    const next = { ...item, nameEn: item.nameEn.trim(), nameAr: item.nameAr.trim(), isoCode: item.isoCode.trim().toUpperCase(), region: item.region.trim() }
    setCountries((all) => (editor.mode === 'create' ? [...all, next] : all.map((row) => (row.id === next.id ? next : row))))
    openEditor({ kind: 'countries', mode: 'edit', snapshot: next })
    setToast(`${next.nameEn} saved`)
  }

  function saveCity() {
    const item = draft as City
    const point = parseCoordinates(coordinates)
    if (!item.nameEn.trim() || !item.nameAr.trim() || !item.governorate.trim()) {
      setError('English name, Arabic name, and region are required.')
      return
    }
    if (!point) {
      setError('Coordinates must be decimal degrees: latitude between -90 and 90, longitude between -180 and 180.')
      return
    }
    const country = countries.find((row) => row.id === item.countryCode)
    const next: City = { ...item, nameEn: item.nameEn.trim(), nameAr: item.nameAr.trim(), governorate: item.governorate.trim(), region: item.region.trim() || item.governorate.trim(), countryName: country?.nameEn ?? item.countryName, latitude: point.latitude, longitude: point.longitude }
    const updatedCities = editor.mode === 'create'
      ? [...cities, next]
      : cities.map((row) => (row.id === next.id ? next : row))
    setCities(updatedCities)
    setCountries((all) => all.map((row) => ({
      ...row,
      cityCount: updatedCities.filter((city) => city.countryCode === row.id).length,
    })))
    openEditor({ kind: 'cities', mode: 'edit', snapshot: next })
    setToast(`${next.nameEn} saved`)
  }

  function saveCategory() {
    const item = draft as Category
    if (!item.nameEn.trim() || !item.nameAr.trim() || !item.group.trim()) {
      setError('English name, Arabic name, and group are required.')
      return
    }
    const next = { ...item, nameEn: item.nameEn.trim(), nameAr: item.nameAr.trim(), group: item.group.trim() }
    setCategories((all) => (editor.mode === 'create' ? [...all, next] : all.map((row) => (row.id === next.id ? next : row))))
    openEditor({ kind: 'categories', mode: 'edit', snapshot: next })
    setToast(`${next.nameEn} saved`)
  }

  function confirmDelete() {
    if (!pendingDelete) return
    const removed = pendingDelete
    if (pendingDelete.kind === 'countries') {
      setCountries((all) => all.filter((row) => row.id !== pendingDelete.id))
      setCities((all) => all.filter((row) => row.countryCode !== pendingDelete.id))
    }
    if (pendingDelete.kind === 'cities') {
      const remaining = cities.filter((row) => row.id !== pendingDelete.id)
      setCities(remaining)
      setCountries((all) => all.map((row) => ({ ...row, cityCount: remaining.filter((city) => city.countryCode === row.id).length })))
    }
    if (pendingDelete.kind === 'categories') setCategories((all) => all.filter((row) => row.id !== pendingDelete.id))
    setToast(`${pendingDelete.name} removed`)
    setPendingDelete(null)
    if (editor.snapshot.id === removed.id) switchKind(removed.kind)
  }

  function addEntity() {
    if (kind === 'countries') {
      openEditor({ kind: 'countries', mode: 'create', snapshot: blankCountry(countries.map((item) => item.id)) })
      return
    }
    if (kind === 'cities') {
      openEditor({ kind: 'cities', mode: 'create', snapshot: blankCity(countries, cities.map((item) => item.id)) })
      return
    }
    openEditor({ kind: 'categories', mode: 'create', snapshot: blankCategory(categories.map((item) => item.id)) })
  }

  function editEntity(item: Country | City | Category) {
    if (kind === 'countries') openEditor({ kind: 'countries', mode: 'edit', snapshot: item as Country })
    if (kind === 'cities') openEditor({ kind: 'cities', mode: 'edit', snapshot: item as City })
    if (kind === 'categories') openEditor({ kind: 'categories', mode: 'edit', snapshot: item as Category })
  }

  function requestDelete(item: Country | City | Category) {
    const attached = kind === 'countries'
      ? cities.filter((city) => city.countryCode === item.id).length
      : kind === 'cities'
        ? (item as City).destinationCount
        : (item as Category).destinationCount
    setPendingDelete({ kind, id: item.id, name: kind === 'countries' ? (item as Country).nameEn : kind === 'cities' ? (item as City).nameEn : (item as Category).nameEn, attached })
  }

  function toggleStatus(item: Country | City | Category) {
    if (kind === 'countries') {
      const next = { ...(item as Country), isActive: !(item as Country).isActive }
      setCountries((all) => all.map((row) => (row.id === next.id ? next : row)))
      if (editor.snapshot.id === next.id) openEditor({ kind: 'countries', mode: 'edit', snapshot: next })
    }
    if (kind === 'cities') {
      const next = { ...(item as City), isActive: !(item as City).isActive }
      setCities((all) => all.map((row) => (row.id === next.id ? next : row)))
      if (editor.snapshot.id === next.id) openEditor({ kind: 'cities', mode: 'edit', snapshot: next })
    }
    if (kind === 'categories') {
      const next = { ...(item as Category), isActive: !(item as Category).isActive }
      setCategories((all) => all.map((row) => (row.id === next.id ? next : row)))
      if (editor.snapshot.id === next.id) openEditor({ kind: 'categories', mode: 'edit', snapshot: next })
    }
  }

  function saveDraft() {
    if (kind === 'countries') saveCountry()
    if (kind === 'cities') saveCity()
    if (kind === 'categories') saveCategory()
  }

  const currentCopy = copy[kind]

  return (
    <div className="w-full">
      <div className="mb-space-lg flex flex-col justify-between gap-space-md lg:flex-row lg:items-center">
        <div>
          <div className="mb-1 flex items-center gap-space-xs text-label-sm uppercase tracking-wider text-on-surface-variant">
            <span>Master Data</span>
            <span aria-hidden="true">•</span>
            <span className="font-bold text-primary">Taxonomy</span>
          </div>
          <h1 className="text-headline-lg text-on-surface">Spatial Hierarchy</h1>
        </div>

        <div className="flex items-center rounded-xl bg-surface-container-high p-1">
          {(['countries', 'cities', 'categories'] as EntityKind[]).map((nextKind) => {
            const count = nextKind === 'countries' ? countries.length : nextKind === 'cities' ? cities.length : categories.length
            const selected = kind === nextKind
            return (
              <button
                key={nextKind}
                type="button"
                onClick={() => switchKind(nextKind)}
                className={`flex items-center gap-space-xs rounded-lg px-space-md py-space-sm font-label-md transition-colors ${
                  selected ? 'bg-surface-container-lowest text-secondary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span>{copy[nextKind].tab}</span>
                <span className={`rounded-full px-2 py-0.5 text-code-sm ${selected ? 'bg-secondary-fixed font-bold text-on-secondary-fixed' : 'bg-surface-container-lowest text-on-surface-variant'}`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-space-lg xl:grid-cols-12">
        <div className="flex flex-col gap-space-md xl:col-span-8">
          <div className="flex items-center justify-between rounded-xl bg-surface-container-lowest p-space-md shadow-sm">
            <label className="flex max-w-sm flex-1 items-center gap-space-sm">
              <Icon>search</Icon>
              <input
                className="w-full bg-transparent text-body-md text-on-surface placeholder:text-outline focus:outline-none"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPage(1)
                }}
                placeholder={currentCopy.search}
              />
            </label>
            <div className="flex items-center gap-space-sm text-code-sm text-on-surface-variant">
              <span className="hidden sm:inline">Active Nodes:</span>
              <span className="font-bold text-on-surface">{activeCount}/{filtered.length}</span>
              <button
                type="button"
                title="Refresh"
                className="ml-2 rounded p-1 transition-colors hover:bg-surface-container-high"
                onClick={refresh}
                disabled={refreshing}
              >
                <Icon>{refreshing ? 'progress_activity' : 'refresh'}</Icon>
              </button>
              <button
                type="button"
                title={currentCopy.add}
                className="rounded p-1 text-primary transition-colors hover:bg-surface-container-high"
                onClick={addEntity}
              >
                <Icon>add</Icon>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-surface-container-low text-label-sm uppercase tracking-wider text-on-surface-variant">
                    {currentCopy.columns.map((column) => (
                      <th
                        key={column}
                        className={`px-space-md py-space-sm font-bold ${
                          column === 'Destinations' || column === 'Cities' ? 'text-right' : column === 'Actions' ? 'text-center' : ''
                        }`}
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-body-md text-on-surface">
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-space-md py-9 text-center text-body-md text-on-surface-variant">
                        No matching records found.
                      </td>
                    </tr>
                  )}
                  {rows.map((item) => {
                    const country = item as Country
                    const city = item as City
                    const category = item as Category
                    return (
                      <tr key={item.id} className="border-t border-surface-variant/40 transition-colors hover:bg-surface-container-low/60">
                        {kind === 'countries' && (
                          <>
                            <td className="px-space-md py-space-sm">
                              <div className="flex flex-col">
                                <span className="font-bold text-on-surface">{country.nameEn}</span>
                                <span className="text-code-sm text-outline">{country.nameAr} • {country.id}</span>
                              </div>
                            </td>
                            <td className="px-space-md py-space-sm text-on-surface-variant">{country.isoCode}</td>
                            <td className="px-space-md py-space-sm">
                              <span className="rounded bg-surface-container-high px-2 py-0.5 text-code-sm text-on-surface-variant">{country.region}</span>
                            </td>
                            <td className="px-space-md py-space-sm text-right text-code-sm font-bold text-secondary">{country.cityCount}</td>
                          </>
                        )}
                        {kind === 'cities' && (
                          <>
                            <td className="px-space-md py-space-sm">
                              <div className="flex flex-col">
                                <span className="font-bold text-on-surface">{city.nameEn}</span>
                                <span className="text-code-sm text-outline">{city.nameAr} • {formatCoordinates(city.latitude, city.longitude)}</span>
                              </div>
                            </td>
                            <td className="px-space-md py-space-sm text-on-surface-variant">{city.countryName}</td>
                            <td className="px-space-md py-space-sm">
                              <span className="rounded bg-surface-container-high px-2 py-0.5 text-code-sm text-on-surface-variant">{city.region}</span>
                            </td>
                            <td className="px-space-md py-space-sm text-right text-code-sm font-bold text-secondary">{city.destinationCount}</td>
                          </>
                        )}
                        {kind === 'categories' && (
                          <>
                            <td className="px-space-md py-space-sm">
                              <div className="flex flex-col">
                                <span className="font-bold text-on-surface">{category.nameEn}</span>
                                <span className="text-code-sm text-outline">{category.nameAr} • {category.id}</span>
                              </div>
                            </td>
                            <td className="px-space-md py-space-sm text-on-surface-variant">Global</td>
                            <td className="px-space-md py-space-sm">
                              <span className="rounded bg-surface-container-high px-2 py-0.5 text-code-sm text-on-surface-variant">{category.group}</span>
                            </td>
                            <td className="px-space-md py-space-sm text-right text-code-sm font-bold text-secondary">{category.destinationCount}</td>
                          </>
                        )}
                        <td className="px-space-md py-space-sm">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-label-sm ${
                            item.isActive
                              ? 'bg-secondary-fixed/40 text-on-secondary-fixed-variant'
                              : 'bg-surface-container-highest text-on-surface-variant'
                          }`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${item.isActive ? 'bg-secondary' : 'bg-outline'}`} />
                            {item.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-space-md py-space-sm text-center">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              title="Toggle status"
                              className="rounded p-1 text-outline transition-colors hover:bg-surface-container-high hover:text-secondary"
                              onClick={() => toggleStatus(item)}
                            >
                              <Icon>{item.isActive ? 'toggle_on' : 'toggle_off'}</Icon>
                            </button>
                            <button
                              type="button"
                              title={`Edit ${item.id}`}
                              className="rounded p-1 text-outline transition-colors hover:bg-surface-container-high hover:text-secondary"
                              onClick={() => editEntity(item)}
                            >
                              <Icon>edit</Icon>
                            </button>
                            <button
                              type="button"
                              title={`Delete ${item.id}`}
                              className="rounded p-1 text-outline transition-colors hover:bg-surface-container-high hover:text-error"
                              onClick={() => requestDelete(item)}
                            >
                              <Icon>delete</Icon>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between bg-surface-container-low/40 p-space-md text-label-sm text-on-surface-variant">
              <span>Displaying {rows.length} of {filtered.length} {currentCopy.footer}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage === 1}
                  className="rounded bg-surface-container-lowest px-2 py-1 text-on-surface shadow-sm disabled:opacity-40"
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                >
                  Prev
                </button>
                <span className="px-2 text-code-sm">Page {safePage} / {pageCount}</span>
                <button
                  type="button"
                  disabled={safePage === pageCount}
                  className="rounded bg-surface-container-lowest px-2 py-1 text-on-surface shadow-sm hover:bg-surface-container disabled:opacity-40"
                  onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-space-md xl:col-span-4 xl:sticky xl:top-20">
          <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm">
            <div className="mb-space-md flex items-center justify-between border-b border-surface-variant/60 pb-space-sm">
              <div className="flex items-center gap-space-xs">
                <Icon>{kind === 'categories' ? 'category' : kind === 'countries' ? 'public' : 'edit_location_alt'}</Icon>
                <h2 className="text-headline-sm text-on-surface">
                  {editor.mode === 'create' ? `New ${kind.slice(0, -1)}` : currentCopy.edit}
                </h2>
              </div>
              <span className="text-code-sm uppercase text-outline">ID: {editor.snapshot.id}</span>
            </div>

            {error && (
              <p role="alert" className="mb-space-md rounded-lg bg-error-container px-3 py-2 text-label-md text-on-error-container">
                {error}
              </p>
            )}

            <form
              className="flex flex-col gap-space-md"
              onSubmit={(event) => {
                event.preventDefault()
                saveDraft()
              }}
            >
              {kind === 'countries' && (
                <>
                  <label className="flex flex-col gap-1 text-label-md text-on-surface">
                    Country Name (EN)
                    <input
                      type="text"
                      className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                      value={(draft as Country).nameEn}
                      onChange={(event) => setDraft({ ...(draft as Country), nameEn: event.target.value })}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-label-md text-on-surface">
                    Country Name (AR)
                    <input
                      dir="rtl"
                      type="text"
                      className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                      value={(draft as Country).nameAr}
                      onChange={(event) => setDraft({ ...(draft as Country), nameAr: event.target.value })}
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-space-sm">
                    <label className="flex flex-col gap-1 text-label-md text-on-surface">
                      ISO Code
                      <input
                        type="text"
                        className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                        value={(draft as Country).isoCode}
                        onChange={(event) => setDraft({ ...(draft as Country), isoCode: event.target.value.toUpperCase() })}
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-label-md text-on-surface">
                      Region
                      <input
                        type="text"
                        className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                        value={(draft as Country).region}
                        onChange={(event) => setDraft({ ...(draft as Country), region: event.target.value })}
                      />
                    </label>
                  </div>
                </>
              )}

              {kind === 'cities' && (
                <>
                  <label className="flex flex-col gap-1 text-label-md text-on-surface">
                    City Name (EN)
                    <input
                      type="text"
                      className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                      value={(draft as City).nameEn}
                      onChange={(event) => setDraft({ ...(draft as City), nameEn: event.target.value })}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-label-md text-on-surface">
                    City Name (AR)
                    <input
                      dir="rtl"
                      type="text"
                      className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                      value={(draft as City).nameAr}
                      onChange={(event) => setDraft({ ...(draft as City), nameAr: event.target.value })}
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-space-sm">
                    <label className="flex flex-col gap-1 text-label-md text-on-surface">
                      Country
                      <select
                        className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:outline-none"
                        value={(draft as City).countryCode}
                        onChange={(event) => {
                          const selected = countries.find((country) => country.id === event.target.value)
                          setDraft({ ...(draft as City), countryCode: event.target.value, countryName: selected?.nameEn ?? (draft as City).countryName })
                        }}
                      >
                        {countries.map((country) => <option key={country.id} value={country.id}>{country.nameEn} ({country.nameAr})</option>)}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1 text-label-md text-on-surface">
                      Region / Zone
                      <input
                        type="text"
                        className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                        value={(draft as City).region}
                        onChange={(event) => setDraft({ ...(draft as City), region: event.target.value })}
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-1 text-label-md text-on-surface">
                    Governorate
                    <input
                      type="text"
                      className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                      value={(draft as City).governorate}
                      onChange={(event) => setDraft({ ...(draft as City), governorate: event.target.value })}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-label-md text-on-surface">
                    Geographic Coordinates
                    <span className="relative">
                      <input
                        type="text"
                        className="h-11 w-full rounded-lg bg-surface-container-low px-3 pr-10 text-code-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                        value={coordinates}
                        onChange={(event) => setCoordinates(event.target.value)}
                        placeholder="25.6872, 32.6396"
                      />
                      <span className="pointer-events-none absolute right-3 top-3 text-outline">
                        <Icon>my_location</Icon>
                      </span>
                    </span>
                  </label>
                </>
              )}

              {kind === 'categories' && (
                <>
                  <label className="flex flex-col gap-1 text-label-md text-on-surface">
                    Category Name (EN)
                    <input
                      type="text"
                      className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                      value={(draft as Category).nameEn}
                      onChange={(event) => setDraft({ ...(draft as Category), nameEn: event.target.value })}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-label-md text-on-surface">
                    Category Name (AR)
                    <input
                      dir="rtl"
                      type="text"
                      className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                      value={(draft as Category).nameAr}
                      onChange={(event) => setDraft({ ...(draft as Category), nameAr: event.target.value })}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-label-md text-on-surface">
                    Group
                    <input
                      type="text"
                      className="h-11 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none"
                      value={(draft as Category).group}
                      onChange={(event) => setDraft({ ...(draft as Category), group: event.target.value })}
                    />
                  </label>
                </>
              )}

              <div className="pt-space-xs">
                <div className="flex items-center justify-between rounded-lg bg-surface-container-low p-space-sm">
                  <div className="flex flex-col">
                    <span className="text-label-md text-on-surface">Entity Status</span>
                    <span className="text-code-sm text-outline">Visibility on client portals</span>
                  </div>
                  <label className="relative inline-flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={draft.isActive}
                      onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })}
                    />
                    <span className="h-6 w-11 rounded-full bg-surface-container-highest after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-secondary peer-checked:after:translate-x-full" />
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-space-sm pt-space-xs">
                <button
                  type="button"
                  className="flex h-11 flex-1 items-center justify-center gap-space-xs rounded-lg bg-primary text-body-md-medium text-on-primary shadow-sm transition-colors hover:bg-primary-container"
                  onClick={saveDraft}
                >
                  <Icon>check</Icon>
                  {currentCopy.save}
                </button>
                <button
                  type="button"
                  className="h-11 rounded-lg bg-surface-container-high px-4 text-body-md-medium text-on-surface-variant transition-colors hover:bg-surface-container"
                  onClick={() => editor.mode === 'create' ? switchKind(kind) : openEditor(editor)}
                >
                  Reset
                </button>
              </div>
            </form>
          </div>

          <div className="flex items-start gap-space-sm rounded-xl bg-surface-container p-space-md">
            <Icon>info</Icon>
            <div className="flex flex-col text-body-md text-on-surface-variant">
              <span className="font-bold text-on-surface">Cascading Rules</span>
              <p className="mt-0.5 text-label-sm text-on-surface-variant">{currentCopy.cascade}</p>
            </div>
          </div>
        </aside>
      </div>

      {pendingDelete && (
        <Modal title={`Delete ${pendingDelete.name}?`} onClose={() => setPendingDelete(null)}>
          <div className="admin-form">
            <p>
              This will remove the selected {pendingDelete.kind.slice(0, -1)}.
              {pendingDelete.attached > 0 && ` ${pendingDelete.attached} attached record(s) may also be affected.`}
            </p>
            <div className="admin-modal__actions">
              <button type="button" className="admin-btn admin-btn--secondary" onClick={() => setPendingDelete(null)}>Cancel</button>
              <button type="button" className="admin-btn admin-btn--danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </Modal>
      )}

      <Toast message={toast} />
    </div>
  )
}

