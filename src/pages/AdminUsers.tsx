import { useEffect, useState } from 'react'
import { Users, Search, Save, X, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Profile, UserRole } from '../lib/types'
import { formatDate, cn } from '../lib/utils'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

const roleOptions: UserRole[] = ['worker','organizer','admin']

export default function AdminUsers() {
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [editing, setEditing] = useState<Profile | null>(null)
  const [editForm, setEditForm] = useState<Partial<Profile>>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      const { data, error } = await supabase.from('profiles').select('*').order('created_at',{ascending:false})
      if (error) { setLoading(false); return }
      setUsers((data as Profile[]) || []); setLoading(false)
    }
    loadData()
  }, [])

  const filtered = users.filter((u) => {
    const ms = !search || u.full_name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
    const mr = roleFilter === 'all' || u.role === roleFilter
    return ms && mr
  })

  function startEdit(user: Profile) {
    setEditing(user); setEditForm({ ...user }); setSaveError(null)
  }

  async function saveEdit() {
    if (!editing) return
    setSaving(true); setSaveError(null)
    const { error } = await supabase.from('profiles').update({
      full_name: editForm.full_name,
      role: editForm.role,
      phone: editForm.phone,
      location: editForm.location,
      bio: editForm.bio,
      updated_at: new Date().toISOString(),
    }).eq('id', editing.id)
    setSaving(false)
    if (error) { setSaveError(error.message); return }
    setUsers((prev) => prev.map((u) => u.id === editing.id ? { ...u, ...editForm } as Profile : u))
    setEditing(null)
  }

  if (loading) return <Spinner label="Loading users..." />

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8"><h1 className="font-display font-bold text-3xl text-gray-900">Manage All Users</h1><p className="text-gray-500">View and edit any user on the platform</p></div>

      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input type="text" value={search} onChange={(e)=>setSearch(e.target.value)} className="input pl-10" placeholder="Search by name or email..." /></div>
          <select value={roleFilter} onChange={(e)=>setRoleFilter(e.target.value)} className="input sm:w-40">
            <option value="all">All Roles</option>
            <option value="worker">Workers</option>
            <option value="organizer">Organizers</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? <EmptyState icon={Users} title="No Users Found" description="Try adjusting your search filters." /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wide px-6 py-3">Name</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wide px-6 py-3">Email</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wide px-6 py-3">Role</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wide px-6 py-3">Joined</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wide px-6 py-3">Action</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4"><div className="flex items-center gap-3"><div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold', u.role==='admin'?'bg-error-500':u.role==='organizer'?'bg-primary-500':'bg-accent-500')}>{(u.full_name||u.email).charAt(0).toUpperCase()}</div><span className="font-medium text-gray-900">{u.full_name||'Unnamed'}</span></div></td>
                    <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                    <td className="px-6 py-4"><span className={cn('badge', u.role==='admin'?'badge-error':u.role==='organizer'?'badge-primary':'badge-gray')}>{u.role}</span></td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(u.created_at)}</td>
                    <td className="px-6 py-4"><button onClick={()=>startEdit(u)} className="btn-secondary text-xs">Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={()=>setEditing(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e)=>e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-display font-bold text-lg text-gray-900">Edit User</h2>
              <button onClick={()=>setEditing(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              {saveError && <div className="p-3 rounded-xl bg-error-50 border border-error-200 flex items-center gap-2 text-sm text-error-700"><AlertCircle size={18} /> {saveError}</div>}
              <div><label className="label">Full Name</label><input type="text" value={editForm.full_name||''} onChange={(e)=>setEditForm({...editForm,full_name:e.target.value})} className="input" /></div>
              <div><label className="label">Email</label><input type="email" value={editForm.email||''} disabled className="input opacity-60" /></div>
              <div><label className="label">Role</label><select value={editForm.role||'worker'} onChange={(e)=>setEditForm({...editForm,role:e.target.value as UserRole})} className="input">{roleOptions.map((r)=><option key={r} value={r}>{r}</option>)}</select></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Phone</label><input type="text" value={editForm.phone||''} onChange={(e)=>setEditForm({...editForm,phone:e.target.value})} className="input" /></div>
                <div><label className="label">Location</label><input type="text" value={editForm.location||''} onChange={(e)=>setEditForm({...editForm,location:e.target.value})} className="input" /></div>
              </div>
              <div><label className="label">Bio</label><textarea value={editForm.bio||''} onChange={(e)=>setEditForm({...editForm,bio:e.target.value})} className="input min-h-[80px]" /></div>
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
