import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, CheckCircle2, XCircle, Star } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Application, Event, Profile } from '../lib/types'
import { formatDate } from '../lib/utils'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import Avatar from '../components/Avatar'

interface AppWithDetails extends Application { events?: Event; profiles?: Profile }
const statusColors: Record<string,string> = { applied:'badge-gray', shortlisted:'badge-accent', interviewed:'badge-primary', hired:'badge-success', rejected:'badge-error' }

export default function OrganizerApplications() {
  const { user } = useAuth()
  const [applications, setApplications] = useState<AppWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      if (!user) return
      const { data } = await supabase.from('applications').select('*, events!inner(organizer_id, title, venue, city), profiles!inner(full_name, email, avatar_url, ai_score, avg_rating, skills, experience_years)').eq('events.organizer_id', user.id).order('applied_at',{ascending:false})
      setApplications((data as AppWithDetails[]) || []); setLoading(false)
    }
    loadData()
  }, [user])

  async function updateStatus(appId: string, status: string) {
    setUpdating(appId)
    await supabase.from('applications').update({ status, updated_at: new Date().toISOString() }).eq('id', appId)
    setApplications((prev) => prev.map((a) => a.id === appId ? { ...a, status: status as Application['status'] } : a))
    setUpdating(null)
  }

  if (loading) return <Spinner label="Loading applications..." />
  const filtered = filter === 'all' ? applications : applications.filter((a)=>a.status===filter)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8"><h1 className="font-display font-bold text-3xl text-gray-900 mb-2">Applications</h1><p className="text-gray-500">Review and manage applications to your events</p></div>
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">{['all','applied','shortlisted','interviewed','hired','rejected'].map((f)=><button key={f} onClick={()=>setFilter(f)} className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter===f?'bg-primary-600 text-white':'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{f.charAt(0).toUpperCase()+f.slice(1)}</button>)}</div>
      {filtered.length === 0 ? <EmptyState icon={FileText} title="No Applications" description="Applications to your events will appear here once workers start applying." /> : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <div key={app.id} className="card p-5">
              <div className="flex items-start gap-4">
                <Avatar name={app.profiles?.full_name || '?'} src={app.profiles?.avatar_url} size="lg" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1"><h3 className="font-semibold text-gray-900">{app.profiles?.full_name || 'Unknown'}</h3><span className={statusColors[app.status]||'badge-gray'}>{app.status}</span></div>
                  <div className="text-sm text-gray-500 mb-2">Applied to <Link to={`/events/${app.event_id}`} className="text-primary-600 font-medium hover:underline">{app.events?.title || 'Unknown Event'}</Link> · {formatDate(app.applied_at)}</div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                    {app.profiles?.experience_years ? <span>{app.profiles.experience_years} yrs experience</span> : null}
                    {app.profiles?.avg_rating ? <span className="flex items-center gap-1"><Star size={14} className="text-accent-500" /> {app.profiles.avg_rating}★</span> : null}
                    {app.ai_match_score > 0 ? <span className="text-primary-600 font-medium">AI Match: {app.ai_match_score}%</span> : null}
                    {app.profiles?.skills?.length ? <span>{app.profiles.skills.slice(0,3).join(', ')}</span> : null}
                  </div>
                  {app.cover_note && <div className="p-3 rounded-xl bg-gray-50 text-sm text-gray-600 mb-3">"{app.cover_note}"</div>}
                  {(app.status === 'applied' || app.status === 'shortlisted') && (
                    <div className="flex gap-2">
                      {app.status === 'applied' && <button onClick={()=>updateStatus(app.id,'shortlisted')} className="btn-secondary text-xs px-3 py-1.5" disabled={updating===app.id}><Star size={14} /> Shortlist</button>}
                      <button onClick={()=>updateStatus(app.id,'hired')} className="btn-primary text-xs px-3 py-1.5" disabled={updating===app.id}><CheckCircle2 size={14} /> Hire</button>
                      <button onClick={()=>updateStatus(app.id,'rejected')} className="btn-ghost text-xs px-3 py-1.5 text-error-600" disabled={updating===app.id}><XCircle size={14} /> Reject</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
