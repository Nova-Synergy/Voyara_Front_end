import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import fallbackImage from '@/features/favorites/assets/philae.jpg'
import { paths } from '@/routes/paths'
import { getDestinations } from '../api/destinations'

export type DestinationCategory =
  | 'Ancient Temples'
  | 'Pyramids & Tombs'
  | 'Museums & Galleries'
  | 'Nile & Waterfronts'
  | 'Historic Mosques'

export type Destination = {
  id: string
  name: string
  city: string
  category: DestinationCategory
  rating: number
  reviews: number
  price: number
  open: boolean
  image: string
  description: string
}

export const destinations: Destination[] = [
  {
    id: 'karnak',
    name: 'Karnak Temple Complex',
    city: 'Luxor',
    category: 'Ancient Temples',
    rating: 4.9,
    reviews: 1200,
    price: 450,
    open: true,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrAe_QKZDChvfXLH8YS4IMgMN3OwomZfhfjb_jeiMQ9d7tSEPeJIgM9DWA7nbnZInbfDaDamv_qlAeJt-swd8UGBpAieilAF05RmXFClND6pvEGWaYNqIF1T4nheussQxEe75xpTUMqMaA18l7Gyy7Wwjwen4Le1P3ftA6IdHunux0hLGKn_OfSfAYE1iT_fGI17Ix_T0UDVP-Hcaec8F5wg5lw7UcW7qtPa4EXLVElZaNHfCf8',
    description: 'Walk among monumental columns and richly carved sanctuaries in one of Egypt’s largest temple complexes.',
  },
  {
    id: 'valley-of-the-kings',
    name: 'Valley of the Kings',
    city: 'Luxor',
    category: 'Pyramids & Tombs',
    rating: 4.8,
    reviews: 980,
    price: 600,
    open: true,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrBd0-ecXr36f1RvvP1SINifC-h3anWjoO2XFxV9UlxCBResa9yFwuij89m_gUo3sg2QAMgr404YyW8FcZlaAxy2QwpS-GeyaO6ch-jF6wGirEseY5vHGm4PSI18Q5Hj8CBD-WOlotdzdqXEnm8YPllVQOa5R931AtImMxhSkmw0NxlGhciu16YRsI4xRhlEeTjgWKbb4d1CowOMvJHQQsbtCNG6uCqq9E8vMLJI5qeG0QxzAC4',
    description: 'Explore a desert valley of royal tombs, with vividly painted chambers preserved beneath the hills.',
  },
  {
    id: 'egyptian-museum',
    name: 'Egyptian Museum Cairo',
    city: 'Cairo',
    category: 'Museums & Galleries',
    rating: 4.7,
    reviews: 2400,
    price: 350,
    open: true,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrAzXbjXzeIw8P_Yc_GqcorKolGOCBsH3Ga1tbYc83bcmQ4-l4FfDSGNJ-14D94TZSzUlc2VlGEeHve-elohhfoQv51s4FAm0okVKIEkoLMcBXxFatVxEEumJeOM9lZ2xOlshSRraxFKv4ksP_YA3xTbxbs3FmpWOUJENfQyow9E738YK1scZFVKVaXmJFWZeNT4SHKgQHCzzzXaDiZvDaejVGmun7zrJoUtcZmsMb4ePsRKIYs',
    description: 'Discover an extensive collection of artifacts in the landmark museum overlooking Tahrir Square.',
  },
  {
    id: 'philae',
    name: 'Philae Island Temple',
    city: 'Aswan',
    category: 'Ancient Temples',
    rating: 4.9,
    reviews: 870,
    price: 450,
    open: true,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrDiz-SsPntNkdEVErFC8OQonAvjSxEic2Av1cPMF6dFSFwl8TocvifdL-uYOhI81AMKYeh7Dj0LkflwHgm8BBN7biGa1z6lVa3-UdSW23Zh9dh2JhQyQPXlXia447owjOUTEkpF2Jcq-CXWZMwwCVSXMlZB2qtuzSRTbOP101VQZeDKmiBcLLP5nPccvaF6oNofwkc_yV9DQQwjgAhlGberamzDaymO9VSu3Vxch09ko55pWcA',
    description: 'Reach this island sanctuary by boat and see the temples dedicated to the goddess Isis.',
  },
  {
    id: 'citadel',
    name: 'Citadel of Saladin',
    city: 'Cairo',
    category: 'Historic Mosques',
    rating: 4.6,
    reviews: 1600,
    price: 400,
    open: false,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrBk9qW1NinHSsXX1vvDWljE-nCqkO3ySZ3D1FUMHtDPkogsgULm0QexRkWIJYp0TTI6_BSslrKMbcahlkLGKHMpygB1o2Lnotjs9OCEdZd1HiuwpIKsQVTGePvfT6PxXxpDHDuSidDWBRUKyCyO4or1sSCQ8h_rmYemJChw0ovyWGuhiRfFllr2ey1GJdfnmniRGT4xPLhN-S0hYTMsWYr5l_SeueE518auXBPkodEVV01fqCs',
    description: 'Visit the medieval fortress and the Mosque of Muhammad Ali, set high above historic Cairo.',
  },
  {
    id: 'abu-simbel',
    name: 'Abu Simbel Temples',
    city: 'Aswan',
    category: 'Ancient Temples',
    rating: 5.0,
    reviews: 3100,
    price: 650,
    open: true,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrCf8h8m9EM_-8IfL_dFe_avQZ349xE1lYIPxgWoQaPWPukKCraSnU0H_S6nWzHsygrF1XwqxQ6RgobyM5MPXIr5cyUyfR1HRfTD6i67PwDStDB20xZf8G7ZXLemag-JCMjF4G4QI3vlZ1zhrOB9o9n-ZSmTMDjRYUG4CD-8FST9cRhSduoJ7IsytesVxLNZqoudV13__zTfk07kzBOnZl0gOyFk8I6IpTrlrU6xWcG5jrPC96c',
    description: 'See the colossal rock-cut temples of Ramesses II beside the waters of Lake Nasser.',
  },
  {
    id: 'giza',
    name: 'Giza Pyramid Complex',
    city: 'Cairo',
    category: 'Pyramids & Tombs',
    rating: 4.9,
    reviews: 4200,
    price: 700,
    open: true,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrBk9qW1NinHSsXX1vvDWljE-nCqkO3ySZ3D1FUMHtDPkogsgULm0QexRkWIJYp0TTI6_BSslrKMbcahlkLGKHMpygB1o2Lnotjs9OCEdZd1HiuwpIKsQVTGePvfT6PxXxpDHDuSidDWBRUKyCyO4or1sSCQ8h_rmYemJChw0ovyWGuhiRfFllr2ey1GJdfnmniRGT4xPLhN-S0hYTMsWYr5l_SeueE518auXBPkodEVV01fqCs',
    description: 'Take in the Great Pyramid, neighboring monuments, and the enduring presence of the Sphinx.',
  },
  {
    id: 'luxor-temple',
    name: 'Luxor Temple',
    city: 'Luxor',
    category: 'Ancient Temples',
    rating: 4.8,
    reviews: 1800,
    price: 400,
    open: true,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrAe_QKZDChvfXLH8YS4IMgMN3OwomZfhfjb_jeiMQ9d7tSEPeJIgM9DWA7nbnZInbfDaDamv_qlAeJt-swd8UGBpAieilAF05RmXFClND6pvEGWaYNqIF1T4nheussQxEe75xpTUMqMaA18l7Gyy7Wwjwen4Le1P3ftA6IdHunux0hLGKn_OfSfAYE1iT_fGI17Ix_T0UDVP-Hcaec8F5wg5lw7UcW7qtPa4EXLVElZaNHfCf8',
    description: 'Stroll through a riverside temple complex that is especially atmospheric after sunset.',
  },
  {
    id: 'nmec',
    name: 'National Museum of Egyptian Civilization',
    city: 'Cairo',
    category: 'Museums & Galleries',
    rating: 4.8,
    reviews: 1300,
    price: 500,
    open: true,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrAzXbjXzeIw8P_Yc_GqcorKolGOCBsH3Ga1tbYc83bcmQ4-l4FfDSGNJ-14D94TZSzUlc2VlGEeHve-elohhfoQv51s4FAm0okVKIEkoLMcBXxFatVxEEumJeOM9lZ2xOlshSRraxFKv4ksP_YA3xTbxbs3FmpWOUJENfQyow9E738YK1scZFVKVaXmJFWZeNT4SHKgQHCzzzXaDiZvDaejVGmun7zrJoUtcZmsMb4ePsRKIYs',
    description: 'Follow Egyptian history across the ages at a modern museum in Fustat.',
  },
  {
    id: 'bibliotheca',
    name: 'Bibliotheca Alexandrina',
    city: 'Alexandria',
    category: 'Museums & Galleries',
    rating: 4.7,
    reviews: 1100,
    price: 150,
    open: true,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrAzXbjXzeIw8P_Yc_GqcorKolGOCBsH3Ga1tbYc83bcmQ4-l4FfDSGNJ-14D94TZSzUlc2VlGEeHve-elohhfoQv51s4FAm0okVKIEkoLMcBXxFatVxEEumJeOM9lZ2xOlshSRraxFKv4ksP_YA3xTbxbs3FmpWOUJENfQyow9E738YK1scZFVKVaXmJFWZeNT4SHKgQHCzzzXaDiZvDaejVGmun7zrJoUtcZmsMb4ePsRKIYs',
    description: 'Explore a contemporary landmark celebrating the ancient library and Alexandria’s cultural life.',
  },
  {
    id: 'kom-ombo',
    name: 'Kom Ombo Temple',
    city: 'Aswan',
    category: 'Ancient Temples',
    rating: 4.7,
    reviews: 760,
    price: 360,
    open: true,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrDiz-SsPntNkdEVErFC8OQonAvjSxEic2Av1cPMF6dFSFwl8TocvifdL-uYOhI81AMKYeh7Dj0LkflwHgm8BBN7biGa1z6lVa3-UdSW23Zh9dh2JhQyQPXlXia447owjOUTEkpF2Jcq-CXWZMwwCVSXMlZB2qtuzSRTbOP101VQZeDKmiBcLLP5nPccvaF6oNofwkc_yV9DQQwjgAhlGberamzDaymO9VSu3Vxch09ko55pWcA',
    description: 'Discover a distinctive double temple overlooking the Nile between Luxor and Aswan.',
  },
  {
    id: 'nile-corniche',
    name: 'Nile Corniche Walk',
    city: 'Aswan',
    category: 'Nile & Waterfronts',
    rating: 4.6,
    reviews: 540,
    price: 0,
    open: true,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrDiz-SsPntNkdEVErFC8OQonAvjSxEic2Av1cPMF6dFSFwl8TocvifdL-uYOhI81AMKYeh7Dj0LkflwHgm8BBN7biGa1z6lVa3-UdSW23Zh9dh2JhQyQPXlXia447owjOUTEkpF2Jcq-CXWZMwwCVSXMlZB2qtuzSRTbOP101VQZeDKmiBcLLP5nPccvaF6oNofwkc_yV9DQQwjgAhlGberamzDaymO9VSu3Vxch09ko55pWcA',
    description: 'Enjoy a relaxed public riverside walk with views of feluccas, islands, and the Nile.',
  },
]

const categories = [
  'All Places',
  'Ancient Temples',
  'Pyramids & Tombs',
  'Museums & Galleries',
  'Nile & Waterfronts',
  'Historic Mosques',
] as const

const stays = [
  { name: 'The Mena Garden Sanctuary', type: 'Hotel', city: 'Giza', rating: '4.9', price: '$$$', image: destinations[6].image, description: 'Pyramid-view heritage pavilions amidst royal palms.' },
  { name: 'Al-Diwan River Terrace', type: 'Restaurant', city: 'Luxor', rating: '4.8', price: '$$', image: destinations[0].image, description: 'Sunset dining with Egyptian flavors beside the Nile.' },
  { name: 'Old Cataract Imperial Suites', type: 'Hotel', city: 'Aswan', rating: '5.0', price: '$$$', image: destinations[3].image, description: 'Historic colonnades and a serene river sanctuary.' },
  { name: 'Nile Breeze Pavilion', type: 'Restaurant', city: 'Aswan', rating: '4.7', price: '$$', image: destinations[11].image, description: 'Garden dining and authentic Egyptian mezze.' },
]

const nearbyPlaces = [
  { name: 'Nile Palace Hotel', type: 'Hotels', distance: '0.6 km', icon: 'hotel' },
  { name: 'Karnak', type: 'Attractions', distance: '1.2 km', icon: 'account_balance' },
  { name: 'Al-Diwan Terrace', type: 'Restaurants', distance: '0.4 km', icon: 'restaurant' },
  { name: 'Luxor Temple', type: 'Attractions', distance: '0.8 km', icon: 'temple_hindu' },
  { name: 'Ferry Pier', type: 'Transport', distance: '0.3 km', icon: 'directions_boat' },
]

const pageSize = 6
const formatPrice = (price: number) => price === 0 ? 'Free entry' : `From ${price} EGP`

export function DestinationsPage() {
  const [searchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') ?? ''
  return <DestinationBrowser key={initialQuery} initialQuery={initialQuery} />
}

function DestinationBrowser({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery)
  const [appliedQuery, setAppliedQuery] = useState(initialQuery)
  const [category, setCategory] = useState<(typeof categories)[number]>('All Places')
  const [sort, setSort] = useState('top-rated')
  const [page, setPage] = useState(1)
  const [selectedStay, setSelectedStay] = useState<(typeof stays)[number] | null>(null)
  const [activeNearby, setActiveNearby] = useState('Hotels')
  const [selectedNearby, setSelectedNearby] = useState<string | null>(null)
  const [showPriceDemo, setShowPriceDemo] = useState(false)
  const [pricePhoto, setPricePhoto] = useState<File | null>(null)
  const [priceMessage, setPriceMessage] = useState('')
  const destinationQuery = useQuery({
    queryKey: ['destinations', appliedQuery, page],
    queryFn: () => getDestinations({
      searchTerm: appliedQuery || undefined,
      page,
      pageSize,
    }),
  })
  const liveDestinations: Destination[] = (destinationQuery.data?.items ?? []).map((item) => ({
    id: item.id,
    name: item.name || 'Destination',
    city: '',
    category: 'Ancient Temples',
    rating: item.averageRating ?? 0,
    reviews: item.reviewCount ?? 0,
    price: 0,
    open: item.status !== 'Archived',
    image: item.coverImageUrl || fallbackImage,
    description: item.description || '',
  }))

  useEffect(() => {
    if (!selectedStay && !showPriceDemo) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSelectedStay(null)
        setShowPriceDemo(false)
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [selectedStay, showPriceDemo])

  const filteredDestinations = useMemo(() => {
    // The backend already applied the search term, so only the category pill is filtered here.
    // (Filtering by text again hid every result: live items have no city, so "Quick Cities" always came back empty.)
    const filtered = liveDestinations.filter((destination) => category === 'All Places' || destination.category === category)

    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'popular') return b.reviews - a.reviews
      return b.rating - a.rating
    })
  }, [category, sort, liveDestinations])

  // The backend already returns exactly one page, so do not slice it again (that made page 2+ empty).
  const totalCount = destinationQuery.data?.totalCount ?? filteredDestinations.length
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize))
  const pageItems = filteredDestinations
  const visibleNearby = nearbyPlaces.filter((place) => place.type === activeNearby)
  const resultStart = pageItems.length === 0 ? 0 : (page - 1) * pageSize + 1
  const resultEnd = pageItems.length === 0 ? 0 : resultStart + pageItems.length - 1

  function applySearch(value = query) {
    setQuery(value)
    setAppliedQuery(value)
    setPage(1)
  }

  function selectCategory(nextCategory: (typeof categories)[number]) {
    setCategory(nextCategory)
    setPage(1)
  }

  function openPriceDemo() {
    setPricePhoto(null)
    setPriceMessage('')
    setShowPriceDemo(true)
  }

  return (
    <div className="-mx-4 -mt-8 overflow-hidden bg-surface text-on-surface">
      <PageBackground />

      <section className="bg-surface-container-low px-4 py-10 text-center sm:px-6 md:py-14">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center">
          <div className="mb-3 inline-flex items-center gap-1 rounded-full bg-surface-container px-3 py-1 text-label-sm uppercase tracking-wider text-secondary">
            <Icon name="explore" className="text-[15px]!" />
            <span>Curated Egypt Highlights</span>
          </div>
          <h1 className="mb-2 max-w-3xl text-headline-xl tracking-tight text-on-surface max-sm:text-headline-xl-mobile">
            Discover Egypt&apos;s Most Iconic Historical Destinations
          </h1>
          <p className="mb-6 max-w-2xl text-body-lg text-on-surface-variant">
            Explore iconic places, compare indicative ticket prices, and find practical trip inspiration in one place.
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              applySearch()
            }}
            className="flex w-full max-w-4xl flex-col gap-2 rounded-2xl border border-border/50 bg-surface-container-lowest p-2 shadow-md sm:p-4"
          >
            <div className="flex flex-col items-stretch gap-2 md:flex-row">
              <label className="flex h-12 min-w-0 flex-1 items-center rounded-xl bg-surface-container-high px-4">
                <Icon name="search" className="text-[22px]! text-outline" />
                <span className="sr-only">Search destinations</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search monuments, temples, or cities..."
                  className="w-full bg-transparent px-2 text-body-md text-on-surface outline-none placeholder:text-on-surface-variant/60"
                />
              </label>
              <button type="submit" className="inline-flex h-12 shrink-0 items-center justify-center gap-1 rounded-xl bg-primary-container px-6 text-body-md-medium text-white shadow-sm transition hover:bg-primary">
                Find Places <Icon name="arrow_forward" className="text-[18px]!" />
              </button>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pt-1">
              <span className="shrink-0 px-1 text-label-sm uppercase tracking-wider text-on-surface-variant">Quick Cities:</span>
              {['Cairo', 'Luxor', 'Aswan', 'Alexandria'].map((city) => (
                <button key={city} type="button" onClick={() => applySearch(city)} className={`shrink-0 rounded-full px-3 py-1 text-label-md transition-colors ${appliedQuery.toLowerCase() === city.toLowerCase() ? 'bg-secondary text-white dark:bg-[#0e7476]' : 'bg-surface-container-high text-on-surface hover:bg-secondary-container hover:text-on-secondary-container'}`}>
                  {city}
                </button>
              ))}
            </div>
          </form>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 pb-4 pt-8 sm:px-6 lg:px-8" aria-label="Destination filters">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="-mx-4 flex items-center gap-1 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => selectCategory(item)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-label-md transition ${category === item ? 'bg-secondary text-white shadow-sm dark:bg-[#0e7476]' : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'}`}
              >
                {item}
              </button>
            ))}
          </div>
          <label className="flex shrink-0 items-center gap-2 self-end text-label-md text-on-surface-variant lg:self-auto">
            Sort by:
            <span className="relative rounded-xl border border-border/50 bg-surface-container-lowest shadow-sm">
              <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1) }} className="cursor-pointer appearance-none rounded-xl bg-transparent py-2 pl-3 pr-9 text-label-md text-on-surface outline-none">
                <option value="top-rated">Top Rated</option>
                <option value="price-asc">Ticket Price: Low to High</option>
                <option value="popular">Most Popular</option>
              </select>
              <Icon name="expand_more" className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[18px]! text-on-surface-variant" />
            </span>
          </label>
        </div>
        <p className="mt-2 text-xs text-on-surface-variant">Prices and opening statuses are illustrative; confirm details with each destination before visiting.</p>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 pb-10 sm:px-6 lg:px-8" aria-label="Destinations">
        {pageItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((destination) => (
              <article key={destination.id} className="group flex flex-col overflow-hidden rounded-2xl border border-border/50 bg-surface-container-lowest shadow-sm transition-shadow hover:shadow-md">
                <div className="relative aspect-[16/10] overflow-hidden bg-surface-container">
                  <img src={destination.image} alt={destination.name} onError={(event) => { event.currentTarget.src = fallbackImage }} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest/90 px-2.5 py-1 text-label-sm text-on-surface shadow-sm backdrop-blur-sm">
                    <span className={`size-2 rounded-full ${destination.open ? 'bg-emerald-600' : 'bg-neutral-400'}`} />
                    {destination.open ? 'Open Now' : 'Closed Today'}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="text-label-sm uppercase tracking-wider text-secondary">{destination.city} · {destination.category}</span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 text-label-sm text-tertiary">
                        <Icon name="star" className="text-[16px]! [font-variation-settings:'FILL'_1]" />
                        <strong className="text-on-surface">{destination.rating.toFixed(1)}</strong>
                        <span className="text-on-surface-variant">({destination.reviews.toLocaleString()})</span>
                      </span>
                    </div>
                    <h2 className="text-headline-sm text-on-surface">{destination.name}</h2>
                  </div>
                  <div className="-mx-4 -mb-4 mt-auto flex items-center justify-between gap-2 bg-surface-container-low/70 px-4 py-3">
                    <div className="flex flex-col">
                      <span className="text-label-sm text-on-surface-variant">Ticket Price</span>
                      <span className="text-body-md-medium text-primary">{formatPrice(destination.price)}</span>
                    </div>
                    <Link to={paths.destinationDetails.replace(':id', destination.id)} className="rounded-xl bg-surface-container-lowest px-4 py-2 text-label-md text-secondary shadow-sm transition-colors hover:bg-primary-container hover:text-white">
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-surface-container-low p-10 text-center">
            <Icon name="search_off" className="text-[40px]! text-outline" />
            <h2 className="mt-2 text-headline-sm">No destinations found</h2>
            <p className="mt-1 text-body-md text-on-surface-variant">Try another search or clear the selected filters.</p>
            <button type="button" onClick={() => { setQuery(''); setAppliedQuery(''); selectCategory('All Places') }} className="mt-4 rounded-lg bg-secondary px-4 py-2 text-label-md text-white hover:bg-brand-hover dark:bg-[#0e7476]">
              Clear filters
            </button>
          </div>
        )}

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-outline-variant/50 pt-4 sm:flex-row">
          <p className="text-body-md text-on-surface-variant" aria-live="polite">
            Showing <strong className="text-on-surface">{resultStart}–{resultEnd}</strong> of <strong className="text-on-surface">{totalCount}</strong> places
          </p>
          {pageCount > 1 && (
            <nav aria-label="Destination pages" className="flex items-center gap-1.5">
              <button type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)} className="inline-flex items-center gap-1 rounded-lg bg-surface-container-low px-3 py-2 text-label-md text-on-surface transition hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-40">
                <Icon name="chevron_left" className="text-[16px]!" /> Previous
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                <button key={pageNumber} type="button" aria-current={pageNumber === page ? 'page' : undefined} onClick={() => setPage(pageNumber)} className={`flex size-9 items-center justify-center rounded-lg text-label-md ${pageNumber === page ? 'bg-primary-container text-white shadow-sm' : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'}`}>
                  {pageNumber}
                </button>
              ))}
              <button type="button" disabled={page === pageCount} onClick={() => setPage((current) => current + 1)} className="inline-flex items-center gap-1 rounded-lg bg-surface-container-low px-3 py-2 text-label-md text-on-surface transition hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-40">
                Next <Icon name="chevron_right" className="text-[16px]!" />
              </button>
            </nav>
          )}
        </div>
      </section>

      <section className="border-t border-gold/20 bg-[#ede6d6]/50 py-14 dark:bg-surface-container-low/60">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <header className="mx-auto mb-9 max-w-2xl text-center">
            <span className="mb-2 block text-label-sm uppercase tracking-[0.2em] text-gold">Curated Living</span>
            <h2 className="mb-2 text-3xl font-bold tracking-tight text-ink">Dine &amp; Stay in Style</h2>
            <p className="text-body-md text-on-surface-variant">Handpicked sanctuaries and gastronomic journeys along the timeless Nile.</p>
          </header>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stays.map((stay) => (
              <article key={stay.name} className="group flex flex-col overflow-hidden rounded-2xl border border-gold/30 bg-[#ede6d6] shadow-md transition hover:-translate-y-1 hover:shadow-xl dark:bg-surface-container-lowest">
                <div className="relative aspect-[4/5] overflow-hidden bg-surface-container">
                  <img src={stay.image} alt={stay.name} onError={(event) => { event.currentTarget.src = fallbackImage }} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 rounded-full bg-[#1e242b] px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">{stay.type}</span>
                  <span className="absolute bottom-3 right-3 rounded-full bg-[#1e242b]/85 px-2.5 py-0.5 text-xs font-bold text-gold">{stay.price}</span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div>
                    <div className="mb-1 flex items-center gap-1 text-xs font-bold text-gold">
                      <Icon name="star" className="text-[15px]! [font-variation-settings:'FILL'_1]" /><span className="text-ink">{stay.rating}</span>
                    </div>
                    <h3 className="text-lg font-bold leading-snug text-ink">{stay.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">{stay.description}</p>
                    <p className="mt-2 text-xs font-medium text-on-surface-variant">{stay.city}</p>
                  </div>
                  <button type="button" onClick={() => setSelectedStay(stay)} className="mt-auto inline-flex items-center gap-1.5 text-left text-xs font-bold text-secondary hover:text-ink">
                    View Details <Icon name="arrow_forward" className="text-[14px]!" />
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link to={paths.aroundMe} className="inline-flex items-center gap-2 rounded-xl border border-ink/20 bg-[#ede6d6] px-6 py-3 text-label-md text-ink shadow-sm transition hover:border-gold hover:bg-surface-container-lowest dark:bg-surface-container">
              Browse Dining &amp; Stays Nearby <Icon name="arrow_forward" className="text-[18px]!" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-gold/20 bg-[#faf7f0] py-14 dark:bg-background">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="mb-2 block text-label-sm uppercase tracking-[0.2em] text-gold">Intelligent Bazaar Compass</span>
            <h2 className="mb-3 text-3xl font-bold tracking-tight text-ink">Know Before You Buy</h2>
            <p className="mb-5 text-base leading-relaxed text-on-surface-variant">
              Get a helpful starting point for comparing handmade souvenirs and artisan goods with local market prices.
            </p>
            <button type="button" onClick={openPriceDemo} className="group inline-flex items-center gap-2.5 rounded-xl border border-gold/40 bg-primary-container px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-primary">
              <Icon name="photo_camera" className="text-[20px]! transition-transform group-hover:scale-110" /> Try Fair Price AI
            </button>
          </div>
          <div className="mx-auto w-full max-w-md space-y-4 rounded-2xl border border-gold bg-[#ede6d6] p-5 shadow-xl dark:bg-surface-container-lowest">
            <div className="flex items-center justify-between gap-3 border-b border-ink/10 pb-3">
              <div className="flex items-center gap-2"><Icon name="verified" className="text-[20px]! text-gold" /><span className="font-bold text-ink">Fair Price Analysis</span></div>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">Sample</span>
            </div>
            <div className="flex aspect-[16/8] items-center justify-center rounded-xl border border-gold/30 bg-surface-container-high text-on-surface-variant">
              <div className="text-center"><Icon name="photo" className="text-[36px]! text-gold" /><p className="text-xs">Example item preview</p></div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-on-surface-variant">Example detected item</p>
              <h3 className="font-bold text-ink">Handcrafted Alabaster Scarab</h3>
              <div className="flex items-center justify-between rounded-xl border border-gold/20 bg-[#faf7f0] p-3 dark:bg-surface-container-low">
                <span className="text-xs text-on-surface-variant">Illustrative price range</span>
                <span className="font-bold text-primary">450–620 EGP</span>
              </div>
              <p className="text-center text-[10px] font-bold uppercase tracking-widest text-outline">Example only — not a verified quote</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-gold/20 bg-[#ede6d6]/50 py-14 dark:bg-surface-container-low/60">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <header className="mx-auto mb-7 max-w-2xl text-center">
            <span className="mb-2 block text-label-sm uppercase tracking-[0.2em] text-gold">Live &amp; Nearby</span>
            <h2 className="mb-2 text-3xl font-bold text-ink">Explore Wonders Around You</h2>
            <p className="text-base leading-relaxed text-on-surface-variant">Find verified monuments, curated dining, and river docks wherever your journey leads.</p>
          </header>
          <div className="mb-7 flex flex-wrap items-center justify-center gap-2">
            {['Hotels', 'Restaurants', 'Attractions', 'Transport'].map((item) => (
              <button key={item} type="button" aria-pressed={activeNearby === item} onClick={() => { setActiveNearby(item); setSelectedNearby(null) }} className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${activeNearby === item ? 'border-gold/40 bg-[#1e242b] text-white dark:bg-primary-container' : 'border-ink/10 bg-[#ede6d6] text-ink hover:border-gold dark:bg-surface-container'}`}>
                {item}
              </button>
            ))}
          </div>
          <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-gold/40 bg-[#ede6d6] p-5 shadow-lg dark:bg-surface-container-lowest sm:p-6">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20 dark:opacity-15" style={{ backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
            <div className="relative z-10 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-lg border border-gold/30 bg-[#1e242b]/85 px-3 py-1.5 text-xs text-white"><Icon name="near_me" className="text-[16px]! text-gold" /> Luxor Historic Center · Demo Map</span>
              <span className="rounded-md border border-gold/30 bg-[#faf7f0]/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-ink dark:bg-surface-container/90">Nearby places</span>
            </div>
            <div className="relative z-10 my-8 flex flex-wrap items-center justify-around gap-5">
              {visibleNearby.length > 0 ? visibleNearby.map((place) => (
                <button key={place.name} type="button" onClick={() => setSelectedNearby(place.name)} className="flex flex-col items-center gap-1 rounded-lg p-2 transition hover:bg-surface-container-lowest/60 focus-visible:outline-2 focus-visible:outline-secondary">
                  <span className={`flex size-10 items-center justify-center rounded-full border-2 border-white text-white shadow-lg ${place.type === 'Restaurants' ? 'bg-secondary dark:bg-[#0e7476]' : place.type === 'Transport' ? 'bg-primary-container' : 'bg-primary-container'}`}><Icon name={place.icon} className="text-[18px]!" /></span>
                  <span className="rounded bg-[#faf7f0] px-2 py-0.5 text-[10px] font-bold text-ink shadow-sm dark:bg-surface-container">{place.name} ({place.distance})</span>
                </button>
              )) : (
                <p className="rounded-xl bg-surface-container-lowest/85 px-4 py-3 text-sm text-on-surface-variant">No {activeNearby.toLowerCase()} pins are available in this demo area.</p>
              )}
            </div>
            <div className="relative z-10 flex flex-col items-center gap-3">
              {selectedNearby && <p aria-live="polite" className="rounded-lg bg-surface-container-lowest/90 px-3 py-1.5 text-sm font-semibold text-ink">{selectedNearby} selected</p>}
              <Link to={paths.aroundMe} className="inline-flex items-center gap-2 rounded-xl border border-ink/20 bg-[#ede6d6] px-6 py-2.5 text-xs font-semibold text-ink shadow-sm transition hover:border-gold hover:bg-[#faf7f0] dark:bg-surface-container dark:hover:bg-surface-container-high">
                Explore What&apos;s Nearby <Icon name="explore" className="text-[16px]!" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-gold/20 bg-[#faf7f0] py-14 dark:bg-background">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <header className="mx-auto mb-9 max-w-2xl text-center">
            <span className="mb-2 block text-label-sm uppercase tracking-[0.2em] text-gold">24/7 Traveler Care</span>
            <h2 className="mb-2 text-3xl font-bold text-ink">Safe Travels, Trusted Support</h2>
            <p className="text-base leading-relaxed text-on-surface-variant">Quick access to emergency services and practical support while traveling in Egypt.</p>
          </header>
          <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            <a href="tel:126" className="flex items-start gap-4 rounded-2xl border border-gold/30 bg-[#ede6d6] p-6 shadow-md transition hover:shadow-lg dark:bg-surface-container-lowest">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-container text-white shadow-sm"><Icon name="local_police" className="text-[24px]!" /></span>
              <span className="flex flex-col gap-1"><strong className="text-ink">Tourist Police</strong><span className="text-lg font-bold text-primary">Call 126</span><span className="text-xs text-on-surface-variant">Tourist assistance in Egypt</span></span>
            </a>
            <a href="tel:123" className="flex items-start gap-4 rounded-2xl border border-gold/30 bg-[#ede6d6] p-6 shadow-md transition hover:shadow-lg dark:bg-surface-container-lowest">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-container text-white shadow-sm"><Icon name="medical_services" className="text-[24px]!" /></span>
              <span className="flex flex-col gap-1"><strong className="text-ink">Medical Ambulance</strong><span className="text-lg font-bold text-primary">Call 123</span><span className="text-xs text-on-surface-variant">Emergency medical response</span></span>
            </a>
            <div className="flex items-start gap-4 rounded-2xl border border-gold/30 bg-[#ede6d6] p-6 shadow-md dark:bg-surface-container-lowest">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-container text-white shadow-sm"><Icon name="shield" className="text-[24px]!" /></span>
              <div className="flex flex-col gap-1"><strong className="text-ink">Lost Passport / Embassy</strong><span className="text-sm font-bold text-secondary">Contact your embassy</span><span className="text-xs text-on-surface-variant">Use your embassy’s official contact details for assistance.</span></div>
            </div>
          </div>
          <div className="text-center">
            <a href="tel:126" className="inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-primary-container px-8 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-primary">
              <Icon name="support_agent" className="text-[18px]!" /> Get Help Now
            </a>
          </div>
        </div>
      </section>

      {selectedStay && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedStay(null) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="destination-detail-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface-container-lowest shadow-2xl">
            <div className="relative">
              <img src={selectedStay.image} alt="" onError={(event) => { event.currentTarget.src = fallbackImage }} className="h-52 w-full object-cover" />
              <button type="button" aria-label="Close details" onClick={() => setSelectedStay(null)} className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-surface-container-lowest/90 text-ink shadow hover:bg-surface-container-lowest"><Icon name="close" /></button>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <p className="text-label-sm uppercase tracking-wider text-secondary">{selectedStay.city} · {selectedStay.type}</p>
                <h2 id="destination-detail-title" className="mt-1 text-headline-md">{selectedStay.name}</h2>
              </div>
              <p className="text-sm leading-relaxed text-on-surface-variant">{selectedStay.description}</p>
              <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                <button type="button" onClick={() => setSelectedStay(null)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-sand">Close</button>
                <Link to={paths.journey} className="rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover dark:bg-[#0e7476]">Plan a Journey</Link>
              </div>
            </div>
          </section>
        </div>
      )}

      {showPriceDemo && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowPriceDemo(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="fair-price-title" className="w-full max-w-lg rounded-2xl border border-border bg-surface-container-lowest p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div><p className="text-label-sm uppercase tracking-wider text-gold">Fair Price AI</p><h2 id="fair-price-title" className="mt-1 text-headline-md">Check an item</h2></div>
              <button type="button" aria-label="Close fair price demo" onClick={() => setShowPriceDemo(false)} className="flex size-9 items-center justify-center rounded-full text-muted hover:bg-sand"><Icon name="close" /></button>
            </div>
            <p className="mb-4 text-sm leading-relaxed text-on-surface-variant">Choose a photo to preview the flow. Live image analysis and verified market pricing are not connected in this demo.</p>
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-outline-variant bg-surface-container-low p-6 text-center hover:border-secondary">
              <Icon name="upload_file" className="text-[30px]! text-secondary" />
              <span className="text-sm font-semibold">{pricePhoto ? pricePhoto.name : 'Choose an item photo'}</span>
              <span className="text-xs text-on-surface-variant">JPEG, PNG, or WebP</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { setPricePhoto(event.target.files?.[0] ?? null); setPriceMessage('') }} />
            </label>
            {priceMessage && <p role="status" className="mt-3 rounded-lg bg-surface-container-low p-3 text-sm text-on-surface-variant">{priceMessage}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowPriceDemo(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-sand">Cancel</button>
              <button type="button" disabled={!pricePhoto} onClick={() => setPriceMessage(`Photo “${pricePhoto?.name}” is ready. Live price analysis is not available in this demo.`)} className="rounded-lg bg-primary-container px-4 py-2 text-sm font-semibold text-white hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50">Preview Analysis</button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
