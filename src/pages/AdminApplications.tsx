import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Search, Save, X, AlertCircle, Star } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Application, Event, Profile } from '../lib/types'
import { formatDate, cn } from '../lib/utils'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import Avatar from '../components/Avatar'

interface AppWithDetails extends Application { events?: Event; profiles?: Profile }
const statusColors: Record<string,string> = { applied:'badge-gray', shortlisted:'badge-accent', interviewed:'badge-primary', hired:'badge-success', rejected:'badge-error' }
const statusOptions = ['applied','shortlisted','interviewed','hired','rejected']

export default function AdminApplications() {
  const [applications, setApplications] = useState<AppWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<AppWithDetails | null>(null)
  const [editStatus, setEditStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      const { data, error } = await supabase.from('applications').select('*, events!inner(title, venue, city, category), profiles!inner(full_name, email, avatar_url, ai_score, avg_rating, skills, experience_years)').order('applied_at',{ascending:false})
      if (error) { setLoading(false); return }
      setApplications((data as AppWithDetails[]) || []); setLoading(false)
    }
    loadData()
  }, [])

  const filtered = applications.filter((a) => {
    const mf = filter === 'all' || a.status === filter
    const ms = !search || (a.profiles?.full_name||'').toLowerCase().includes(search.toLowerCase()) || (a.events?.title||'').toLowerCase().includes(search.toLowerCase())
    return mf && ms
  })

  function startEdit(app: AppWithDetails) {
    setEditing(app); setEditStatus(app.status); setSaveError(null)
  }

  async function saveEdit() {
    if (!editing) return
    setSaving(true); setSaveError(null)
    const { error } = await supabase.from('applications').update({ status: editStatus, updated_at: new Date().toISOString() }).eq('id', editing.id)
    setSaving(false)
    if (error) { setSaveError(error.message); return }
    setApplications((prev) => prev.map((a) => a.id === editing.id ? { ...a, status: editStatus as Application['status'] } : a))
    setEditing(null)
  }

  if (loading) return <Spinner label="Loading applications..." />

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8"><h1 className="font-display font-bold text-3xl text-gray-900">Manage All Applications</h1><p className="text-gray-500">View and edit any application on the platform</p></div>

      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3 mb-3">
          <div className="flex-1 relative"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input type="text" value={search} onChange={(e)=>setSearch(e.target.value)} className="input pl-10" placeholder="Search by worker name or event title..." /></div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['all',...statusOptions].map((f) => <button key={f} onClick={()=>setFilter(f)} className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter===f?'bg-primary-600 text-white':'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{f.charAt(0).toUpperCase()+f.slice(1)}</button>)}
        </div>
      </div>

      {filtered.length === 0 ? <EmptyState icon={FileText} title="No Applications Found" description="Try adjusting your filters." /> : (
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
                </div>
                <button onClick={()=>startEdit(app)} className="btn-secondary text-xs">Edit</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={()=>setEditing(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full" onClick={(e)=>e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-display font-bold text-lg text-gray-900">Edit Application</h2>
              <button onClick={()=>setEditing(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              {saveError && <div className="p-3 rounded-xl bg-error-50 border border-error-200 flex items-center gap-2 text-sm text-error-700"><AlertCircle size={18} /> {saveError}</div>}
              <div><label className="label">Worker</label><input type="text" value={editing.profiles?.full_name || ''} disabled className="input opacity-60" /></div>
              <div><label className="label">Event</label><input type="text" value={editing.events?.title || ''} disabled className="input opacity-60" /></div>
              <div><label className="label">Status</label><select value={editStatus} onChange={(e)=>setEditStatus(e.target.value)} className="input">{statusOptions.map((s)=><option key={s} value={s}>{s}</option>)}</select></div>
            </div>
            <div className="flex gap-3 p-6 border-t border-gray-100">
              <button onClick={saveEdit} className="btn-primary" disabled={saving}><Save size={18} /> {saving?'Saving...':'Save Changes'}</button>
              <button onClick={()=>setEditing(null)} className="btn-ghost">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
