import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { getErrorMessage, UserFacingError } from '@/api/errors'
import { Button, Input, PageHeader, SelectField, TextareaField } from '@/components/admin/AdminUi'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import {
  categoriesAdminApi, categoryLabel, citiesAdminApi, cityLabel, destinationsAdminApi,
  type AdminDestination, type Category, type City, type Translation,
} from '../api/catalog'

/** Create (/admin/destinations/new) or edit (/admin/destinations/:id) a destination against the admin API. */
export function LiveDestinationFormPage() {
  const { id } = useParams()
  const isNew = !id || id === 'new'
  // staleTime 0 + gcTime 0: the form copies these into local state once, so it must never start from old data
  const fresh = { staleTime: 0, gcTime: 0, refetchOnWindowFocus: false } as const
  const destination = useQuery({ queryKey: ['admin', 'destination', id], queryFn: () => destinationsAdminApi.get(id as string), enabled: !isNew, ...fresh })
  const translations = useQuery({ queryKey: ['admin', 'destination', id, 'translations'], queryFn: () => destinationsAdminApi.translations(id as string), enabled: !isNew, ...fresh })
  const cities = useQuery({ queryKey: ['admin', 'cities'], queryFn: citiesAdminApi.list })
  const categories = useQuery({ queryKey: ['admin', 'categories'], queryFn: categoriesAdminApi.list })

  const queries = isNew ? [cities, categories] : [cities, categories, destination, translations]
  const failed = queries.find((query) => query.isError)
  if (failed) return <ErrorState message={getErrorMessage(failed.error, '') || undefined} onRetry={() => queries.forEach((query) => void query.refetch())} />
  if (queries.some((query) => query.isPending)) return <LoadingState />

  return (
    <DestinationForm
      key={id ?? 'new'}
      destination={isNew ? null : (destination.data ?? null)}
      translations={isNew ? [] : (translations.data ?? [])}
      cities={cities.data ?? []}
      categories={categories.data ?? []}
    />
  )
}

function DestinationForm({ destination, translations, cities, categories }: {
  destination: AdminDestination | null
  translations: Translation[]
  cities: City[]
  categories: Category[]
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const en = translations.find((item) => item.languageCode === 'en')
  const ar = translations.find((item) => item.languageCode === 'ar')

  const usableCities = cities.filter((city) => city.isActive || city.id === destination?.cityId)
  const usableCategories = categories.filter((category) => category.isActive || category.id === destination?.categoryId)
  const startCity = usableCities.find((city) => city.id === destination?.cityId) ?? usableCities[0]

  const [form, setForm] = useState({
    nameEn: en?.name ?? destination?.name ?? '',
    descriptionEn: en?.description ?? destination?.description ?? '',
    cultureNotesEn: en?.cultureNotes ?? '',
    nameAr: ar?.name ?? '',
    descriptionAr: ar?.description ?? '',
    categoryId: destination?.categoryId ?? usableCategories[0]?.id ?? '',
    cityId: destination?.cityId ?? startCity?.id ?? '',
    visitMinutes: String(destination?.estimatedVisitMinutes ?? 120),
    latitude: String(destination?.latitude ?? startCity?.latitude ?? ''),
    longitude: String(destination?.longitude ?? startCity?.longitude ?? ''),
  })
  const set = (patch: Partial<typeof form>) => setForm((current) => ({ ...current, ...patch }))
  const isDraft = destination === null || destination.status === 'Draft'

  const save = useMutation({
    mutationFn: async (publish: boolean) => {
      const details = {
        cityId: form.cityId,
        categoryId: form.categoryId,
        estimatedVisitMinutes: Number(form.visitMinutes),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      }
      if (!form.nameEn.trim()) throw new UserFacingError('The English name is required.')
      if (!details.cityId || !details.categoryId) throw new UserFacingError('Choose a city and a category. Add or activate them in Taxonomy first if the list is empty.')
      if (!Number.isInteger(details.estimatedVisitMinutes) || details.estimatedVisitMinutes < 1 || details.estimatedVisitMinutes > 1440) throw new UserFacingError('Visit time must be between 1 and 1440 minutes.')
      if (form.latitude.trim() === '' || form.longitude.trim() === '' || !(Math.abs(details.latitude) <= 90) || !(Math.abs(details.longitude) <= 180)) throw new UserFacingError('Enter valid coordinates.')

      const english: Translation = { languageCode: 'en', name: form.nameEn.trim(), description: form.descriptionEn.trim() || null, cultureNotes: form.cultureNotesEn.trim() || null }
      let id = destination?.id
      if (!id) {
        id = await destinationsAdminApi.create({ ...details, name: english.name, description: english.description, cultureNotes: english.cultureNotes })
        // The create endpoint ignores culture notes, so they are saved as part of the English translation
        if (english.cultureNotes) await destinationsAdminApi.setTranslation(id, english)
      } else {
        await destinationsAdminApi.update(id, details)
        await destinationsAdminApi.setTranslation(id, english)
      }
      if (form.nameAr.trim()) {
        await destinationsAdminApi.setTranslation(id, { languageCode: 'ar', name: form.nameAr.trim(), description: form.descriptionAr.trim() || null, cultureNotes: ar?.cultureNotes ?? null })
      }
      if (publish) await destinationsAdminApi.publish(id)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] })
      void navigate('/admin/destinations')
    },
    // A failure after the draft was created leaves it in the list, so refresh it
    onError: () => void queryClient.invalidateQueries({ queryKey: ['admin', 'destinations'] }),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate(false)
  }

  return (
    <div className="admin-page">
      <PageHeader
        title={destination ? destination.name : 'New destination'}
        subtitle={destination ? `Status: ${destination.status}` : 'Saved as a draft until you publish it.'}
        actions={<Link className="admin-btn admin-btn--secondary" to="/admin/destinations">Back to destinations</Link>}
      />
      <form onSubmit={submit} noValidate className="max-w-3xl space-y-4 rounded-xl border border-border bg-surface-container-lowest p-5 shadow-sm">
        <Input label="Name (English)" value={form.nameEn} maxLength={200} onChange={(e) => set({ nameEn: e.target.value })} />
        <TextareaField label="Description (English)" value={form.descriptionEn} maxLength={4000} onChange={(e) => set({ descriptionEn: e.target.value })} />
        <TextareaField label="Culture notes (English)" value={form.cultureNotesEn} maxLength={4000} onChange={(e) => set({ cultureNotesEn: e.target.value })} />
        <Input label="Name (Arabic, optional)" dir="rtl" value={form.nameAr} maxLength={200} onChange={(e) => set({ nameAr: e.target.value })} />
        <TextareaField label="Description (Arabic, optional)" dir="rtl" value={form.descriptionAr} maxLength={4000} onChange={(e) => set({ descriptionAr: e.target.value })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField label="Category" value={form.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
            {usableCategories.map((category) => <option key={category.id} value={category.id}>{categoryLabel(category)}</option>)}
          </SelectField>
          <SelectField
            label="City"
            value={form.cityId}
            onChange={(e) => {
              const city = usableCities.find((item) => item.id === e.target.value)
              set({ cityId: e.target.value, ...(destination || !city ? {} : { latitude: String(city.latitude), longitude: String(city.longitude) }) })
            }}
          >
            {usableCities.map((city) => <option key={city.id} value={city.id}>{cityLabel(city)}</option>)}
          </SelectField>
          <Input label="Latitude" type="number" step="any" value={form.latitude} onChange={(e) => set({ latitude: e.target.value })} />
          <Input label="Longitude" type="number" step="any" value={form.longitude} onChange={(e) => set({ longitude: e.target.value })} />
          <Input label="Estimated visit (minutes)" type="number" min={1} max={1440} value={form.visitMinutes} onChange={(e) => set({ visitMinutes: e.target.value })} />
        </div>
        {save.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(save.error, t('common.error'))}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="secondary" disabled={save.isPending}>{isDraft ? 'Save draft' : 'Save changes'}</Button>
          {isDraft && <Button disabled={save.isPending} onClick={() => save.mutate(true)}>Save and publish</Button>}
        </div>
      </form>
    </div>
  )
}
