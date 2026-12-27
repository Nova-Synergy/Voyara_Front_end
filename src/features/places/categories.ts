export type PlaceCategory = 'police' | 'pharmacy' | 'hospital' | 'clinic' | 'dining' | 'hotel' | 'landmark' | 'transit' | 'money'

export const categoryStyles: Record<PlaceCategory, { icon: string; tone: string }> = {
  police: { icon: 'local_police', tone: 'bg-primary-fixed text-primary' },
  pharmacy: { icon: 'medical_services', tone: 'bg-tertiary-fixed text-tertiary' },
  hospital: { icon: 'local_hospital', tone: 'bg-tertiary-fixed text-tertiary' },
  clinic: { icon: 'stethoscope', tone: 'bg-secondary-container text-on-secondary-container' },
  dining: { icon: 'restaurant', tone: 'bg-secondary-container text-on-secondary-container' },
  hotel: { icon: 'hotel', tone: 'bg-surface-container-high text-on-surface' },
  landmark: { icon: 'temple_hindu', tone: 'bg-primary-fixed text-primary' },
  transit: { icon: 'directions_bus', tone: 'bg-secondary-container text-on-secondary-container' },
  money: { icon: 'local_atm', tone: 'bg-surface-container-high text-on-surface' },
}
