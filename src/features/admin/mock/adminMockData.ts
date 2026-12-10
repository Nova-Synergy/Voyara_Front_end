import type { AdminNotification } from '../types'
export type UserRole = 'Traveler' | 'Guide' | 'Admin'
export type UserStatus = 'Active' | 'Suspended' | 'Pending'
export type DestinationStatus = 'Published' | 'Draft' | 'Review'

export type AdminUser = { id: string; name: string; email: string; role: UserRole; status: UserStatus; joined: string; initials: string }
export type Destination = { id: string; name: string; city: string; category: string; status: DestinationStatus; rating: number; updated: string; image: string }

export const initialUsers: AdminUser[] = [
  { id: 'USR-1042', name: 'Mariam Hassan', email: 'mariam.hassan@example.com', role: 'Traveler', status: 'Active', joined: '12 Dec 2026', initials: 'MH' },
  { id: 'USR-1041', name: 'Omar Adel', email: 'omar.adel@example.com', role: 'Guide', status: 'Active', joined: '11 Dec 2026', initials: 'OA' },
  { id: 'USR-1040', name: 'Sofia Martinez', email: 'sofia.m@example.com', role: 'Traveler', status: 'Pending', joined: '10 Dec 2026', initials: 'SM' },
  { id: 'USR-1039', name: 'Youssef Nabil', email: 'youssef.n@example.com', role: 'Admin', status: 'Active', joined: '09 Dec 2026', initials: 'YN' },
  { id: 'USR-1038', name: 'Lina Ibrahim', email: 'lina.ibrahim@example.com', role: 'Traveler', status: 'Suspended', joined: '08 Dec 2026', initials: 'LI' },
  { id: 'USR-1037', name: 'Ahmed Fawzy', email: 'ahmed.f@example.com', role: 'Guide', status: 'Active', joined: '07 Dec 2026', initials: 'AF' },
  { id: 'USR-1036', name: 'Nora Wilson', email: 'nora.w@example.com', role: 'Traveler', status: 'Active', joined: '06 Dec 2026', initials: 'NW' },
]

export const initialDestinations: Destination[] = [
  { id: 'DST-201', name: 'The Grand Egyptian Museum', city: 'Giza', category: 'Museums', status: 'Published', rating: 4.9, updated: 'Today, 10:24', image: '🏛️' },
  { id: 'DST-202', name: 'Karnak Temple Complex', city: 'Luxor', category: 'Historical Sites', status: 'Published', rating: 4.8, updated: 'Yesterday', image: '☀️' },
  { id: 'DST-203', name: 'Nubian Village', city: 'Aswan', category: 'Culture', status: 'Review', rating: 4.7, updated: '08 Dec 2026', image: '⛵' },
  { id: 'DST-204', name: 'Siwa Salt Lakes', city: 'Siwa', category: 'Nature', status: 'Draft', rating: 4.6, updated: '06 Dec 2026', image: '🌊' },
  { id: 'DST-205', name: 'Khan el-Khalili', city: 'Cairo', category: 'Markets', status: 'Published', rating: 4.5, updated: '04 Dec 2026', image: '🧿' },
  { id: 'DST-206', name: 'White Desert', city: 'Farafra', category: 'Nature', status: 'Published', rating: 4.9, updated: '02 Dec 2026', image: '🏜️' },
  { id: 'DST-207', name: 'Citadel of Saladin', city: 'Cairo', category: 'Historical Sites', status: 'Draft', rating: 4.6, updated: '30 Nov 2026', image: '🕌' },
]

export const taxonomySeed = [
  { id: 'cat-1', name: 'Historical Sites', description: 'Ancient monuments, temples and archaeological locations', count: 42, color: '#0e696b' },
  { id: 'cat-2', name: 'Museums', description: 'Curated collections and cultural institutions', count: 17, color: '#a03818' },
  { id: 'cat-3', name: 'Nature', description: 'Protected landscapes, oases and natural wonders', count: 28, color: '#8c4a00' },
  { id: 'cat-4', name: 'Culture', description: 'Living heritage, communities and local experiences', count: 21, color: '#6b4a9d' },
  { id: 'cat-5', name: 'Markets', description: 'Souqs, artisan districts and shopping areas', count: 12, color: '#c9932e' },
]

export const dashboardStats = [
  { label: 'Total users', value: '12,860', trend: '+12.4%', icon: 'group', tone: 'teal' },
  { label: 'Published destinations', value: '184', trend: '+8 this month', icon: 'pin_drop', tone: 'coral' },
  { label: 'Pending moderation', value: '24', trend: '7 need attention', icon: 'pending_actions', tone: 'gold' },
  { label: 'Average rating', value: '4.78', trend: '+0.12 this month', icon: 'star', tone: 'purple' },
]

export const translations = {
  en: { dashboard: 'Dashboard overview', users: 'User management', taxonomy: 'Taxonomy management', destinations: 'Destinations', settings: 'System settings', search: 'Search', add: 'Add new', save: 'Save changes', cancel: 'Cancel', edit: 'Edit', delete: 'Delete', language: 'العربية', noResults: 'No matching records found.', previous: 'Previous', next: 'Next' },
  ar: { dashboard: 'نظرة عامة', users: 'إدارة المستخدمين', taxonomy: 'إدارة التصنيفات', destinations: 'الوجهات', settings: 'إعدادات النظام', search: 'بحث', add: 'إضافة جديد', save: 'حفظ التغييرات', cancel: 'إلغاء', edit: 'تعديل', delete: 'حذف', language: 'English', noResults: 'لا توجد نتائج مطابقة.', previous: 'السابق', next: 'التالي' },
} as const

export const initialAdminNotifications: AdminNotification[] = [
  { id: 'n1', icon: 'rate_review', tone: 'coral', title: 'Pending reviews', detail: '28 reviews are waiting for moderation.', minutesAgo: 12, to: '/admin/reviews' },
  { id: 'n2', icon: 'add_location_alt', tone: 'gold', title: 'Place requests', detail: '14 place suggestions need a decision, 5 are priority.', minutesAgo: 75, to: '/admin/place-requests' },
  { id: 'n3', icon: 'badge', tone: 'teal', title: 'Guide verification', detail: '6 guide profiles are waiting for a license check.', minutesAgo: 60 * 5, to: '/admin/tour-guides' },
  { id: 'n4', icon: 'flag', tone: 'coral', title: 'New report', detail: 'A review on Karnak Temple was reported.', minutesAgo: 60 * 26, to: '/admin/reports' },
]
