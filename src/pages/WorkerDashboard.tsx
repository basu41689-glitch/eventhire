import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, FileText, Star, Calendar, ArrowRight, Sparkles } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Application, Event } from '../lib/types'
import { formatDate } from '../lib/utils'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

interface AppWithEvent extends Application { events?: Event }

export default function WorkerDashboard() {
  const { user, profile } = useAuth()
  const [applications, setApplications] = useState<AppWithEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      if (!user) return
      const { data, error } = await supabase.from('applications').select('*, events!inner(*)').eq('worker_id', user.id).order('applied_at',{ascending:false}).limit(5)
      if (error) { setLoading(false); return }
      setApplications((data as AppWithEvent[]) || []); setLoading(false)
    }
    loadData()
  }, [user])

  if (loading) return <Spinner label="Loading dashboard..." />

  const stats = [
    { label:'Applications', value:applications.length, icon:FileText, color:'text-primary-600', bg:'bg-primary-100' },
    { label:'AI Trust Score', value:profile?.ai_score||0, icon:Sparkles, color:'text-accent-600', bg:'bg-accent-100' },
    { label:'Events Completed', value:profile?.events_completed||0, icon:Calendar, color:'text-success-600', bg:'bg-success-100' },
    { label:'Avg Rating', value:profile?.avg_rating?`${profile.avg_rating}★`:'N/A', icon:Star, color:'text-warning-600', bg:'bg-warning-100' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8"><h1 className="font-display font-bold text-3xl text-gray-900">Worker Dashboard</h1><p className="text-gray-500">Welcome back, {profile?.full_name}</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => <div key={s.label} className="card p-5"><div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div><div className="text-2xl font-bold text-gray-900">{s.value}</div><div className="text-sm text-gray-500">{s.label}</div></div>)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4"><h2 className="font-display font-bold text-lg text-gray-900">Recent Applications</h2><Link to="/worker/applications" className="text-sm text-primary-600 font-medium hover:text-primary-700">View All</Link></div>
          {applications.length === 0 ? <EmptyState icon={Briefcase} title="No Applications Yet" description="Browse events and apply to get started." action={<Link to="/events" className="btn-primary">Browse Events</Link>} /> : (
            <div className="space-y-3">
              {applications.map((app) => (
                <Link key={app.id} to={`/events/${app.event_id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0"><Briefcase className="w-5 h-5 text-primary-600" /></div>
                  <div className="flex-1 min-w-0"><div className="font-medium text-gray-900 truncate">{app.events?.title || 'Unknown Event'}</div><div className="text-xs text-gray-500">{formatDate(app.applied_at)}</div></div>
                  <span className={`badge ${app.status==='hired'?'badge-success':app.status==='rejected'?'badge-error':app.status==='shortlisted'?'badge-accent':'badge-gray'}`}>{app.status}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="card p-6">
          <h2 className="font-display font-bold text-lg text-gray-900 mb-4">Profile Status</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50"><span className="text-sm text-gray-600">Profile Completeness</span><span className="text-sm font-semibold text-gray-900">{[profile?.full_name,profile?.phone,profile?.location,profile?.bio,profile?.skills?.length,profile?.experience_years].filter(Boolean).length}/6</span></div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50"><span className="text-sm text-gray-600">Skills Listed</span><span className="text-sm font-semibold text-gray-900">{profile?.skills?.length||0}</span></div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50"><span className="text-sm text-gray-600">OTP Verified</span><span className={`text-sm font-semibold ${profile?.otp_verified?'text-success-600':'text-gray-400'}`}>{profile?.otp_verified?'Yes':'No'}</span></div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50"><span className="text-sm text-gray-600">AI Analyzed</span><span className={`text-sm font-semibold ${profile?.ai_analyzed_at?'text-success-600':'text-gray-400'}`}>{profile?.ai_analyzed_at?'Yes':'No'}</span></div>
            <Link to="/profile" className="btn-secondary w-full mt-4">Edit Profile <ArrowRight size={16} /></Link>
          </div>
        </div>
      </div>
    </div>
  )
}
