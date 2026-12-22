import { useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import philaeImage from '@/features/favorites/assets/philae.jpg'
import { paths } from '@/routes/paths'

const egyptImages = {
  pyramids: 'https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1200&q=80',
  pyramidsSunset: 'https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1200&q=80',
  cairoMosques: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=1200&q=80',
  cuisine: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80',
  meal: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
}

const etiquette = [
  {
    icon: 'emoji_food_beverage',
    title: 'Egyptian Hospitality',
    description: 'Guests are warmly welcomed with mint tea or hibiscus. Accepting politely—or placing a hand over your heart—shows respect.',
  },
  {
    icon: 'handshake',
    title: 'Social Customs',
    description: 'Greet with a smile and use your right hand when passing items or dining. Friendly bargaining is common in traditional souks.',
  },
  {
    icon: 'mosque',
    title: 'Religious Etiquette',
    description: 'Dress modestly, covering shoulders and knees in mosques and churches. Remove shoes in prayer halls and keep voices low.',
  },
  {
    icon: 'photo_camera',
    title: 'Photography Etiquette',
    description: 'Ask permission before photographing people. Flash and tripods may be restricted inside tombs and museums.',
  },
]

const experiences = [
  {
    image: egyptImages.cuisine,
    alt: 'A colorful meal served with vegetables and herbs',
    category: 'Cuisine · National Dish',
    title: 'Koshari',
    description: 'Rice, lentils, and pasta topped with spiced tomato sauce and crispy onions.',
  },
  {
    image: egyptImages.meal,
    alt: 'A selection of plated dishes with fresh herbs and vegetables',
    category: 'Cuisine · Morning Staple',
    title: 'Ful & Taameya',
    description: 'Slow-simmered fava beans and herb-packed green falafel with warm baladi bread.',
  },
  {
    image: egyptImages.cairoMosques,
    alt: 'Historic mosques and rooftops in Cairo',
    category: 'Experience · Cairo',
    title: 'Islamic Cairo',
    description: 'Explore historic mosques and the nearby stalls and cafés of Khan El Khalili.',
  },
  {
    image: philaeImage,
    alt: 'Philae Temple on an island in the Nile at Aswan',
    category: 'Experience · Aswan',
    title: 'Felucca Sail on the Nile',
    description: 'Take a quiet sail around Aswan’s islands and discover the Nile from the water.',
  },
]

const heritage = [
  {
    image: egyptImages.pyramidsSunset,
    alt: 'Pyramids on the Giza Plateau at sunset',
    location: 'Giza · Ancient Monument',
    title: 'Pyramids of Giza',
    rating: '4.9',
  },
  {
    image: egyptImages.cairoMosques,
    alt: 'Historic mosques and rooftops in Cairo',
    location: 'Cairo · Historic District',
    title: 'Historic Cairo Mosques',
    rating: '4.8',
  },
  {
    image: philaeImage,
    alt: 'Philae Temple surrounded by Nile waters in Aswan',
    location: 'Aswan · Island Temple',
    title: 'Philae Temple',
    rating: '4.9',
  },
]

export function CulturePage() {
  const [isSaved, setIsSaved] = useState(false)

  return (
    <div className="space-y-7">
      <PageBackground />

      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-7">
        <section aria-labelledby="culture-page-title" className="flex flex-col gap-4">
          <Link to={paths.home} className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-hover">
            <Icon name="arrow_back" className="text-[18px]!" />
            Back to Voyara
          </Link>

          <div className="grid h-auto grid-cols-1 gap-3 overflow-hidden rounded-xl border border-border bg-surface-container-lowest shadow-sm md:h-[400px] md:grid-cols-12">
            <div className="group relative h-[260px] overflow-hidden bg-surface-container md:col-span-8 md:h-full">
              <img
                src={egyptImages.pyramids}
                alt="The Great Pyramid of Giza in the Egyptian desert"
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-surface-container-lowest/95 px-3 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur-sm">
                <Icon name="photo_camera" className="text-[15px]! text-brand" />
                Giza Plateau
              </span>
            </div>
            <div className="grid h-[160px] grid-cols-2 gap-3 md:col-span-4 md:h-full md:grid-cols-1">
              <div className="group relative overflow-hidden bg-surface-container">
                <img
                  src={philaeImage}
                  alt="Temple columns on Philae Island in Aswan"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-2.5 left-2.5 hidden rounded-full bg-surface-container-lowest/95 px-2.5 py-0.5 text-xs font-semibold text-ink shadow-sm backdrop-blur-sm sm:inline-flex">
                  Island Temples
                </span>
              </div>
              <div className="group relative overflow-hidden bg-surface-container">
                <img
                  src={egyptImages.pyramidsSunset}
                  alt="Pyramids on the Giza Plateau in the evening light"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-2.5 left-2.5 hidden rounded-full bg-surface-container-lowest/95 px-2.5 py-0.5 text-xs font-semibold text-ink shadow-sm backdrop-blur-sm sm:inline-flex">
                  Desert Heritage
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-1 md:flex-row md:items-end md:justify-between">
            <div className="flex max-w-2xl flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                  <Icon name="public" className="text-[14px]!" />
                  Travel Guide
                </span>
                <span className="text-xs font-medium text-muted">·</span>
                <span className="flex items-center gap-1 text-xs font-semibold text-ink">
                  <Icon name="auto_awesome" className="text-[15px]! text-gold" />
                  Egyptian Cultural Identity
                </span>
              </div>
              <h1 id="culture-page-title" className="text-balance text-headline-lg-mobile text-ink md:text-headline-xl">
                Egyptian Culture &amp; Customs
              </h1>
              <p className="text-pretty text-sm leading-relaxed text-muted md:text-base">
                Discover the hospitality, traditions, cuisine, and everyday etiquette that connect Egypt’s ancient heritage with modern life.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                aria-pressed={isSaved}
                onClick={() => setIsSaved((saved) => !saved)}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface-container-lowest px-4 text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <Icon name={isSaved ? 'bookmark' : 'bookmark_border'} className="text-[18px]! text-brand" />
                {isSaved ? 'Saved' : 'Save Guide'}
              </button>
              <Link
                to={paths.journey}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand dark:bg-[#0e7476]"
              >
                <Icon name="add" className="text-[18px]!" />
                Plan Cultural Trip
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="culture-overview-title" className="overflow-hidden rounded-xl border border-border bg-surface-container-lowest shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="relative min-h-[220px] overflow-hidden bg-surface-container md:col-span-5">
              <img
                src={egyptImages.cairoMosques}
                alt="Historic mosque architecture in Cairo"
                className="absolute inset-0 size-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="flex flex-col justify-center gap-3 p-6 md:col-span-7">
              <div className="flex items-center gap-2">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gold/20 text-ink">
                  <Icon name="diversity_3" className="text-[18px]! text-gold" />
                </span>
                <h2 id="culture-overview-title" className="text-headline-sm">Egyptian Culture</h2>
              </div>
              <p className="text-sm leading-relaxed text-muted">
                Shaped by thousands of years along the Nile, Egypt blends Pharaonic, Coptic, Islamic, Nubian, and Mediterranean influences into a warm, community-centered way of life.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="rounded-full border border-border bg-sand px-3 py-1 text-xs font-semibold text-ink">Ahlan wa Sahlan (Warm Welcome)</span>
                <span className="rounded-full border border-border bg-sand px-3 py-1 text-xs font-semibold text-ink">Rich Regional Diversity</span>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="etiquette-title" className="flex flex-col gap-4">
          <div>
            <h2 id="etiquette-title" className="text-headline-sm">Traditions &amp; Etiquette</h2>
            <p className="mt-0.5 text-sm text-muted">Four everyday essentials to help you navigate local customs with confidence.</p>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {etiquette.map((item, index) => (
              <article key={item.title} className="flex flex-col gap-2.5 rounded-xl border border-border bg-surface-container-lowest p-5 shadow-sm">
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${index % 2 === 0 ? 'bg-brand/10 text-brand' : 'bg-gold/20 text-gold'}`}>
                  <Icon name={item.icon} className="text-[20px]!" />
                </span>
                <h3 className="text-base font-bold text-ink">{item.title}</h3>
                <p className="text-xs leading-relaxed text-muted">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="experiences-title" className="flex flex-col gap-4">
          <div>
            <h2 id="experiences-title" className="text-headline-sm">Egyptian Food &amp; Experiences</h2>
            <p className="mt-0.5 text-sm text-muted">Iconic flavors and authentic cultural moments across Egypt.</p>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {experiences.map((item) => (
              <article key={item.title} className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface-container-lowest shadow-sm transition-shadow hover:shadow-md">
                <div className="group h-40 w-full overflow-hidden bg-surface-container">
                  <img src={item.image} alt={item.alt} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                </div>
                <div className="flex flex-1 flex-col gap-1 p-4">
                  <span className="text-xs font-semibold text-brand">{item.category}</span>
                  <h3 className="text-base font-bold text-ink">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-muted">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="heritage-title" className="flex flex-col gap-4">
          <div>
            <h2 id="heritage-title" className="text-headline-sm">Explore Egyptian Heritage</h2>
            <p className="mt-0.5 text-sm text-muted">A few remarkable places celebrating Egypt’s timeless culture.</p>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
            {heritage.map((place) => (
              <article key={place.title} className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface-container-lowest shadow-sm transition-shadow hover:shadow-md">
                <div className="group relative h-44 w-full overflow-hidden bg-surface-container">
                  <img src={place.image} alt={place.alt} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  <span className="absolute right-3 top-3 rounded-full bg-surface-container-lowest/95 px-2.5 py-0.5 text-xs font-bold text-brand shadow-sm backdrop-blur-sm">Open Now</span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-muted">{place.location}</span>
                    <h3 className="text-base font-bold text-ink">{place.title}</h3>
                    <div className="flex items-center gap-1.5 text-sm text-ink">
                      <Icon name="star" className="text-[16px]! text-gold" />
                      <span className="font-bold">{place.rating}</span>
                      <span className="text-muted">·</span>
                      <span className="text-muted">From 450 EGP</span>
                    </div>
                  </div>
                  <Link to={paths.journey} className="flex h-9 w-full items-center justify-center rounded-lg border border-border bg-sand text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white">
                    Plan a Visit
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
