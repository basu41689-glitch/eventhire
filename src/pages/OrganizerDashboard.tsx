import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Users, FileText, TrendingUp, Plus, Briefcase } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Event, Application } from '../lib/types'
import { formatDate } from '../lib/utils'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

export default function OrganizerDashboard() {
  const { user, profile } = useAuth()
  const [events, setEvents] = useState<Event[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      if (!user) return
      const [{ data: eventsData, error: eventsError }, { data: appsData, error: appsError }] = await Promise.all([
        supabase.from('events').select('*').eq('organizer_id', user.id).order('created_at',{ascending:false}),
        supabase.from('applications').select('*, events!inner(organizer_id)').eq('events.organizer_id', user.id).order('applied_at',{ascending:false}).limit(5),
      ])
      if (eventsError || appsError) { setLoading(false); return }
      setEvents((eventsData as Event[]) || [])
      setApplications((appsData as Application[]) || [])
      setLoading(false)
    }
    loadData()
  }, [user])

  if (loading) return <Spinner label="Loading dashboard..." />

  const totalSlots = events.reduce((s,e)=>s+e.headcount,0)
  const totalFilled = events.reduce((s,e)=>s+e.filled_count,0)
  const stats = [
    { label:'Total Events', value:events.length, icon:Calendar, color:'text-primary-600', bg:'bg-primary-100' },
    { label:'Total Slots', value:totalSlots, icon:Users, color:'text-accent-600', bg:'bg-accent-100' },
    { label:'Slots Filled', value:totalFilled, icon:TrendingUp, color:'text-success-600', bg:'bg-success-100' },
    { label:'Applications', value:applications.length, icon:FileText, color:'text-warning-600', bg:'bg-warning-100' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8"><div><h1 className="font-display font-bold text-3xl text-gray-900">Organizer Dashboard</h1><p className="text-gray-500">Welcome back, {profile?.full_name}</p></div><Link to="/organizer/events/new" className="btn-primary"><Plus size={18} /> Create Event</Link></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{stats.map((s)=><div key={s.label} className="card p-5"><div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div><div className="text-2xl font-bold text-gray-900">{s.value}</div><div className="text-sm text-gray-500">{s.label}</div></div>)}</div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4"><h2 className="font-display font-bold text-lg text-gray-900">My Events</h2><Link to="/organizer/events" className="text-sm text-primary-600 font-medium hover:text-primary-700">View All</Link></div>
          {events.length === 0 ? <EmptyState icon={Calendar} title="No Events Yet" description="Create your first event to start hiring staff." action={<Link to="/organizer/events/new" className="btn-primary"><Plus size={16} /> Create Event</Link>} /> : (
            <div className="space-y-3">{events.slice(0,5).map((event)=><Link key={event.id} to={`/events/${event.id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"><div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0"><Briefcase className="w-5 h-5 text-primary-600" /></div><div className="flex-1 min-w-0"><div className="font-medium text-gray-900 truncate">{event.title}</div><div className="text-xs text-gray-500">{formatDate(event.start_time)} · {event.filled_count}/{event.headcount} filled</div></div><span className={`badge ${event.status==='open'?'badge-success':'badge-gray'}`}>{event.status}</span></Link>)}</div>
          )}
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4"><h2 className="font-display font-bold text-lg text-gray-900">Recent Applications</h2><Link to="/organizer/applications" className="text-sm text-primary-600 font-medium hover:text-primary-700">View All</Link></div>
          {applications.length === 0 ? <EmptyState icon={FileText} title="No Applications" description="Applications to your events will appear here." /> : (
            <div className="space-y-3">{applications.map((app)=><Link key={app.id} to="/organizer/applications" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"><div className="w-10 h-10 rounded-full bg-accent-100 flex items-center justify-center flex-shrink-0"><FileText className="w-5 h-5 text-accent-600" /></div><div className="flex-1 min-w-0"><div className="font-medium text-gray-900 truncate">New application received</div><div className="text-xs text-gray-500">{formatDate(app.applied_at)}</div></div><span className={`badge ${app.status==='hired'?'badge-success':app.status==='rejected'?'badge-error':app.status==='shortlisted'?'badge-accent':'badge-gray'}`}>{app.status}</span></Link>)}</div>
          )}
        </div>
      </div>
    </div>
  )
}
