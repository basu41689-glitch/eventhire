import { useEffect, useState } from 'react'
import { Search, Calendar, Briefcase, Users, Save, X, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Event, Profile } from '../lib/types'
import { formatDate, formatCurrency, cn } from '../lib/utils'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

const categories = ['All','Wedding','Seminar','Conference','Concert','Corporate','Exhibition','Other']
const statusOptions = ['draft','open','closed','completed']

export default function AdminEvents() {
  const [events, setEvents] = useState<Event[]>([])
  const [organizers, setOrganizers] = useState<Record<string, Profile>>({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [editing, setEditing] = useState<Event | null>(null)
  const [editForm, setEditForm] = useState<Partial<Event>>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      const { data, error } = await supabase.from('events').select('*').order('created_at',{ascending:false})
      if (error) { setLoading(false); return }
      const allEvents = (data as Event[]) || []
      setEvents(allEvents)
      const orgIds = [...new Set(allEvents.map((e) => e.organizer_id))]
      if (orgIds.length > 0) {
        const { data: profiles, error: profilesError } = await supabase.from('profiles').select('*').in('id', orgIds)
        if (profilesError) { setLoading(false); return }
        const pm: Record<string, Profile> = {}
        ;(profiles as Profile[] || []).forEach((p) => { pm[p.id] = p })
        setOrganizers(pm)
      }
      setLoading(false)
    }
    loadData()
  }, [])

  const filtered = events.filter((e) => {
    const ms = !search || e.title.toLowerCase().includes(search.toLowerCase()) || (e.city||'').toLowerCase().includes(search.toLowerCase())
    const mc = category === 'All' || e.category === category
    return ms && mc
  })

  function startEdit(event: Event) {
    setEditing(event)
    setEditForm({ ...event })
    setSaveError(null)
  }

  async function saveEdit() {
    if (!editing) return
    setSaving(true); setSaveError(null)
    const { error } = await supabase.from('events').update({
      title: editForm.title,
      description: editForm.description,
      category: editForm.category,
      venue: editForm.venue,
      city: editForm.city,
      pay_rate: editForm.pay_rate,
      headcount: editForm.headcount,
      status: editForm.status,
      updated_at: new Date().toISOString(),
    }).eq('id', editing.id)
    setSaving(false)
    if (error) { setSaveError(error.message); return }
    setEvents((prev) => prev.map((e) => e.id === editing.id ? { ...e, ...editForm } as Event : e))
    setEditing(null)
  }

  if (loading) return <Spinner label="Loading events..." />

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8"><h1 className="font-display font-bold text-3xl text-gray-900">Manage All Events</h1><p className="text-gray-500">View and edit any event on the platform</p></div>

      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input type="text" value={search} onChange={(e)=>setSearch(e.target.value)} className="input pl-10" placeholder="Search by title or city..." /></div>
        </div>
        <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
          {categories.map((cat) => <button key={cat} onClick={()=>setCategory(cat)} className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${category===cat?'bg-primary-600 text-white':'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{cat}</button>)}
        </div>
      </div>

      {filtered.length === 0 ? <EmptyState icon={Calendar} title="No Events Found" description="Try adjusting your search filters." /> : (
        <div className="space-y-4">
          {filtered.map((event) => (
            <div key={event.id} className="card p-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0"><Briefcase className="w-6 h-6 text-primary-600" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{event.title}</h3>
                    <span className={cn('badge', event.status==='open'?'badge-success':event.status==='draft'?'badge-gray':event.status==='closed'?'badge-warning':'badge-primary')}>{event.status}</span>
                  </div>
                  <div className="text-sm text-gray-500 mb-1">{event.category} · {event.venue || 'TBD'}{event.city ? `, ${event.city}` : ''} · {formatDate(event.start_time)}</div>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><Users size={12} /> {event.filled_count}/{event.headcount}</span>
                    <span>{event.application_count} applied</span>
                    {event.pay_rate > 0 && <span className="font-medium text-gray-600">{formatCurrency(event.pay_rate, event.currency)}/shift</span>}
                    <span>Organizer: {organizers[event.organizer_id]?.full_name || 'Unknown'}</span>
                  </div>
                </div>
                <button onClick={()=>startEdit(event)} className="btn-secondary text-xs">Edit</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={()=>setEditing(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e)=>e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-display font-bold text-lg text-gray-900">Edit Event</h2>
              <button onClick={()=>setEditing(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              {saveError && <div className="p-3 rounded-xl bg-error-50 border border-error-200 flex items-center gap-2 text-sm text-error-700"><AlertCircle size={18} /> {saveError}</div>}
              <div><label className="label">Title</label><input type="text" value={editForm.title||''} onChange={(e)=>setEditForm({...editForm,title:e.target.value})} className="input" /></div>
              <div><label className="label">Description</label><textarea value={editForm.description||''} onChange={(e)=>setEditForm({...editForm,description:e.target.value})} className="input min-h-[80px]" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Category</label><select value={editForm.category||''} onChange={(e)=>setEditForm({...editForm,category:e.target.value})} className="input">{categories.filter(c=>c!=='All').map((c)=><option key={c} value={c}>{c}</option>)}</select></div>
                <div><label className="label">Status</label><select value={editForm.status||''} onChange={(e)=>setEditForm({...editForm,status:e.target.value as Event['status']})} className="input">{statusOptions.map((s)=><option key={s} value={s}>{s}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Venue</label><input type="text" value={editForm.venue||''} onChange={(e)=>setEditForm({...editForm,venue:e.target.value})} className="input" /></div>
                <div><label className="label">City</label><input type="text" value={editForm.city||''} onChange={(e)=>setEditForm({...editForm,city:e.target.value})} className="input" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Pay Rate</label><input type="number" value={editForm.pay_rate??0} onChange={(e)=>setEditForm({...editForm,pay_rate:parseFloat(e.target.value)})} className="input" /></div>
                <div><label className="label">Headcount</label><input type="number" value={editForm.headcount??1} onChange={(e)=>setEditForm({...editForm,headcount:parseInt(e.target.value)})} className="input" /></div>
              </div>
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
