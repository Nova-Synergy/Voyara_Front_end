import { paths } from '@/routes/paths'

/** Every guide screen links to the others through these, so the addresses live in one place. */
export const guideProfilePath = (guideId: string) => paths.guideDetails.replace(':id', guideId)
export const guideChatPath = (guideId: string) => paths.guideChat.replace(':id', guideId)
export const tripPath = (tripId: string) => paths.tripHub.replace(':id', tripId)
