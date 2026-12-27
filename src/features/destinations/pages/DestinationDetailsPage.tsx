import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '@/api/errors'
import { LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { useAuth } from '@/features/auth/context'
import fallbackImage from '@/features/favorites/assets/philae.jpg'
import type { Coords } from '@/features/location/geo'
import { useAddFavorite, useFavorites, useRemoveFavorite } from '@/features/favorites/hooks/useFavorites'
import { useAddStop, useJourney } from '@/features/journey/hooks/useJourney'
import { paths } from '@/routes/paths'
import { type Destination } from './DestinationsPage'
import { getDestination } from '../api/destinations'
import { DestinationMap } from '../components/DestinationMap'

const aliases: Record<string, string> = { 'valley-kings': 'valley-of-the-kings' }

const reviews = [
  {
    name: 'Elena Rostova',
    role: 'Verified Visitor',
    rating: 5,
    text: 'Arrived early and had time to appreciate the remarkable details before the busiest part of the day.',
    visited: 'Visited October 2024',
  },
  {
    name: 'Tariq Mansour',
    role: 'Local Guide',
    rating: 5,
    text: 'A memorable place to explore slowly. Give yourself enough time to take in the history and architecture.',
    visited: 'Visited November 2024',
  },
]

function priceLabel(price: number) {
  return price === 0 ? 'Free Entry' : `${price.toLocaleString()} EGP`
}

function DestinationNotFound() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-border/50 bg-surface-container-lowest p-10 text-center shadow-sm">
      <Icon name="location_off" className="text-[44px]! text-outline" />
      <h1 className="mt-3 text-headline-md">Destination not found</h1>
      <p className="mt-2 text-body-md text-on-surface-variant">This destination may have been removed or the link may be incorrect.</p>
      <Link to={paths.destinations} className="mt-5 inline-flex h-10 items-center rounded-lg bg-secondary px-4 text-label-md text-white hover:bg-brand-hover dark:bg-[#0e7476]">
        Browse destinations
      </Link>
    </div>
  )
}

export function DestinationDetailsPage() {
  const { id = '' } = useParams()
  const destinationId = aliases[id] ?? id
  const query = useQuery({
    queryKey: ['destination', destinationId],
    queryFn: () => getDestination(destinationId),
    enabled: Boolean(destinationId),
  })
  if (query.isPending) return <LoadingState />
  if (query.isError) return <DestinationNotFound />
  const dto = query.data
  const destination: Destination = {
    id: dto.id,
    name: dto.name || 'Destination',
    city: '',
    category: 'Ancient Temples',
    rating: dto.averageRating ?? 0,
    reviews: dto.reviewCount ?? 0,
    price: 0,
    open: dto.status !== 'Archived',
    image: dto.coverImageUrl || fallbackImage,
    description: dto.description || '',
  }
  const { latitude, longitude } = dto
  const position = typeof latitude === 'number' && typeof longitude === 'number' && (latitude !== 0 || longitude !== 0) ? { latitude, longitude } : null
  return <DestinationDetails key={destination.id} destination={destination} position={position} />
}

function DestinationDetails({ destination, position }: { destination: Destination; position: Coords | null }) {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [descriptionExpanded, setDescriptionExpanded] = useState(false)
  const [goodToKnowExpanded, setGoodToKnowExpanded] = useState(false)
  const favoriteQuery = useFavorites(isAuthenticated)
  const addFavorite = useAddFavorite()
  const removeFavorite = useRemoveFavorite()
  const journey = useJourney(undefined, isAuthenticated)
  const addStop = useAddStop(journey.data?.id ?? '')

  if (isAuthenticated && (favoriteQuery.isPending || journey.isPending)) return <LoadingState />

  const isFavorite = favoriteQuery.data?.some((place) => place.id === destination.id) ?? false
  const hasJourneyStop = journey.data?.days.some((day) => day.stops.some((stop) => stop.id === destination.id || stop.name === destination.name)) ?? false
  const isFavoritePending = addFavorite.isPending || removeFavorite.isPending
  const nearby: Destination[] = []
  const gallery = [destination.image, nearby[0]?.image ?? destination.image, nearby[1]?.image ?? destination.image]
  const isKarnak = destination.id === 'karnak'
  const reviewCount = destination.reviews
  const hours = isKarnak ? '06:00 – 17:30 Daily' : destination.open ? 'Check locally before visiting' : 'Currently marked closed'
  const bestTime = isKarnak ? 'Early Morning' : 'Morning or late afternoon'
  const overview = isKarnak
    ? 'The largest religious complex ever built, spanning over 2,000 years of pharaonic architectural history on the Nile’s East Bank. Famous for its towering Great Hypostyle Hall containing 134 massive sandstone columns.'
    : destination.description
  const overviewExtra = isKarnak
    ? 'Commissioned primarily under Seti I and Ramesses II, the complex integrates grand sanctuaries, sacred ritual lakes, and towering obelisks dedicated to the Theban Triad.'
    : `Located in ${destination.city}, this ${destination.category.toLocaleLowerCase()} is part of Egypt’s diverse cultural heritage. Opening times and visitor facilities can change, so confirm details before your visit.`
  const entryTicket = isKarnak ? '450 EGP Foreigner' : priceLabel(destination.price)
  const studentTicket = isKarnak ? '40 EGP Student' : 'Prices are indicative'

  function onFavorite() {
    if (!isAuthenticated) {
      void navigate(paths.signIn)
      return
    }
    if (favoriteQuery.isError) {
      void favoriteQuery.refetch()
      return
    }
    if (isFavorite) {
      removeFavorite.mutate(destination.id)
      return
    }
    addFavorite.mutate({
      id: destination.id,
      name: destination.name,
      location: `${destination.city} · ${destination.category}`,
      imageUrl: destination.image,
      rating: destination.rating,
      priceFrom: destination.price,
      isOpen: destination.open,
    })
  }

  function onAddToJourney() {
    if (!isAuthenticated) {
      void navigate(paths.signIn)
      return
    }
    if (journey.isError) {
      void journey.refetch()
      return
    }
    const firstDay = journey.data?.days[0]
    if (!journey.data || !firstDay) {
      void navigate(paths.journey)
      return
    }
    if (hasJourneyStop) {
      void navigate(paths.journey)
      return
    }
    addStop.mutate({
      dayId: firstDay.id,
      dayNumber: 1,
      input: { destinationId: destination.id, name: destination.name, startTime: '09:00', endTime: '11:00' },
    })
  }

  const favoriteError = addFavorite.error ?? removeFavorite.error
  const actionError = favoriteError
    ? getErrorMessage(favoriteError, 'Could not update your favorites. Please try again.')
    : favoriteQuery.isError
      ? getErrorMessage(favoriteQuery.error, 'Could not load your favorites. Please try again.')
      : journey.isError
        ? getErrorMessage(journey.error, 'Could not load your journey. Please try again.')
        : addStop.isError
          ? getErrorMessage(addStop.error, 'Could not add this destination to your journey. Please try again.')
          : null

  return (
    <div className="-mx-4 -mt-8 bg-surface text-on-surface">
      <PageBackground />
      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="flex flex-col gap-4">
          <Link to={paths.destinations} className="inline-flex w-fit items-center gap-1 text-label-md text-secondary transition-colors hover:text-primary">
            <Icon name="arrow_back" className="text-[18px]!" />
            Back to Destinations
          </Link>

          <div className="grid h-auto grid-cols-1 gap-3 overflow-hidden rounded-2xl shadow-sm md:h-[420px] md:grid-cols-12">
            <div className="group relative h-[280px] overflow-hidden bg-surface-container-high md:col-span-8 md:h-full">
              <img src={gallery[0]} alt={`${destination.name} in ${destination.city}`} onError={(event) => { event.currentTarget.src = fallbackImage }} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-surface-container-lowest/90 px-3 py-1 text-label-sm text-on-surface shadow-sm backdrop-blur-sm">
                <Icon name="photo_camera" className="text-[15px]! text-primary" />
                {destination.name}
              </span>
            </div>
            <div className="grid h-[180px] grid-cols-2 gap-3 md:col-span-4 md:h-full md:grid-cols-1">
              {gallery.slice(1).map((image, index) => (
                <div key={`${image}-${index}`} className="group relative overflow-hidden bg-surface-container-high">
                  <img src={image} alt={`${destination.city} nearby view ${index + 1}`} onError={(event) => { event.currentTarget.src = fallbackImage }} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute bottom-2 left-2 rounded-full bg-surface-container-lowest/90 px-2.5 py-0.5 text-label-sm text-on-surface backdrop-blur-sm">
                    {nearby[index]?.name ?? `${destination.city} view`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 pt-1 md:flex-row md:items-end">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-label-md text-secondary">{destination.category}</span>
                <span className="text-outline">·</span>
                <span className="flex items-center gap-1 text-label-md text-on-surface-variant">
                  <Icon name="location_on" className="text-[16px]! text-secondary" />
                  {destination.city}, Egypt
                </span>
              </div>
              <h1 className="text-headline-xl tracking-tight max-sm:text-headline-xl-mobile">{destination.name}</h1>
              <a href="#visitor-reviews" className="flex w-fit items-center gap-1 text-body-md text-on-surface-variant hover:text-primary">
                <Icon name="star" className="text-[20px]! text-tertiary [font-variation-settings:'FILL'_1]" />
                <strong className="text-headline-sm text-on-surface">{destination.rating.toFixed(1)}</strong>
                <span>({reviewCount.toLocaleString()} reviews)</span>
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link to={`${paths.report}?type=destination&id=${encodeURIComponent(destination.id)}`} aria-label="Report this destination or inaccurate information" className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-outline-variant/50 px-3 text-label-md text-on-surface-variant shadow-sm transition-colors hover:border-error hover:bg-error-container/40 hover:text-error">
                <Icon name="flag" className="text-[18px]!" />
                <span>Report</span>
              </Link>
              <button type="button" onClick={onFavorite} disabled={isFavoritePending} aria-pressed={isFavorite} className={`inline-flex h-11 items-center gap-2 rounded-lg px-4 text-label-md shadow-sm transition-colors disabled:cursor-wait disabled:opacity-60 ${isFavorite ? 'bg-surface-container text-primary' : 'bg-surface-container-low text-secondary hover:bg-surface-container'}`}>
                <Icon name={isFavorite ? 'favorite' : 'favorite_border'} className={`text-[20px]! ${isFavorite ? "[font-variation-settings:'FILL'_1]" : ''}`} />
                {isFavorite ? 'Saved' : 'Favorite'}
              </button>
              <button type="button" onClick={onAddToJourney} disabled={addStop.isPending || (isAuthenticated && journey.isPending)} className={`inline-flex h-11 items-center gap-2 rounded-lg px-5 text-label-md text-white shadow-sm transition-colors active:scale-95 disabled:cursor-wait disabled:opacity-60 ${hasJourneyStop ? 'bg-secondary dark:bg-[#0e7476]' : 'bg-primary-container hover:bg-primary'}`}>
                <Icon name={addStop.isPending ? 'progress_activity' : hasJourneyStop ? 'check' : 'add'} className={`text-[20px]! ${addStop.isPending ? 'animate-spin' : ''}`} />
                {addStop.isPending ? 'Adding…' : hasJourneyStop ? 'Added to Journey' : '+ Add to Journey'}
              </button>
            </div>
          </div>
          {actionError && <p role="alert" className="text-sm text-danger">{actionError}</p>}
          {addStop.isSuccess && <p role="status" className="text-sm text-secondary">{destination.name} was added to your journey.</p>}
        </section>

        <section aria-label="Visitor information" className="grid grid-cols-1 gap-3 rounded-2xl border border-border/50 bg-surface-container-lowest p-4 shadow-sm md:grid-cols-3">
          <InfoCard icon="schedule" label="Hours" value={hours} note={destination.open ? 'Open Now · confirm seasonal hours' : 'Closed today'} accent="teal" />
          <InfoCard icon="confirmation_number" label="Entry Ticket" value={entryTicket} note={studentTicket} accent="coral" />
          <InfoCard icon="wb_sunny" label="Best Time" value={bestTime} note={isKarnak ? '06:00 – 09:00 Optimal' : 'Avoid the midday heat'} accent="gold" />
        </section>

        <section className="flex flex-col gap-2 rounded-2xl border border-border/50 bg-surface-container-lowest p-6 shadow-sm sm:p-7">
          <h2 className="text-headline-sm">Overview</h2>
          <p className="text-body-lg text-on-surface-variant">{overview}</p>
          {descriptionExpanded && <p className="pt-1 text-body-lg text-on-surface-variant">{overviewExtra}</p>}
          <button type="button" aria-expanded={descriptionExpanded} onClick={() => setDescriptionExpanded((expanded) => !expanded)} className="mt-1 inline-flex w-fit items-center gap-1 text-label-md text-primary transition-colors hover:text-primary-container">
            {descriptionExpanded ? 'Read less' : 'Read more'}
            <Icon name={descriptionExpanded ? 'expand_less' : 'expand_more'} className="text-[18px]!" />
          </button>
        </section>

        <section className="overflow-hidden rounded-2xl border border-border/50 bg-surface-container-lowest shadow-sm">
          <button type="button" aria-expanded={goodToKnowExpanded} aria-controls="good-to-know-content" onClick={() => setGoodToKnowExpanded((expanded) => !expanded)} className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-surface-container-low/50 sm:p-6">
            <span className="flex items-center gap-3">
              <span className="flex size-8 items-center justify-center rounded-full bg-secondary-container text-secondary"><Icon name="info" className="text-[18px]!" /></span>
              <span className="text-headline-sm">Good to Know (Rules, Culture &amp; Transit)</span>
            </span>
            <Icon name={goodToKnowExpanded ? 'expand_less' : 'expand_more'} className="text-[24px]! text-outline" />
          </button>
          <div id="good-to-know-content" className={goodToKnowExpanded ? 'flex flex-col gap-4 px-6 pb-6 pt-1' : 'hidden'}>
            <Note icon="policy" title="Rules" text={isKarnak ? 'Tripods may require a permit; avoid flash inside sanctuaries and follow staff guidance.' : 'Follow posted visitor guidance and check whether photography restrictions apply.'} color="text-primary" />
            <Note icon="verified_user" title="Cultural Notes" text="Dress respectfully and be considerate of local customs and other visitors." color="text-tertiary" />
            <Note icon="directions_car" title="Transit & Arrival" text={`Check local transport options and accessibility information for ${destination.city} before setting out.`} color="text-secondary" />
          </div>
        </section>

        {position && <DestinationMap name={destination.name} position={position} />}

        <section id="visitor-reviews" className="flex flex-col gap-4 rounded-2xl border border-border/50 bg-surface-container-lowest p-6 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-headline-sm">Visitor Reviews ({destination.rating.toFixed(1)})</h2>
            <Link to={paths.writeReview.replace(':id', destination.id)} className="inline-flex h-9 items-center rounded-lg bg-surface-container-low px-3 text-label-md text-secondary shadow-sm transition-colors hover:bg-surface-container">
              Write a Review
            </Link>
          </div>
          <p className="text-xs text-on-surface-variant">Ratings, review counts, and the featured visitor highlights are sample content.</p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {reviews.map((review) => (
              <article key={review.name} className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-low/60 p-4">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-secondary-container font-semibold text-secondary">{review.name.split(' ').map((part) => part[0]).join('')}</span>
                      <span className="flex flex-col">
                        <span className="text-label-md">{review.name}</span>
                        <span className="text-label-sm text-outline">{review.role}</span>
                      </span>
                    </div>
                    <span className="flex items-center gap-1 text-tertiary"><Icon name="star" className="text-[16px]! [font-variation-settings:'FILL'_1]" /><strong className="text-label-md">{review.rating.toFixed(1)}</strong></span>
                  </div>
                  <p className="text-body-md text-on-surface-variant">{review.text}</p>
                </div>
                <span className="text-label-sm text-outline">{review.visited}</span>
              </article>
            ))}
          </div>
          <Link to={paths.writeReview.replace(':id', destination.id)} className="inline-flex w-fit items-center gap-1 text-label-md text-primary transition-colors hover:text-primary-container">
            Share your experience
            <Icon name="arrow_forward" className="text-[16px]!" />
          </Link>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-headline-sm">Nearby in {destination.city}</h2>
            <span className="text-label-md text-on-surface-variant">Explore related places</span>
          </div>
          {nearby.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {nearby.map((place) => (
                <article key={place.id} className="flex flex-col overflow-hidden rounded-2xl border border-border/50 bg-surface-container-lowest shadow-sm transition-shadow hover:shadow-md">
                  <div className="relative h-44 overflow-hidden bg-surface-container-high">
                    <img src={place.image} alt={place.name} onError={(event) => { event.currentTarget.src = fallbackImage }} loading="lazy" className="size-full object-cover transition-transform duration-500 hover:scale-105" />
                    <span className="absolute right-3 top-3 rounded-full bg-surface-container-lowest/90 px-2 py-0.5 text-label-sm font-bold text-secondary backdrop-blur-sm">{place.open ? 'Open Now' : 'Closed Today'}</span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div className="space-y-1">
                      <span className="text-label-sm text-on-surface-variant">{place.city} · {place.category}</span>
                      <h3 className="text-headline-sm">{place.name}</h3>
                      <p className="flex items-center gap-1 text-body-md"><Icon name="star" className="text-[16px]! text-tertiary [font-variation-settings:'FILL'_1]" /><strong>{place.rating.toFixed(1)}</strong><span className="text-outline">·</span><span className="text-on-surface-variant">{priceLabel(place.price)}</span></p>
                    </div>
                    <Link to={paths.destinationDetails.replace(':id', place.id)} className="flex h-9 items-center justify-center rounded-lg bg-surface-container-low text-label-md text-secondary shadow-sm transition-colors hover:bg-surface-container">
                      View Destination
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-border/50 bg-surface-container-lowest p-5 text-body-md text-on-surface-variant">No other destinations in {destination.city} are listed yet.</p>
          )}
        </section>
      </div>
    </div>
  )
}

function InfoCard({ icon, label, value, note, accent }: { icon: string; label: string; value: string; note: string; accent: 'teal' | 'coral' | 'gold' }) {
  const colors = {
    teal: 'bg-secondary-container text-on-secondary-container',
    coral: 'bg-surface-container text-primary',
    gold: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  }
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl bg-surface-container-low/70 p-3">
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${colors[accent]}`}><Icon name={icon} className="text-[22px]!" /></span>
      <span className="flex min-w-0 flex-col">
        <span className="text-label-sm uppercase tracking-wider text-on-surface-variant">{label}</span>
        <strong className="truncate text-headline-sm">{value}</strong>
        <span className="mt-0.5 text-body-md text-on-surface-variant">{note}</span>
      </span>
    </div>
  )
}

function Note({ icon, title, text, color }: { icon: string; title: string; text: string; color: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon name={icon} className={`mt-0.5 text-[20px]! ${color}`} />
      <span>
        <strong className="block text-label-md">{title}</strong>
        <span className="text-body-md text-on-surface-variant">{text}</span>
      </span>
    </div>
  )
}
