/**
 * Sample data used while VITE_USE_MOCKS=true. It is shared by the public pages and the admin page,
 * so approving a guide in the admin console makes it show up in the Find a Guide list.
 * Delete this folder when the backend is connected.
 */
import { toIsoDate } from '@/lib/date'
import type { AdminGuide, AvailabilityDay, ChatMessage, GuideRequest, GuideReview } from '../types'

const doc = (id: string, name: string, verified = true) => ({ id, name, verified, url: null })
const standardDocs = (syndicateNo: string) => [
  doc('syndicate', `Ministry Syndicate ID (EGTGS ${syndicateNo})`),
  doc('clearance', 'Commercial Security Clearance'),
  doc('languages', 'Language Proficiency Diplomas'),
]

function guide(g: Partial<AdminGuide> & Pick<AdminGuide, 'id' | 'name' | 'title' | 'category' | 'licenseNo' | 'city' | 'area' | 'bio' | 'languages' | 'rate'>): AdminGuide {
  return {
    specialties: [],
    rating: 4.8,
    reviewCount: 40,
    yearsExperience: 5,
    toursCount: 120,
    responseRate: 96,
    rateHours: 4,
    availableToday: false,
    avatarUrl: null,
    status: 'approved',
    documents: standardDocs(g.licenseNo?.split('-')[1] ?? ''),
    incidentNote: null,
    statusReason: null,
    ...g,
  }
}

export const guideStore: AdminGuide[] = [
  guide({
    id: 'tarek-mansour', name: 'Tarek Mansour', title: 'Senior Egyptologist & Historian', category: 'guide', licenseNo: 'LX-4482',
    city: 'luxor', area: 'East & West Bank, Karnak',
    bio: 'Born and raised on the East Bank of Luxor, Tarek studied Egyptology and Classical Archaeology at Cairo University. His private walking tours avoid the rush hours and reach the hidden courtyards of Karnak and the quiet chambers of the Valley of the Kings.',
    specialties: ['Ancient Egyptian History', 'Valley of the Kings', 'Karnak Temple Inscriptions', 'Nile Felucca Excursions', 'Hieroglyphic Translation'],
    languages: [{ code: 'en', level: 'fluent' }, { code: 'ar', level: 'native' }, { code: 'de', level: 'conversational' }],
    rating: 4.98, reviewCount: 124, yearsExperience: 8, toursCount: 284, responseRate: 100, rate: 950, availableToday: true,
    incidentNote: 'One minor schedule change inquiry in October, resolved with the traveler.',
  }),
  guide({
    id: 'nour-el-din', name: 'Nour El-Din', title: 'Historic Cairo Specialist', category: 'guide', licenseNo: 'CR-8109',
    city: 'cairo', area: 'Historic Cairo, Old Citadel',
    bio: "Master's degree in Islamic Art and Architecture and former docent at the Museum of Islamic Art. Nour guides small groups through the mosques, madrasas and Coptic churches of old Cairo.",
    specialties: ['Islamic Architecture', 'Coptic Heritage', 'Old Cairo Walks'],
    languages: [{ code: 'en', level: 'fluent' }, { code: 'fr', level: 'fluent' }, { code: 'ar', level: 'native' }],
    rating: 5, reviewCount: 98, yearsExperience: 6, toursCount: 312, responseRate: 98, rate: 1100, availableToday: true,
  }),
  guide({
    id: 'amr-hassan', name: 'Amr Hassan', title: 'Desert Trek Leader', category: 'guide', licenseNo: 'GZ-5501',
    city: 'cairo', area: 'Giza Plateau, Saqqara',
    bio: 'Leads camel and 4x4 treks around the Giza plateau and the Saqqara desert quadrant.',
    specialties: ['Desert Treks', 'Camel Rides'],
    languages: [{ code: 'ar', level: 'native' }, { code: 'en', level: 'fluent' }],
    rating: 3.72, reviewCount: 18, yearsExperience: 2, toursCount: 44, responseRate: 71, rate: 600,
    status: 'suspended', statusReason: 'Two verified safety complaints about unlicensed vehicles.',
    incidentNote: 'Suspended after two safety complaints in the same month.',
  }),
  guide({
    id: 'salma-farouk', name: 'Salma Farouk', title: 'Nubian Culture Host', category: 'guide', licenseNo: 'AS-3317',
    city: 'aswan', area: 'Nubian Villages, Elephantine Island',
    bio: 'A Nubian storyteller who hosts visitors in her family village, with music, henna and a home-cooked meal on the Nile.',
    specialties: ['Nubian Heritage', 'Village Visits', 'Nile Felucca Excursions'],
    languages: [{ code: 'ar', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'es', level: 'conversational' }],
    rating: 4.93, reviewCount: 76, yearsExperience: 7, toursCount: 201, responseRate: 99, rate: 850, availableToday: true,
  }),
  guide({
    id: 'omar-fathy', name: 'Omar Fathy', title: 'Licensed Desert Driver', category: 'driver', licenseNo: 'AX-2204',
    city: 'alexandria', area: 'Alexandria & North Coast',
    bio: 'Air-conditioned private car with a licensed driver for day trips between Alexandria, El Alamein and Rosetta.',
    specialties: ['Airport Transfers', 'Day Trips'],
    languages: [{ code: 'ar', level: 'native' }, { code: 'en', level: 'conversational' }],
    rating: 4.71, reviewCount: 53, yearsExperience: 10, toursCount: 640, responseRate: 92, rate: 700, rateHours: 8,
  }),
  guide({
    id: 'laila-saad', name: 'Laila Saad', title: 'Arabic-French-English Translator', category: 'translator', licenseNo: 'CR-9120',
    city: 'cairo', area: 'Greater Cairo',
    bio: 'Certified translator who joins you at markets, clinics and negotiations so nothing is lost in translation.',
    specialties: ['Market Negotiation', 'Medical Escort'],
    languages: [{ code: 'ar', level: 'native' }, { code: 'fr', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'it', level: 'conversational' }],
    rating: 4.88, reviewCount: 61, yearsExperience: 9, toursCount: 175, responseRate: 97, rate: 500, rateHours: 3, availableToday: true,
  }),
  guide({
    id: 'youssef-kamel', name: 'Youssef Kamel', title: 'Travel Photographer', category: 'photographer', licenseNo: 'LX-6650',
    city: 'luxor', area: 'Luxor & Hot-air balloon sunrise',
    bio: 'Golden-hour photo walks across Luxor temples, with edited galleries delivered within 48 hours.',
    specialties: ['Golden Hour Portraits', 'Temple Photography'],
    languages: [{ code: 'ar', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'de', level: 'fluent' }],
    rating: 4.85, reviewCount: 47, yearsExperience: 6, toursCount: 133, responseRate: 94, rate: 1600, rateHours: 3,
  }),
  guide({
    id: 'mona-adel', name: 'Mona Adel', title: 'Red Sea Diving & Snorkel Host', category: 'assistant', licenseNo: 'RS-1840',
    city: 'hurghada', area: 'Hurghada, Sinai',
    bio: 'Local assistant for reef trips, hotel check-ins and family-friendly days along the Red Sea coast.',
    specialties: ['Reef Trips', 'Family Days'],
    languages: [{ code: 'ar', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'it', level: 'fluent' }],
    rating: 4.62, reviewCount: 29, yearsExperience: 4, toursCount: 88, responseRate: 90, rate: 780,
  }),
  guide({
    id: 'hany-zaki', name: 'Hany Zaki', title: 'Pharaonic Sites Guide', category: 'guide', licenseNo: 'AS-4011',
    city: 'aswan', area: 'Philae, Abu Simbel',
    bio: 'Walks visitors through Philae, Kalabsha and the Abu Simbel complex with a focus on the Ptolemaic period.',
    specialties: ['Philae Temple', 'Abu Simbel', 'Ptolemaic History'],
    languages: [{ code: 'ar', level: 'native' }, { code: 'en', level: 'fluent' }],
    rating: 4.79, reviewCount: 66, yearsExperience: 11, toursCount: 390, responseRate: 95, rate: 1300, availableToday: true,
  }),
  guide({
    id: 'dina-mostafa', name: 'Dina Mostafa', title: 'Food & Markets Local Host', category: 'assistant', licenseNo: 'CR-7733',
    city: 'cairo', area: 'Khan el-Khalili, Zamalek',
    bio: 'Takes small groups through street-food stalls and family bakeries, explaining the dishes and fair prices.',
    specialties: ['Street Food', 'Fair Prices'],
    languages: [{ code: 'ar', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'es', level: 'fluent' }],
    rating: 4.9, reviewCount: 84, yearsExperience: 5, toursCount: 220, responseRate: 99, rate: 650, rateHours: 3,
  }),
  guide({
    id: 'karim-nabil', name: 'Karim Nabil', title: 'Egyptologist (pending audit)', category: 'guide', licenseNo: 'LX-7005',
    city: 'luxor', area: 'West Bank',
    bio: 'Recent graduate applying to guide the West Bank necropolis.',
    specialties: ['Tombs of the Nobles'],
    languages: [{ code: 'ar', level: 'native' }, { code: 'en', level: 'fluent' }],
    rating: 0, reviewCount: 0, yearsExperience: 1, toursCount: 0, responseRate: 0, rate: 700,
    status: 'pending',
    documents: [doc('syndicate', 'Ministry Syndicate ID (EGTGS 7005)', false), doc('clearance', 'Commercial Security Clearance', false), doc('languages', 'Language Proficiency Diplomas')],
  }),
  guide({
    id: 'rania-gad', name: 'Rania Gad', title: 'Translator (pending audit)', category: 'translator', licenseNo: 'CR-9402',
    city: 'cairo', area: 'Greater Cairo',
    bio: 'German and Arabic translator applying to join the registry.',
    specialties: ['Business Meetings'],
    languages: [{ code: 'ar', level: 'native' }, { code: 'de', level: 'native' }, { code: 'en', level: 'fluent' }],
    rating: 0, reviewCount: 0, yearsExperience: 3, toursCount: 0, responseRate: 0, rate: 550, rateHours: 3,
    status: 'pending',
    documents: [doc('syndicate', 'Ministry Syndicate ID (EGTGS 9402)'), doc('clearance', 'Commercial Security Clearance', false), doc('languages', 'Language Proficiency Diplomas', false)],
  }),
]

const reviewTexts = [
  'Incredible depth of knowledge. Made everything come alive and kept us away from the crowds.',
  'Punctual, friendly, and expert at timing the visit. Would book again without hesitation.',
  'Fair price, no pressure to shop, and great stories. Exactly what we hoped for.',
]
const reviewers = ['Elena R.', 'Marcus S.', 'Aiko T.']

export function sampleReviews(guideId: string): GuideReview[] {
  const offset = guideId.length % 3
  return [0, 1].map((index) => ({
    id: `${guideId}-review-${index}`,
    author: reviewers[(index + offset) % 3],
    tripDate: ['2026-09-12', '2026-10-18'][index],
    rating: 5,
    text: reviewTexts[(index + offset) % 3],
  }))
}

export function sampleAvailability(guideId: string): AvailabilityDay[] {
  const states = ['available', 'partial', 'booked', 'available'] as const
  const seed = guideId.length % 4
  return states.map((_, index) => {
    const date = new Date()
    date.setDate(date.getDate() + index + 1)
    return { date: toIsoDate(date), state: states[(index + seed) % 4] }
  })
}

const daysFromNow = (days: number, hour: number, minute = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

export const requestStore: GuideRequest[] = [
  {
    id: 'request-1', guideId: 'tarek-mansour', guideName: 'Tarek Mansour', guideTitle: 'Senior Egyptologist & Historian', guideLicenseNo: 'LX-4482', guideAvatarUrl: null,
    tripId: 'luxor-nile-odyssey', tourTitle: 'Karnak Temple Sunset Walk', startsAt: daysFromNow(3, 16, 30), meetingPoint: 'Ramses II Forecourt, Karnak Temple',
    groupSize: 2, note: 'We would love to see the Avenue of Sphinxes at sunset.', status: 'accepted', createdAt: daysFromNow(-1, 9, 0),
  },
]

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

/** Conversations by guide id */
export const messageStore: Record<string, ChatMessage[]> = {
  'tarek-mansour': [
    { id: 'm1', sender: 'guide', text: 'Marhaban! Looking forward to guiding you through Karnak. The light across the Avenue of Sphinxes will be perfect.', createdAt: minutesAgo(95) },
    { id: 'm2', sender: 'me', text: "Hello Tarek! We're excited. We'll arrive by taxi along the Corniche. Where should we look for you near the entrance?", createdAt: minutesAgo(92) },
    { id: 'm3', sender: 'guide', text: 'I will be waiting beside the Ramses II colossus courtyard holding a VOYARA badge. Please bring hats and water, it will be about 31°C.', createdAt: minutesAgo(90) },
  ],
}
