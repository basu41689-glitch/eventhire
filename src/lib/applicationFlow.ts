export interface ApplicationEligibilityInput {
  profile: {
    role?: string
    full_name?: string
    phone?: string
    otp_verified?: boolean
    email?: string
  } | null
  event: {
    id?: string
    organizer_id?: string
    status?: string
  } | null
  existingApplication: unknown
  user?: { id?: string } | null
}

export interface ApplicationEligibilityResult {
  allowed: boolean
  error: string | null
}

export function validateApplicationEligibility(input: ApplicationEligibilityInput): ApplicationEligibilityResult {
  if (!input.user?.id) return { allowed: false, error: 'Please log in before applying.' }
  if (input.profile?.role !== 'worker') return { allowed: false, error: 'Only workers can apply.' }
  if (!input.profile?.full_name || !input.profile?.phone || !input.profile?.email) {
    return { allowed: false, error: 'Please complete your profile before applying.' }
  }
  if (!input.profile?.otp_verified) return { allowed: false, error: 'Please verify your account before applying.' }
  if (input.event?.status !== 'open' && input.event?.status !== 'matching') {
    return { allowed: false, error: 'This event is not accepting applications.' }
  }
  if (input.existingApplication) return { allowed: false, error: 'You have already applied to this event.' }
  return { allowed: true, error: null }
}
