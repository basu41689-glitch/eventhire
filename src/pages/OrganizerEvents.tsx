import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Calendar, Briefcase, Users } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Event } from '../lib/types'
import { formatDate, formatCurrency, cn } from '../lib/utils'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

export default function OrganizerEvents() {
  const { user } = useAuth()
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      if (!user) return
      const { data } = await supabase.from('events').select('*').eq('organizer_id', user.id).order('created_at',{ascending:false})
      setEvents((data as Event[]) || []); setLoading(false)
    }
    loadData()
  }, [user])

  if (loading) return <Spinner label="Loading events..." />

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8"><div><h1 className="font-display font-bold text-3xl text-gray-900">My Events</h1><p className="text-gray-500">Manage all your events</p></div><Link to="/organizer/events/new" className="btn-primary"><Plus size={18} /> Create Event</Link></div>
      {events.length === 0 ? <EmptyState icon={Calendar} title="No Events Yet" description="Create your first event to start hiring staff." action={<Link to="/organizer/events/new" className="btn-primary"><Plus size={16} /> Create Event</Link>} /> : (
        <div className="space-y-4">
          {events.map((event) => (
            <Link key={event.id} to={`/events/${event.id}`} className="card p-5 flex items-center gap-4 group hover:border-primary-200">
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0"><Briefcase className="w-6 h-6 text-primary-600" /></div>
              <div className="flex-1 min-w-0"><h3 className="font-semibold text-gray-900 group-hover:text-primary-700 transition-colors">{event.title}</h3><div className="text-sm text-gray-500">{event.venue || 'TBD'}{event.city ? `, ${event.city}` : ''} · {formatDate(event.start_time)}</div><div className="flex items-center gap-3 mt-1"><span className="text-xs text-gray-400 flex items-center gap-1"><Users size={12} /> {event.filled_count}/{event.headcount}</span><span className="text-xs text-gray-400">{event.application_count} applied</span>{event.pay_rate > 0 && <span className="text-xs font-medium text-gray-600">{formatCurrency(event.pay_rate, event.currency)}/shift</span>}</div></div>
              <span className={cn('badge', event.status==='open'?'badge-success':event.status==='draft'?'badge-gray':event.status==='closed'?'badge-warning':'badge-primary')}>{event.status}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
