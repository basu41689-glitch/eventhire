import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Briefcase } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Application, Event } from '../lib/types'
import { formatDate, formatCurrency } from '../lib/utils'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

interface AppWithEvent extends Application { events?: Event }
const statusColors: Record<string,string> = { applied:'badge-gray', shortlisted:'badge-accent', interviewed:'badge-primary', hired:'badge-success', rejected:'badge-error' }

export default function WorkerApplications() {
  const { user } = useAuth()
  const [applications, setApplications] = useState<AppWithEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    async function loadData() {
      if (!user) return
      const { data } = await supabase.from('applications').select('*, events!inner(*)').eq('worker_id', user.id).order('applied_at',{ascending:false})
      setApplications((data as AppWithEvent[]) || []); setLoading(false)
    }
    loadData()
  }, [user])

  if (loading) return <Spinner label="Loading applications..." />
  const filtered = filter === 'all' ? applications : applications.filter((a)=>a.status===filter)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8"><h1 className="font-display font-bold text-3xl text-gray-900 mb-2">My Applications</h1><p className="text-gray-500">Track all your event job applications</p></div>
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {['all','applied','shortlisted','interviewed','hired','rejected'].map((f) => <button key={f} onClick={()=>setFilter(f)} className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter===f?'bg-primary-600 text-white':'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{f.charAt(0).toUpperCase()+f.slice(1)}</button>)}
      </div>
      {filtered.length === 0 ? <EmptyState icon={FileText} title="No Applications" description="You haven't applied to any events yet. Browse available jobs to get started." action={<Link to="/events" className="btn-primary">Browse Events</Link>} /> : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <Link key={app.id} to={`/events/${app.event_id}`} className="card p-5 flex items-center gap-4 group hover:border-primary-200">
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0"><Briefcase className="w-6 h-6 text-primary-600" /></div>
              <div className="flex-1 min-w-0"><h3 className="font-semibold text-gray-900 group-hover:text-primary-700 transition-colors">{app.events?.title || 'Unknown Event'}</h3><div className="text-sm text-gray-500">{app.events?.venue || 'TBD'}{app.events?.city ? `, ${app.events.city}` : ''} · {formatDate(app.events?.start_time ?? null)}</div><div className="text-xs text-gray-400 mt-1">Applied {formatDate(app.applied_at)}{app.ai_match_score > 0 && ` · AI Match: ${app.ai_match_score}%`}</div></div>
              <div className="flex flex-col items-end gap-1"><span className={statusColors[app.status]||'badge-gray'}>{app.status}</span>{app.events?.pay_rate ? <span className="text-sm font-semibold text-gray-700">{formatCurrency(app.events.pay_rate, app.events.currency)}</span> : null}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
