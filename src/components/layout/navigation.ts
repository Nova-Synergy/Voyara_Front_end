import { paths } from '@/routes/paths'

export const mainNav = [
  { to: paths.destinations, key: 'nav.explore' },
  { to: paths.aroundMe, key: 'nav.aroundMe' },
  { to: paths.guides, key: 'nav.experts' },
  { to: paths.journey, key: 'nav.journey' },
  { to: paths.favorites, key: 'nav.favorites' },
  { to: paths.suggestPlace, key: 'nav.suggest' },
] as const

/** Items of the "Local Experts" dropdown */
export const expertsMenu = [
  { to: paths.travelTips, key: 'nav.travelTips', icon: 'tips_and_updates' },
  { to: paths.help, key: 'nav.safetyGuide', icon: 'verified_user' },
  { to: paths.culture, key: 'nav.culture', icon: 'diversity_3' },
] as const

export const footerColumns = [
  {
    key: 'footer.destinations',
    links: [
      { to: `${paths.destinations}?q=luxor`, key: 'footer.luxor' },
      { to: `${paths.destinations}?q=aswan`, key: 'footer.aswan' },
      { to: `${paths.destinations}?q=cairo`, key: 'footer.cairo' },
      { to: `${paths.destinations}?q=siwa`, key: 'footer.siwa' },
    ],
  },
  {
    key: 'footer.platform',
    links: [
      { to: paths.destinations, key: 'nav.explore' },
      { to: paths.guides, key: 'nav.experts' },
      { to: paths.journey, key: 'nav.journey' },
      { to: paths.suggestPlace, key: 'nav.suggest' },
    ],
  },
  {
    key: 'footer.legal',
    links: [
      { to: paths.help, key: 'footer.help' },
      { to: paths.terms, key: 'footer.terms' },
      { to: paths.privacy, key: 'footer.privacy' },
      { to: paths.contact, key: 'footer.contact' },
    ],
  },
] as const

export const adminNav = [
  {
    key: 'admin.operations',
    items: [
      { to: paths.adminDashboard, key: 'admin.dashboard', icon: 'dashboard' },
      { to: paths.adminUsers, key: 'admin.users', icon: 'group' },
      { to: paths.adminTaxonomy, key: 'admin.taxonomy', icon: 'account_tree' },
      { to: paths.adminDestinations, key: 'admin.destinations', icon: 'pin_drop' },
      { to: paths.adminReviews, key: 'admin.reviews', icon: 'rate_review' },
      { to: paths.adminPlaceRequests, key: 'admin.placeRequests', icon: 'add_location_alt' },
      { to: paths.adminReports, key: 'admin.reports', icon: 'flag' },
      { to: paths.adminSettings, key: 'admin.settings', icon: 'settings' },
    ],
  },
  {
    key: 'admin.modules',
    items: [
      { to: paths.adminTourGuides, key: 'admin.tourGuides', icon: 'badge' },
      { to: paths.adminTransportation, key: 'admin.transportation', icon: 'directions_transit' },
      { to: paths.adminCultureRules, key: 'admin.cultureRules', icon: 'policy' },
      { to: paths.adminAi, key: 'admin.ai', icon: 'smart_toy' },
    ],
  },
] as const
