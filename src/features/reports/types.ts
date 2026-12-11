// TODO: match with the backend (Swagger)
export const REPORT_TYPES = ['review', 'destination', 'tip'] as const
export type ReportTargetType = (typeof REPORT_TYPES)[number]

export const REPORT_REASONS = ['inaccurate_logistics', 'spam_promotion', 'offensive_insensitive', 'other_issue'] as const
export type ReportReason = (typeof REPORT_REASONS)[number]

/** The content being reported, shown above the form so the user can confirm it is the right item */
export interface ReportTarget {
  type: ReportTargetType
  id: string
  authorName: string
  authorRole?: string
  postedAt: string
  text: string
  destinationName?: string
  helpfulCount?: number
}

export interface ReportInput {
  targetType: ReportTargetType
  targetId: string
  reason: ReportReason
  comments?: string
}
