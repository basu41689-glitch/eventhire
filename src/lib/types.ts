export type UserRole = 'worker' | 'organizer' | 'admin'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  phone: string
  avatar_url: string
  location: string
  bio: string
  skills: string[]
  experience_years: number
  resume_url: string
  otp_code: string
  otp_verified: boolean
  otp_verified_at: string | null
  ai_score: number
  ai_summary: string
  ai_tags: string[]
  ai_analyzed_at: string | null
  avg_rating: number
  events_completed: number
  created_at: string
  updated_at: string
}

export interface Event {
  id: string
  organizer_id: string
  title: string
  description: string
  category: string
  venue: string
  address: string
  city: string
  start_time: string | null
  end_time: string | null
  pay_rate: number
  currency: string
  headcount: number
  filled_count: number
  required_skills: string[]
  required_experience: number
  status: 'draft' | 'open' | 'closed' | 'completed'
  ai_matching_run: boolean
  image_url: string
  created_at: string
  updated_at: string
  application_count: number
}

export interface Application {
  id: string
  event_id: string
  worker_id: string
  status: 'applied' | 'shortlisted' | 'interviewed' | 'hired' | 'rejected'
  ai_match_score: number
  ai_match_reason: string
  ai_resume_verified: boolean
  ai_resume_notes: string
  cover_note: string
  applied_at: string
  updated_at: string
  organizer_id: string
}

export interface Hire {
  id: string
  event_id: string
  worker_id: string
  application_id: string
  joining_instructions_sent: boolean
  joined_at: string | null
  created_at: string
}

export interface Interview {
  id: string
  application_id: string
  event_id: string
  worker_id: string
  scheduled_at: string | null
  location: string
  notes: string
  status: 'scheduled' | 'completed' | 'cancelled'
  created_at: string
}

export interface Attendance {
  id: string
  event_id: string
  worker_id: string
  hire_id: string
  shift_date: string
  check_in: string | null
  check_out: string | null
  status: 'absent' | 'present' | 'late'
  notes: string
  created_at: string
}

export interface Payment {
  id: string
  event_id: string
  worker_id: string
  hire_id: string
  amount: number
  currency: string
  status: 'pending' | 'paid' | 'failed'
  method: string
  reference: string
  paid_at: string | null
  created_at: string
}

export interface Rating {
  id: string
  event_id: string
  rater_id: string
  ratee_id: string
  score: number
  review: string
  created_at: string
}

export interface Message {
  id: string
  conversation_id: string
  event_id: string
  sender_id: string
  recipient_id: string
  body: string
  read: boolean
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: string
  title: string
  body: string
  link: string
  read: boolean
  created_at: string
}

export interface EventTicket {
  id: string
  event_id: string
  name: string
  price: number
  currency: string
  quantity_total: number
  quantity_sold: number
  description: string
  sale_start: string | null
  sale_end: string | null
  created_at: string
}

export interface EventRegistration {
  id: string
  event_id: string
  ticket_id: string | null
  registrant_name: string
  registrant_email: string
  registrant_phone: string
  quantity: number
  total_amount: number
  currency: string
  status: string
  payment_method: string
  payment_reference: string
  checked_in: boolean
  checked_in_at: string | null
  created_at: string
}

export interface SiteContent {
  id: string
  section: string
  key: string
  value: any
  label: string
  type: string
  updated_at: string
  updated_by: string | null
}

export interface ActivityLog {
  id: string
  actor_id: string | null
  action: string
  entity_type: string
  entity_id: string
  metadata: Record<string, any>
  created_at: string
}

export interface AnalyticsReport {
  id: string
  event_id: string
  organizer_id: string
  summary: string
  metrics: Record<string, any>
  generated_at: string
}

export interface FraudReport {
  id: string
  reporter_id: string | null
  reported_user_id: string | null
  reported_event_id: string | null
  type: 'fake_organizer' | 'fake_applicant' | 'spam_job' | 'security_breach' | 'other'
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  status: 'open' | 'investigating' | 'resolved' | 'dismissed'
  evidence: Record<string, any>
  created_at: string
  updated_at: string
}

export interface SecurityLog {
  id: string
  actor_id: string | null
  event_type: 'login_attempt' | 'unauthorized_access' | 'permission_denied' | 'rate_limit_hit' | 'suspicious_activity' | 'data_export'
  ip_address: string | null
  user_agent: string | null
  resource: string
  details: Record<string, any>
  blocked: boolean
  created_at: string
}

export interface BugReport {
  id: string
  reporter_id: string | null
  title: string
  description: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  status: 'open' | 'in_progress' | 'resolved' | 'wont_fix'
  page_url: string | null
  browser_info: string | null
  created_at: string
  updated_at: string
}

export interface SystemHealth {
  id: string
  metric_type: 'storage' | 'cpu' | 'memory' | 'api_latency' | 'active_connections' | 'uptime'
  metric_value: number
  metric_unit: string
  details: Record<string, any>
  recorded_at: string
}

export interface AIInsight {
  id: string
  type: 'prediction' | 'anomaly' | 'recommendation' | 'trend'
  title: string
  description: string
  confidence: number
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical'
  metadata: Record<string, any>
  created_at: string
}
