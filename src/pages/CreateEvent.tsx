import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, AlertCircle, Plus, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'

const categories = ['Wedding','Seminar','Conference','Concert','Corporate','Exhibition','Other']

export default function CreateEvent() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ title:'',description:'',category:'Wedding',venue:'',address:'',city:'',start_time:'',end_time:'',pay_rate:'',headcount:'1',required_experience:'0',image_url:'' })
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function addSkill() { const t = skillInput.trim(); if (t && !skills.includes(t)) { setSkills([...skills,t]); setSkillInput('') } }
  function removeSkill(skill: string) { setSkills(skills.filter((s)=>s!==skill)) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setError(null)
    if (!user) { setError('You must be signed in to create an event'); return }
    if (!form.title || !form.venue || !form.start_time) { setError('Title, venue, and start time are required'); return }
    setLoading(true)
    const { error } = await supabase.from('events').insert({
      organizer_id: user.id, title:form.title, description:form.description, category:form.category, venue:form.venue, address:form.address, city:form.city,
      start_time: form.start_time ? new Date(form.start_time).toISOString() : null,
      end_time: form.end_time ? new Date(form.end_time).toISOString() : null,
      pay_rate: parseFloat(form.pay_rate)||0, currency:'INR', headcount: parseInt(form.headcount)||1, required_skills:skills, required_experience: parseInt(form.required_experience)||0, status:'open', image_url:form.image_url,
    })
    setLoading(false)
    if (error) setError(error.message); else navigate('/organizer/events')
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={()=>navigate('/organizer')} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 mb-6"><ArrowLeft size={16} /> Back to Dashboard</button>
      <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">Create New Event</h1>
      <p className="text-gray-500 mb-8">Fill in the details to post a new event job</p>
      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        {error && <div className="p-3 rounded-xl bg-error-50 border border-error-200 flex items-center gap-2 text-sm text-error-700"><AlertCircle size={18} /> {error}</div>}
        <div><label className="label">Event Title *</label><input type="text" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} className="input" placeholder="e.g. Wedding Bartender Needed" required /></div>
        <div><label className="label">Description</label><textarea value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} className="input min-h-[100px]" placeholder="Describe the event and what you need..." /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="label">Category</label><select value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} className="input">{categories.map((cat)=><option key={cat} value={cat}>{cat}</option>)}</select></div>
          <div><label className="label">City</label><input type="text" value={form.city} onChange={(e)=>setForm({...form,city:e.target.value})} className="input" placeholder="e.g. Mumbai" /></div>
        </div>
        <div><label className="label">Venue *</label><input type="text" value={form.venue} onChange={(e)=>setForm({...form,venue:e.target.value})} className="input" placeholder="e.g. Grand Hyatt Mumbai" required /></div>
        <div><label className="label">Address</label><input type="text" value={form.address} onChange={(e)=>setForm({...form,address:e.target.value})} className="input" placeholder="Full venue address" /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="label">Start Date & Time *</label><input type="datetime-local" value={form.start_time} onChange={(e)=>setForm({...form,start_time:e.target.value})} className="input" required /></div>
          <div><label className="label">End Date & Time</label><input type="datetime-local" value={form.end_time} onChange={(e)=>setForm({...form,end_time:e.target.value})} className="input" /></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div><label className="label">Pay Rate (₹)</label><input type="number" value={form.pay_rate} onChange={(e)=>setForm({...form,pay_rate:e.target.value})} className="input" placeholder="0" min="0" /></div>
          <div><label className="label">Headcount</label><input type="number" value={form.headcount} onChange={(e)=>setForm({...form,headcount:e.target.value})} className="input" placeholder="1" min="1" /></div>
          <div><label className="label">Min Experience (years)</label><input type="number" value={form.required_experience} onChange={(e)=>setForm({...form,required_experience:e.target.value})} className="input" placeholder="0" min="0" /></div>
        </div>
        <div>
          <label className="label">Required Skills</label>
          <div className="flex gap-2"><input type="text" value={skillInput} onChange={(e)=>setSkillInput(e.target.value)} onKeyDown={(e)=>e.key==='Enter'&&(e.preventDefault(),addSkill())} className="input" placeholder="Add a skill and press Enter" /><button type="button" onClick={addSkill} className="btn-secondary"><Plus size={18} /></button></div>
          {skills.length > 0 && <div className="flex flex-wrap gap-2 mt-3">{skills.map((skill)=><span key={skill} className="badge-primary flex items-center gap-1">{skill}<button type="button" onClick={()=>removeSkill(skill)}><X size={12} /></button></span>)}</div>}
        </div>
        <div><label className="label">Image URL (optional)</label><input type="url" value={form.image_url} onChange={(e)=>setForm({...form,image_url:e.target.value})} className="input" placeholder="https://images.pexels.com/..." /></div>
        <button type="submit" className="btn-primary w-full" disabled={loading}>{loading ? 'Creating event...' : 'Create Event'}</button>
      </form>
    </div>
  )
}
