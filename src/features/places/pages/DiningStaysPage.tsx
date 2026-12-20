import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { paths } from '@/routes/paths'

type ListingKind = 'restaurant' | 'hotel'
type ListingType = 'fine-dining' | 'traditional' | 'riverfront' | 'heritage' | 'rooftop'

interface Listing {
  id: string
  name: string
  kind: ListingKind
  type: ListingType
  city: string
  neighborhood: string
  rating: number
  reviews: number
  priceTier: 1 | 2 | 3 | 4
  description: string
  image: string
  imageAlt: string
}

const typeLabels: Record<ListingType, string> = {
  'fine-dining': 'Fine Dining',
  traditional: 'Traditional Egyptian',
  riverfront: 'Riverfront Terrace',
  heritage: 'Heritage Palace',
  rooftop: 'Rooftop Lounge',
}

const listings: Listing[] = [
  {
    id: 'al-diwan-nile-terrace',
    name: 'Al-Diwan Nile Terrace',
    kind: 'restaurant',
    type: 'riverfront',
    city: 'Aswan',
    neighborhood: 'Aswan Corniche',
    rating: 4.9,
    reviews: 184,
    priceTier: 3,
    description: 'Nubian-spiced grilled seabass and sunset mezze overlooking Elephantine Island.',
    image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'A warmly lit restaurant dining room set for guests',
  },
  {
    id: 'old-cataract',
    name: 'Old Cataract Heritage Palace',
    kind: 'hotel',
    type: 'heritage',
    city: 'Aswan',
    neighborhood: 'Aswan Corniche',
    rating: 4.95,
    reviews: 312,
    priceTier: 4,
    description: 'A historic palace hotel with graceful arches, garden terraces, and Nile views.',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'An elegant hotel suite with a view over the surrounding landscape',
  },
  {
    id: 'mena-house',
    name: 'Mena House Royal Gardens',
    kind: 'hotel',
    type: 'heritage',
    city: 'Cairo',
    neighborhood: 'Giza',
    rating: 4.92,
    reviews: 420,
    priceTier: 4,
    description: 'An iconic heritage retreat with gardens and views toward the Giza pyramids.',
    image: 'https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'The Giza pyramids at sunset',
  },
  {
    id: 'naguib-mahfouz-cafe',
    name: 'Naguib Mahfouz Khan Cafe',
    kind: 'restaurant',
    type: 'traditional',
    city: 'Cairo',
    neighborhood: 'Khan El Khalili',
    rating: 4.85,
    reviews: 260,
    priceTier: 2,
    description: 'Egyptian tagines, baladi bread, and mint tea in the heart of historic Cairo.',
    image: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Historic mosque architecture and rooftops in Cairo',
  },
  {
    id: 'winter-palace',
    name: 'Sofitel Winter Palace',
    kind: 'hotel',
    type: 'heritage',
    city: 'Luxor',
    neighborhood: 'East Bank',
    rating: 4.88,
    reviews: 195,
    priceTier: 4,
    description: 'A storied garden hotel on Luxor’s East Bank, close to the Nile and temple.',
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'A comfortable hotel room with a large bed and soft natural light',
  },
  {
    id: 'zitouni-nile-grill',
    name: 'Zitouni Nile Grill',
    kind: 'restaurant',
    type: 'fine-dining',
    city: 'Cairo',
    neighborhood: 'Garden City',
    rating: 4.87,
    reviews: 148,
    priceTier: 3,
    description: 'Contemporary Egyptian mezze and slow-roasted specialties beside the Nile.',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'A contemporary restaurant interior with tables ready for dinner',
  },
  {
    id: 'abou-tarek-koshary',
    name: 'Abou Tarek Koshary',
    kind: 'restaurant',
    type: 'traditional',
    city: 'Cairo',
    neighborhood: 'Downtown Cairo',
    rating: 4.72,
    reviews: 530,
    priceTier: 1,
    description: 'A much-loved Cairo stop for koshari layered with lentils, pasta, and tomato sauce.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'A colorful meal served with vegetables and herbs',
  },
  {
    id: 'kazoku-cairo',
    name: 'Kazoku Cairo',
    kind: 'restaurant',
    type: 'fine-dining',
    city: 'Cairo',
    neighborhood: 'New Cairo',
    rating: 4.81,
    reviews: 326,
    priceTier: 4,
    description: 'A polished dining room for a special evening, with attentive service and seasonal menus.',
    image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'A warmly lit restaurant dining room set for guests',
  },
  {
    id: 'steigenberger-nile-palace',
    name: 'Steigenberger Nile Palace',
    kind: 'hotel',
    type: 'riverfront',
    city: 'Luxor',
    neighborhood: 'East Bank',
    rating: 4.66,
    reviews: 208,
    priceTier: 3,
    description: 'A full-service riverside stay with poolside lounges and views across the Nile.',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'A resort hotel with a landscaped swimming pool',
  },
  {
    id: 'alexandria-corniche-hotel',
    name: 'Alexandria Corniche Hotel',
    kind: 'hotel',
    type: 'rooftop',
    city: 'Alexandria',
    neighborhood: 'Corniche',
    rating: 4.42,
    reviews: 126,
    priceTier: 2,
    description: 'A relaxed coastal base with a rooftop lounge above Alexandria’s waterfront.',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'A hotel resort with a pool and palm-lined grounds',
  },
]

const locations = ['Cairo', 'Luxor', 'Aswan', 'Alexandria']

export function DiningStaysPage() {
  const [category, setCategory] = useState<'all' | ListingKind>('all')
  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')
  const [price, setPrice] = useState('all')
  const [rating, setRating] = useState('4.5')
  const [location, setLocation] = useState('all')
  const [visibleCount, setVisibleCount] = useState(6)
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set())
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const filteredListings = useMemo(() => {
    const search = query.trim().toLowerCase()
    const minimumRating = rating === 'all' ? 0 : Number(rating)

    return listings.filter((listing) => {
      const matchesCategory = category === 'all' || listing.kind === category
      const matchesSearch = !search || `${listing.name} ${listing.city} ${listing.neighborhood} ${listing.description}`.toLowerCase().includes(search)
      const matchesType = type === 'all' || listing.type === type
      const matchesPrice = price === 'all' || listing.priceTier === Number(price)
      const matchesRating = listing.rating >= minimumRating
      const matchesLocation = location === 'all' || listing.city.toLowerCase() === location
      return matchesCategory && matchesSearch && matchesType && matchesPrice && matchesRating && matchesLocation
    })
  }, [category, location, price, query, rating, type])

  useEffect(() => {
    if (!selectedListing) return
    const previouslyFocused = document.activeElement
    closeButtonRef.current?.focus()
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedListing(null)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [selectedListing])

  const resetFilters = () => {
    setCategory('all')
    setQuery('')
    setType('all')
    setPrice('all')
    setRating('4.5')
    setLocation('all')
    setVisibleCount(6)
  }

  const toggleFavorite = (id: string) => {
    setSavedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const visibleListings = filteredListings.slice(0, visibleCount)
  const restaurantCount = listings.filter((listing) => listing.kind === 'restaurant').length
  const hotelCount = listings.filter((listing) => listing.kind === 'hotel').length

  return (
    <div className="flex w-full flex-col gap-6">
      <PageBackground />

      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6">
        <section className="flex flex-col gap-1.5 pt-2">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-label-md text-on-surface-variant">
            <Link to={paths.home} className="transition-colors hover:text-primary">Home</Link>
            <span aria-hidden="true" className="text-outline">/</span>
            <span aria-current="page" className="font-medium text-on-surface">Dining &amp; Stays</span>
          </nav>
          <div className="mt-2 flex flex-col gap-1">
            <span className="text-label-sm font-bold uppercase tracking-wider text-secondary">Curated living in Egypt</span>
            <h1 className="text-headline-lg tracking-tight text-on-surface">Exceptional Dining &amp; Heritage Stays</h1>
            <p className="max-w-2xl text-body-lg text-on-surface-variant">
              Verified culinary tables by the Nile and handpicked boutique heritage hotels across Egypt.
            </p>
          </div>

          <div role="tablist" aria-label="Place category" className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 py-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
            {([
              { value: 'all', label: 'All', count: listings.length },
              { value: 'restaurant', label: 'Restaurants', count: restaurantCount },
              { value: 'hotel', label: 'Hotels', count: hotelCount },
            ] as const).map((tab) => {
              const isSelected = category === tab.value
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setCategory(tab.value)}
                  className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-5 text-label-md shadow-sm transition-colors ${isSelected ? 'bg-primary-container text-on-primary hover:opacity-95' : 'bg-surface-container-low text-on-surface hover:bg-surface-container'}`}
                >
                  <span>{tab.label}</span>
                  <span className={`rounded-full px-1.5 py-0.5 text-label-sm ${isSelected ? 'bg-white/20 text-white' : 'bg-surface-container-high text-on-surface-variant'}`}>{tab.count}</span>
                </button>
              )
            })}
          </div>
        </section>

        <section aria-label="Search and filters" className="flex flex-col gap-3 rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
          <div className="flex flex-col items-stretch gap-2 lg:flex-row">
            <label className="relative flex flex-1 items-center">
              <span className="sr-only">Search dining and stays</span>
              <Icon name="search" className="pointer-events-none absolute left-3.5 text-[20px]! text-on-surface-variant" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or neighborhood (e.g. Zamalek, Corniche, East Bank)..."
                className="h-11 w-full rounded-xl bg-surface-container-low pl-11 pr-4 text-body-md text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/70 focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/20"
              />
            </label>

            <div className="grid flex-shrink-0 grid-cols-2 gap-2 sm:grid-cols-4">
              <label className="relative">
                <span className="sr-only">Type of place</span>
                <select value={type} onChange={(event) => setType(event.target.value)} className="h-11 w-full cursor-pointer appearance-none rounded-xl bg-surface-container-low pl-3 pr-8 text-body-md text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/20">
                  <option value="all">All Types</option>
                  {Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
                <Icon name="expand_more" className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[18px]! text-on-surface-variant" />
              </label>
              <label className="relative">
                <span className="sr-only">Price tier</span>
                <select value={price} onChange={(event) => setPrice(event.target.value)} className="h-11 w-full cursor-pointer appearance-none rounded-xl bg-surface-container-low pl-3 pr-8 text-body-md text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/20">
                  <option value="all">Any Price</option>
                  <option value="1">$ Budget</option>
                  <option value="2">$$ Moderate</option>
                  <option value="3">$$$ Fine Dining/Luxury</option>
                  <option value="4">$$$$ Ultra-Luxury</option>
                </select>
                <Icon name="expand_more" className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[18px]! text-on-surface-variant" />
              </label>
              <label className="relative">
                <span className="sr-only">Minimum rating</span>
                <select value={rating} onChange={(event) => setRating(event.target.value)} className="h-11 w-full cursor-pointer appearance-none rounded-xl bg-surface-container-low pl-3 pr-8 text-body-md text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/20">
                  <option value="4.5">4.5+ Stars</option>
                  <option value="4.8">4.8+ Top Rated</option>
                  <option value="4.0">4.0+ Stars</option>
                  <option value="all">Any Rating</option>
                </select>
                <Icon name="expand_more" className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[18px]! text-on-surface-variant" />
              </label>
              <label className="relative">
                <span className="sr-only">City or neighborhood</span>
                <select value={location} onChange={(event) => setLocation(event.target.value)} className="h-11 w-full cursor-pointer appearance-none rounded-xl bg-surface-container-low pl-3 pr-8 text-body-md text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/20">
                  <option value="all">All Locations</option>
                  {locations.map((city) => <option key={city} value={city.toLowerCase()}>{city}</option>)}
                </select>
                <Icon name="expand_more" className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[18px]! text-on-surface-variant" />
              </label>
            </div>

            <button type="button" onClick={resetFilters} className="flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-label-md text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary">
              <Icon name="restart_alt" className="text-[18px]!" />
              Reset Filters
            </button>
          </div>
        </section>

        {filteredListings.length === 0 ? (
          <section className="flex flex-col items-center justify-center rounded-2xl bg-surface-container-lowest px-6 py-16 text-center shadow-sm">
            <span className="mb-4 flex size-16 items-center justify-center rounded-full bg-surface-container">
              <Icon name="search_off" className="text-[32px]! text-primary" />
            </span>
            <h2 className="text-headline-sm text-on-surface">No matching places found</h2>
            <p className="mt-2 max-w-md text-body-md text-on-surface-variant">Try adjusting your price tier, neighborhood, or clearing applied filters.</p>
            <button type="button" onClick={resetFilters} className="mt-6 h-10 rounded-xl bg-surface-container-low px-5 text-label-md text-primary shadow-sm transition-colors hover:bg-surface-container">
              Clear All Filters
            </button>
          </section>
        ) : (
          <>
            <section aria-label="Dining and stays results" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleListings.map((listing) => {
                const isSaved = savedIds.has(listing.id)
                return (
                  <article key={listing.id} className="group flex flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm transition-all duration-300 hover:shadow-md">
                    <div className="relative h-64 w-full overflow-hidden bg-surface-container">
                      <img src={listing.image} alt={listing.imageAlt} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent" />
                      <span className={`absolute left-3.5 top-3.5 rounded-full px-2.5 py-1 text-label-sm shadow-sm ${listing.kind === 'restaurant' ? 'bg-secondary text-on-secondary dark:bg-[#0e7476]' : 'bg-primary-container text-on-primary'}`}>
                        {listing.kind === 'restaurant' ? 'Restaurant' : 'Hotel'}
                      </span>
                      <button
                        type="button"
                        aria-label={isSaved ? `Remove ${listing.name} from favorites` : `Save ${listing.name} to favorites`}
                        aria-pressed={isSaved}
                        onClick={() => toggleFavorite(listing.id)}
                        className={`absolute right-3.5 top-3.5 flex size-9 items-center justify-center rounded-full bg-surface-container-lowest/90 shadow-sm backdrop-blur transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${isSaved ? 'text-primary' : 'text-on-surface'}`}
                      >
                        <Icon name={isSaved ? 'favorite' : 'favorite_border'} className="text-[20px]!" />
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-headline-sm text-on-surface transition-colors group-hover:text-primary">{listing.name}</h2>
                          <div className="flex shrink-0 items-center gap-1 rounded-md bg-surface-container-low px-2 py-0.5">
                            <Icon name="star" className="text-[16px]! text-tertiary" />
                            <span className="text-label-md font-bold text-on-surface">{listing.rating}</span>
                            <span className="text-label-sm text-on-surface-variant">({listing.reviews})</span>
                          </div>
                        </div>
                        <p className="line-clamp-2 text-body-md text-on-surface-variant">{listing.description}</p>
                      </div>
                      <div className="-mx-6 -mb-6 flex items-center justify-between gap-3 bg-surface-container-low/50 px-6 py-3">
                        <span className="text-label-md font-medium text-on-surface-variant">
                          {'$'.repeat(listing.priceTier)} · {typeLabels[listing.type]} · {listing.neighborhood}
                        </span>
                        <button type="button" onClick={() => setSelectedListing(listing)} className="flex shrink-0 items-center gap-1 text-label-md font-bold text-primary hover:underline">
                          View Details
                          <Icon name="arrow_forward" className="text-[16px]!" />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </section>

            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-surface-container-lowest p-4 shadow-sm sm:flex-row">
              <p aria-live="polite" className="text-body-md text-on-surface-variant">
                Showing <span className="font-bold text-on-surface">{visibleListings.length}</span> of <span className="font-bold text-on-surface">{filteredListings.length}</span> curated places
              </p>
              {visibleListings.length < filteredListings.length && (
                <button type="button" onClick={() => setVisibleCount((count) => count + 6)} className="flex h-11 items-center gap-2 rounded-xl bg-secondary px-6 text-label-md text-on-secondary shadow-sm transition-colors hover:bg-brand-hover dark:bg-[#0e7476]">
                  Load More Stays &amp; Dining
                  <Icon name="expand_more" className="text-[18px]!" />
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {selectedListing && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedListing(null)
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="listing-dialog-title" className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface-container-lowest shadow-xl">
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close details"
              onClick={() => setSelectedListing(null)}
              className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-surface-container-lowest/90 text-on-surface shadow-sm transition-colors hover:bg-surface-container-lowest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Icon name="close" className="text-[20px]!" />
            </button>
            <img src={selectedListing.image} alt={selectedListing.imageAlt} className="h-56 w-full object-cover" />
            <div className="space-y-4 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-secondary px-2.5 py-1 text-label-sm text-on-secondary dark:bg-[#0e7476]">{selectedListing.kind === 'restaurant' ? 'Restaurant' : 'Hotel'}</span>
                <span className="text-label-md text-on-surface-variant">{selectedListing.city} · {selectedListing.neighborhood}</span>
              </div>
              <div>
                <h2 id="listing-dialog-title" className="text-headline-sm text-on-surface">{selectedListing.name}</h2>
                <p className="mt-2 text-body-md text-on-surface-variant">{selectedListing.description}</p>
              </div>
              <div className="flex items-center justify-between border-t border-outline-variant pt-4 text-body-md">
                <span className="text-on-surface-variant">{typeLabels[selectedListing.type]} · {'$'.repeat(selectedListing.priceTier)}</span>
                <span className="flex items-center gap-1 font-semibold text-on-surface"><Icon name="star" className="text-[16px]! text-tertiary" />{selectedListing.rating} ({selectedListing.reviews})</span>
              </div>
              <Link to={paths.journey} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary-container px-5 text-label-md text-on-primary transition-colors hover:bg-primary">
                Plan a Visit
                <Icon name="arrow_forward" className="text-[18px]!" />
              </Link>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
