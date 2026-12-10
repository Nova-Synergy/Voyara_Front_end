export type Country = {
  id: string
  nameEn: string
  nameAr: string
  isoCode: string
  region: string
  cityCount: number
  isActive: boolean
}

export type City = {
  id: string
  nameEn: string
  nameAr: string
  countryCode: string
  countryName: string
  region: string
  governorate: string
  latitude: number
  longitude: number
  destinationCount: number
  isActive: boolean
}

export type Category = {
  id: string
  nameEn: string
  nameAr: string
  group: string
  destinationCount: number
  isActive: boolean
}

export const seedCountries: Country[] = [
  { id: 'EGY', nameEn: 'Egypt', nameAr: 'مصر', isoCode: 'EG', region: 'North Africa', cityCount: 12, isActive: true },
]

export const seedCities: City[] = [
  { id: 'EGY-CAI', nameEn: 'Cairo', nameAr: 'القاهرة', countryCode: 'EGY', countryName: 'Egypt', region: 'Greater Cairo', governorate: 'Cairo Governorate', latitude: 30.0444, longitude: 31.2357, destinationCount: 142, isActive: true },
  { id: 'EGY-LXR', nameEn: 'Luxor', nameAr: 'الأقصر', countryCode: 'EGY', countryName: 'Egypt', region: 'Upper Egypt', governorate: 'Luxor Governorate', latitude: 25.6872, longitude: 32.6396, destinationCount: 64, isActive: true },
  { id: 'EGY-ASW', nameEn: 'Aswan', nameAr: 'أسوان', countryCode: 'EGY', countryName: 'Egypt', region: 'Upper Egypt', governorate: 'Aswan Governorate', latitude: 24.0889, longitude: 32.8998, destinationCount: 48, isActive: true },
  { id: 'EGY-ALY', nameEn: 'Alexandria', nameAr: 'الإسكندرية', countryCode: 'EGY', countryName: 'Egypt', region: 'Mediterranean Coast', governorate: 'Alexandria Governorate', latitude: 31.2001, longitude: 29.9187, destinationCount: 53, isActive: true },
  { id: 'EGY-GIZ', nameEn: 'Giza', nameAr: 'الجيزة', countryCode: 'EGY', countryName: 'Egypt', region: 'Greater Cairo', governorate: 'Giza Governorate', latitude: 30.0131, longitude: 31.2089, destinationCount: 38, isActive: true },
  { id: 'EGY-SSH', nameEn: 'Sharm El Sheikh', nameAr: 'شرم الشيخ', countryCode: 'EGY', countryName: 'Egypt', region: 'South Sinai', governorate: 'South Sinai Governorate', latitude: 27.9158, longitude: 34.3299, destinationCount: 71, isActive: true },
  { id: 'EGY-HRG', nameEn: 'Hurghada', nameAr: 'الغردقة', countryCode: 'EGY', countryName: 'Egypt', region: 'Red Sea Coast', governorate: 'Red Sea Governorate', latitude: 27.2579, longitude: 33.8116, destinationCount: 62, isActive: false },
  { id: 'EGY-DHT', nameEn: 'Dahab', nameAr: 'دهب', countryCode: 'EGY', countryName: 'Egypt', region: 'South Sinai', governorate: 'South Sinai Governorate', latitude: 28.5091, longitude: 34.5136, destinationCount: 29, isActive: true },
  { id: 'EGY-SIW', nameEn: 'Siwa', nameAr: 'سيوة', countryCode: 'EGY', countryName: 'Egypt', region: 'Western Desert', governorate: 'Matrouh Governorate', latitude: 29.2032, longitude: 25.5195, destinationCount: 18, isActive: true },
  { id: 'EGY-MRH', nameEn: 'Marsa Alam', nameAr: 'مرسى علم', countryCode: 'EGY', countryName: 'Egypt', region: 'Red Sea Coast', governorate: 'Red Sea Governorate', latitude: 25.0676, longitude: 34.879, destinationCount: 16, isActive: true },
  { id: 'EGY-ASU', nameEn: 'Asyut', nameAr: 'أسيوط', countryCode: 'EGY', countryName: 'Egypt', region: 'Middle Egypt', governorate: 'Asyut Governorate', latitude: 27.1809, longitude: 31.1837, destinationCount: 11, isActive: true },
  { id: 'EGY-PTA', nameEn: 'Port Said', nameAr: 'بورسعيد', countryCode: 'EGY', countryName: 'Egypt', region: 'Suez Canal', governorate: 'Port Said Governorate', latitude: 31.2653, longitude: 32.3019, destinationCount: 9, isActive: true },
]
export const seedCategories: Category[] = [
  { id: 'CAT-HIS', nameEn: 'Historical Sites', nameAr: 'المواقع التاريخية', group: 'Heritage', destinationCount: 42, isActive: true },
  { id: 'CAT-MUS', nameEn: 'Museums', nameAr: 'المتاحف', group: 'Heritage', destinationCount: 17, isActive: true },
  { id: 'CAT-NAT', nameEn: 'Nature', nameAr: 'الطبيعة', group: 'Outdoors', destinationCount: 28, isActive: true },
  { id: 'CAT-CUL', nameEn: 'Culture', nameAr: 'الثقافة', group: 'Living heritage', destinationCount: 21, isActive: true },
  { id: 'CAT-MKT', nameEn: 'Markets', nameAr: 'الأسواق', group: 'Living heritage', destinationCount: 12, isActive: true },
  { id: 'CAT-DIN', nameEn: 'Dining', nameAr: 'المطاعم', group: 'Hospitality', destinationCount: 36, isActive: true },
  { id: 'CAT-STY', nameEn: 'Stays', nameAr: 'الإقامة', group: 'Hospitality', destinationCount: 24, isActive: true },
  { id: 'CAT-BCH', nameEn: 'Beaches', nameAr: 'الشواطئ', group: 'Outdoors', destinationCount: 19, isActive: true },
  { id: 'CAT-DST', nameEn: 'Deserts', nameAr: 'الصحاري', group: 'Outdoors', destinationCount: 14, isActive: true },
  { id: 'CAT-TMP', nameEn: 'Temples', nameAr: 'المعابد', group: 'Heritage', destinationCount: 31, isActive: true },
  { id: 'CAT-TMB', nameEn: 'Tombs', nameAr: 'المقابر', group: 'Heritage', destinationCount: 16, isActive: true },
  { id: 'CAT-MOS', nameEn: 'Mosques', nameAr: 'المساجد', group: 'Heritage', destinationCount: 22, isActive: true },
  { id: 'CAT-CHR', nameEn: 'Churches', nameAr: 'الكنائس', group: 'Heritage', destinationCount: 11, isActive: true },
  { id: 'CAT-WTR', nameEn: 'Waterways', nameAr: 'الممرات المائية', group: 'Outdoors', destinationCount: 15, isActive: true },
  { id: 'CAT-ART', nameEn: 'Artisan Districts', nameAr: 'الأحياء الحرفية', group: 'Living heritage', destinationCount: 9, isActive: true },
  { id: 'CAT-NGT', nameEn: 'Nightlife', nameAr: 'الحياة الليلية', group: 'Hospitality', destinationCount: 8, isActive: false },
  { id: 'CAT-FAM', nameEn: 'Family', nameAr: 'عائلي', group: 'Experiences', destinationCount: 18, isActive: true },
  { id: 'CAT-ADV', nameEn: 'Adventure', nameAr: 'المغامرة', group: 'Experiences', destinationCount: 13, isActive: true },
]

export function cloneTaxonomy<T>(value: T): T {
  return structuredClone(value)
}

export function nextTaxonomyId(prefix: string, ids: string[]) {
  const used = new Set(ids)
  let n = ids.length + 1
  let id = `${prefix}-${String(n).padStart(3, '0')}`
  while (used.has(id)) {
    n += 1
    id = `${prefix}-${String(n).padStart(3, '0')}`
  }
  return id
}

export function parseCoordinates(value: string) {
  const match = value.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/)
  if (!match) return null
  const latitude = Number(match[1])
  const longitude = Number(match[2])
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null
  return { latitude, longitude }
}

export function formatCoordinates(latitude: number, longitude: number) {
  return `${latitude}, ${longitude}`
}

