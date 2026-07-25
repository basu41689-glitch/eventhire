import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Save, Star, Briefcase, Calendar, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Application, Event } from '../lib/types'
import { formatDate, formatCurrency, cn } from '../lib/utils'
import Avatar from '../components/Avatar'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

interface AppWithEvent extends Application { events?: Event }

export default function Profile() {
  const { profile, user, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name:'', phone:'', location:'', bio:'' })
  const [skillsInput, setSkillsInput] = useState('')
  const [experienceYears, setExperienceYears] = useState(0)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [apps, setApps] = useState<AppWithEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    if (profile) {
      setForm({ full_name: profile.full_name||'', phone: profile.phone||'', location: profile.location||'', bio: profile.bio||'' })
      setSkillsInput((profile.skills||[]).join(', '))
      setExperienceYears(profile.experience_years||0)
    }
    async function loadApps() {
      if (!user) return
      const { data, error } = await supabase.from('applications').select('*, events(title, start_time, venue, city, pay_rate, currency)').eq('worker_id', user.id).order('applied_at',{ascending:false})
      if (!error) setApps((data as AppWithEvent[]) || [])
      setLoading(false)
    }
    loadApps()
  }, [user, profile, navigate])

  async function handleSave() {
    if (!user) return
    setSaving(true); setSaved(false)
    const skills = skillsInput.split(',').map((s)=>s.trim()).filter(Boolean)
    const { error } = await supabase.from('profiles').update({ ...form, skills, experience_years: experienceYears, updated_at: new Date().toISOString() }).eq('id', user.id)
    setSaving(false)
    if (error) return
    await refreshProfile()
    setSaved(true); setTimeout(()=>setSaved(false), 3000)
  }

  if (!profile) return <Spinner label="Loading profile..." />

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8"><h1 className="font-display font-bold text-3xl text-gray-900">My Profile</h1><p className="text-gray-500">Manage your personal information and view your activity</p></div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-center gap-4 mb-6">
              <Avatar name={profile.full_name || profile.email} src={profile.avatar_url} size="xl" />
              <div><h2 className="font-display font-bold text-xl text-gray-900">{profile.full_name || 'Unnamed'}</h2><p className="text-sm text-gray-500">{profile.email}</p><span className={cn('badge mt-1', profile.role==='admin'?'badge-error':profile.role==='organizer'?'badge-primary':'badge-gray')}>{profile.role}</span></div>
            </div>
            {saved && <div className="mb-4 p-3 rounded-xl bg-success-50 border border-success-200 text-sm text-success-700">Profile saved successfully!</div>}
            <div className="space-y-4">
              <div><label className="label">Full Name</label><input type="text" value={form.full_name} onChange={(e)=>setForm({...form,full_name:e.target.value})} className="input" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Phone</label><input type="text" value={form.phone} onChange={(e)=>setForm({...form,phone:e.target.value})} className="input" /></div>
                <div><label className="label">Location</label><input type="text" value={form.location} onChange={(e)=>setForm({...form,location:e.target.value})} className="input" /></div>
              </div>
              <div><label className="label">Skills (comma-separated)</label><input type="text" value={skillsInput} onChange={(e)=>setSkillsInput(e.target.value)} className="input" placeholder="e.g. Photography, Security, Catering" /></div>
              <div><label className="label">Experience (years)</label><input type="number" value={experienceYears} onChange={(e)=>setExperienceYears(parseInt(e.target.value)||0)} className="input" /></div>
              <div><label className="label">Bio</label><textarea value={form.bio} onChange={(e)=>setForm({...form,bio:e.target.value})} className="input min-h-[100px]" /></div>
              <button onClick={handleSave} className="btn-primary" disabled={saving}><Save size={18} /> {saving?'Saving...':'Save Profile'}</button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Stats</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center"><Briefcase size={18} className="text-primary-600" /></div><div><div className="text-2xl font-bold text-gray-900">{apps.length}</div><div className="text-xs text-gray-500">Applications</div></div></div>
              {profile.avg_rating ? <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-accent-100 flex items-center justify-center"><Star size={18} className="text-accent-600" /></div><div><div className="text-2xl font-bold text-gray-900">{profile.avg_rating}★</div><div className="text-xs text-gray-500">Average Rating</div></div></div> : null}
              {profile.experience_years ? <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-success-100 flex items-center justify-center"><Calendar size={18} className="text-success-600" /></div><div><div className="text-2xl font-bold text-gray-900">{profile.experience_years}</div><div className="text-xs text-gray-500">Years Experience</div></div></div> : null}
            </div>
          </div>
        </div>
      </div>

      {profile.role === 'worker' && (
        <div className="mt-8">
          <h3 className="font-display font-bold text-xl text-gray-900 mb-4">Recent Applications</h3>
          {loading ? <Spinner label="Loading..." /> : apps.length === 0 ? <EmptyState icon={Briefcase} title="No Applications Yet" description="Browse events and apply to get started." /> : (
            <div className="space-y-3">
              {apps.slice(0,5).map((app) => (
                <div key={app.id} className="card p-4 flex items-center justify-between">
                  <div><div className="font-medium text-gray-900">{app.events?.title || 'Unknown Event'}</div><div className="text-sm text-gray-500">{formatDate(app.events?.start_time ?? null)} · {app.events?.venue || 'TBD'}{app.events?.city ? `, ${app.events.city}` : ''}</div></div>
                  <div className="flex items-center gap-3"><span className="text-sm font-medium text-gray-700">{app.events?.pay_rate ? formatCurrency(app.events.pay_rate, app.events.currency) : ''}</span><span className={cn('badge', app.status==='hired'?'badge-success':app.status==='rejected'?'badge-error':'badge-gray')}>{app.status}</span></div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
