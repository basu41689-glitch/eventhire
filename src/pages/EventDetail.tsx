import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { MapPin, Clock, IndianRupee, Users, Briefcase, Calendar, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Event, Profile, Application } from '../lib/types'
import { formatCurrency, formatDate, formatTime, cn } from '../lib/utils'
import Spinner from '../components/Spinner'
import Avatar from '../components/Avatar'
import { validateApplicationEligibility } from '../lib/applicationFlow'

export default function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const [event, setEvent] = useState<Event | null>(null)
  const [organizer, setOrganizer] = useState<Profile | null>(null)
  const [application, setApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [coverNote, setCoverNote] = useState('')
  const [showApply, setShowApply] = useState(false)
  const [applyError, setApplyError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      const { data: eventData, error: eventError } = await supabase.from('events').select('*').eq('id', id).maybeSingle()
      if (eventError || !eventData) { setLoading(false); return }
      setEvent(eventData as Event)
      const { data: orgData } = await supabase.from('profiles').select('*').eq('id',(eventData as Event).organizer_id).maybeSingle()
      if (orgData) setOrganizer(orgData as Profile)
      if (user) { const { data: appData } = await supabase.from('applications').select('*').eq('event_id',id).eq('worker_id',user.id).maybeSingle(); if (appData) setApplication(appData as Application) }
      setLoading(false)
    }
    loadData()
  }, [id, user])

  async function handleApply() {
    if (!user || !profile) { navigate('/signup'); return }
    const eligibility = validateApplicationEligibility({
      user,
      profile,
      event: event ? { id: event.id, organizer_id: event.organizer_id, status: event.status } : null,
      existingApplication: application,
    })
    if (!eligibility.allowed) { setApplyError(eligibility.error || 'Unable to apply right now.'); return }

    setApplying(true); setApplyError(null)
    const payload = {
      event_id: id,
      worker_id: user.id,
      organizer_id: event?.organizer_id,
      cover_note: coverNote,
      status: 'applied',
      applied_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    const { data, error } = await supabase.from('applications').insert(payload).select().single()
    setApplying(false)
    if (error) {
      if (error.code === '23505') setApplyError('You have already applied to this event.')
      else setApplyError(error.message)
      return
    }

    setApplication(data as Application)
    setShowApply(false)

    await supabase.from('events').update({ application_count: (event?.application_count ?? 0) + 1 }).eq('id', event?.id)

    const { error: notifError } = await supabase.from('notifications').insert({
      user_id: event?.organizer_id,
      type: 'application',
      title: 'New Application',
      body: `${profile.full_name} applied to ${event?.title}`,
      link: '/organizer/applications',
      read: false,
      created_at: new Date().toISOString(),
    })
    if (notifError) {/* notification failed silently — application still succeeded */}
  }

  if (loading) return <Spinner label="Loading event..." />
  if (!event) return <div className="max-w-3xl mx-auto px-4 py-20 text-center"><AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" /><h2 className="font-display font-bold text-xl text-gray-900">Event Not Found</h2><Link to="/events" className="btn-primary mt-4">Browse Events</Link></div>

  const filledPercent = event.headcount > 0 ? Math.min(100, (event.filled_count / event.headcount) * 100) : 0

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/events" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 mb-6"><ArrowLeft size={16} /> Back to Events</Link>
      <div className="card overflow-hidden mb-6">
        <div className="h-56 bg-gradient-to-br from-primary-500 to-primary-700 relative">
          {event.image_url && <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />}
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/60 to-transparent">
            <div className="flex gap-2 mb-2"><span className="badge bg-white/90 text-primary-700">{event.category || 'Other'}</span><span className={cn('badge', event.status==='open'?'bg-success-100 text-success-700':'bg-gray-100 text-gray-600')}>{event.status}</span></div>
            <h1 className="font-display font-extrabold text-3xl text-white">{event.title}</h1>
          </div>
        </div>
        <div className="p-6">
          <p className="text-gray-700 mb-6">{event.description || 'No description provided'}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50"><MapPin className="w-5 h-5 text-gray-400" /><div><div className="text-xs text-gray-500">Venue</div><div className="text-sm font-medium text-gray-900">{event.venue || 'TBD'}{event.city ? `, ${event.city}` : ''}</div></div></div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50"><Calendar className="w-5 h-5 text-gray-400" /><div><div className="text-xs text-gray-500">Date</div><div className="text-sm font-medium text-gray-900">{formatDate(event.start_time)}</div></div></div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50"><Clock className="w-5 h-5 text-gray-400" /><div><div className="text-xs text-gray-500">Time</div><div className="text-sm font-medium text-gray-900">{formatTime(event.start_time)} - {formatTime(event.end_time)}</div></div></div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50"><IndianRupee className="w-5 h-5 text-gray-400" /><div><div className="text-xs text-gray-500">Pay Rate</div><div className="text-sm font-medium text-gray-900">{formatCurrency(event.pay_rate, event.currency)} / shift</div></div></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="p-4 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2 mb-2"><Users className="w-4 h-4 text-gray-400" /><span className="text-sm font-medium text-gray-700">Headcount</span></div>
              <div className="flex items-center justify-between mb-2"><span className="text-2xl font-bold text-gray-900">{event.filled_count}/{event.headcount}</span><span className="text-sm text-gray-500">{event.application_count} applied</span></div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-primary-500 rounded-full" style={{ width:`${filledPercent}%` }} /></div>
            </div>
            <div className="p-4 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2 mb-2"><Briefcase className="w-4 h-4 text-gray-400" /><span className="text-sm font-medium text-gray-700">Required Skills</span></div>
              <div className="flex flex-wrap gap-2">{(event.required_skills||[]).length > 0 ? event.required_skills.map((skill) => <span key={skill} className="badge-primary">{skill}</span>) : <span className="text-sm text-gray-400">No specific skills required</span>}</div>
              <div className="mt-2 text-sm text-gray-500">Experience: {event.required_experience}+ years</div>
            </div>
          </div>
          {organizer && <div className="p-4 rounded-xl border border-gray-100"><div className="text-xs text-gray-500 mb-2">Organized by</div><div className="flex items-center gap-3"><Avatar name={organizer.full_name} src={organizer.avatar_url} size="md" /><div><div className="font-semibold text-gray-900">{organizer.full_name}</div><div className="text-sm text-gray-500">{organizer.email}</div></div></div></div>}
        </div>
      </div>
      <div className="card p-6">
        {application ? (
          <div className="text-center"><CheckCircle2 className="w-12 h-12 text-success-500 mx-auto mb-3" /><h3 className="font-display font-bold text-lg text-gray-900 mb-1">Application Submitted</h3><p className="text-sm text-gray-500 mb-4">Your application status: <span className="badge-primary">{application.status}</span></p><Link to="/worker/applications" className="btn-secondary">View My Applications</Link></div>
        ) : profile?.role === 'worker' ? (
          showApply ? (
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900 mb-4">Apply for this Event</h3>
              {applyError && <div className="mb-4 p-3 rounded-xl bg-error-50 border border-error-200 flex items-center gap-2 text-sm text-error-700"><AlertCircle size={18} /> {applyError}</div>}
              <div className="mb-4"><label className="label">Cover Note (optional)</label><textarea value={coverNote} onChange={(e)=>setCoverNote(e.target.value)} className="input min-h-[100px]" placeholder="Tell the organizer why you're a great fit..." /></div>
              <div className="flex gap-3"><button onClick={handleApply} className="btn-primary" disabled={applying}>{applying ? 'Submitting...' : 'Submit Application'}</button><button onClick={()=>setShowApply(false)} className="btn-ghost">Cancel</button></div>
            </div>
          ) : <div className="text-center"><button onClick={()=>setShowApply(true)} className="btn-primary text-base px-8 py-3">Apply Now</button></div>
        ) : !user ? (
          <div className="text-center"><p className="text-sm text-gray-500 mb-4">Sign up as a worker to apply for this event</p><Link to="/signup" className="btn-primary">Sign Up to Apply</Link></div>
        ) : <div className="text-center text-sm text-gray-500">Only worker accounts can apply for events.</div>}
      </div>
    </div>
  )
}
