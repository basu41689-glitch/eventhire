import { useEffect, useState } from 'react'
import { Save, CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { SiteContent } from '../lib/types'
import Spinner from '../components/Spinner'

export default function AdminSettings() {
  const { user } = useAuth()
  const [content, setContent] = useState<Record<string,string>>({})
  const [rawContent, setRawContent] = useState<SiteContent[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    async function loadData() {
      const { data, error } = await supabase.from('site_content').select('*').order('section, key')
      if (error) { setLoading(false); return }
      setRawContent((data as SiteContent[]) || [])
      const map: Record<string,string> = {}
      ;(data as SiteContent[]||[]).forEach((item) => { if (item.type==='text'||item.type==='textarea') map[`${item.section}.${item.key}`] = String(item.value) })
      setContent(map); setLoading(false)
    }
    loadData()
  }, [])

  async function handleSave() {
    setSaving(true); setSaved(false)
    let allOk = true
    for (const [key, value] of Object.entries(content)) {
      const [section, keyName] = key.split('.')
      const item = rawContent.find((c)=>c.section===section && c.key===keyName)
      if (item) { const { error } = await supabase.from('site_content').update({ value, updated_by: user?.id, updated_at: new Date().toISOString() }).eq('id', item.id); if (error) allOk = false }
    }
    setSaving(false)
    if (allOk) { setSaved(true); setTimeout(()=>setSaved(false), 3000) }
  }

  if (loading) return <Spinner label="Loading settings..." />

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="font-display font-bold text-3xl text-gray-900">Site Content Settings</h1><p className="text-gray-500">Manage all landing page text and content</p></div>
        <button onClick={handleSave} className="btn-primary" disabled={saving}><Save size={18} /> {saving?'Saving...':'Save Changes'}</button>
      </div>
      {saved && <div className="mb-4 p-3 rounded-xl bg-success-50 border border-success-200 flex items-center gap-2 text-sm text-success-700"><CheckCircle2 size={18} /> Changes saved successfully!</div>}
      <div className="card p-6 space-y-5">
        {Object.entries(content).map(([key, value]) => {
          const item = rawContent.find((c)=>`${c.section}.${c.key}`===key)
          const isTextarea = item?.type === 'textarea'
          return <div key={key}><label className="label">{item?.label || key}</label>{isTextarea ? <textarea value={value} onChange={(e)=>setContent({...content,[key]:e.target.value})} className="input min-h-[80px]" /> : <input type="text" value={value} onChange={(e)=>setContent({...content,[key]:e.target.value})} className="input" />}</div>
        })}
      </div>
    </div>
  )
}
