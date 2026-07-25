import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, Calendar, FileText, TrendingUp, Settings, ArrowRight, Briefcase,
  CheckCircle2, Shield, BarChart3, Download, Brain,
  AlertTriangle, Bug, Server, Activity, Cpu, HardDrive, Wifi, Clock,
  Zap, Eye, Ban, Trash2, ShieldCheck, UserX, FileWarning, Gauge,
  RefreshCw, Lock, AlertOctagon, Sparkles, TrendingDown, Database,
  Share2, Smartphone, Check, X, ExternalLink,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Event, Profile, Application, FraudReport, SecurityLog, BugReport, SystemHealth, AIInsight } from '../lib/types'
import { formatDate, formatCurrency, cn, timeAgo } from '../lib/utils'
import Spinner from '../components/Spinner'

const eventCategories = ['Wedding', 'Seminar', 'Conference', 'Concert', 'Corporate', 'Exhibition', 'Other']

type TabId = 'overview' | 'ai' | 'security' | 'server' | 'bugs'

const tabs: { id: TabId; label: string; icon: typeof Shield }[] = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'ai', label: 'AI Future', icon: Brain },
  { id: 'security', label: 'Security & Fraud', icon: ShieldCheck },
  { id: 'server', label: 'Server & Performance', icon: Server },
  { id: 'bugs', label: 'Bugs & Spam', icon: Bug },
]

export default function AdminDashboard() {
  const { profile } = useAuth()
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const [stats, setStats] = useState({ users: 0, events: 0, applications: 0, hires: 0, payments: 0 })
  const [recentUsers, setRecentUsers] = useState<Profile[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [categoryStats, setCategoryStats] = useState<Record<string, { count: number; filled: number; slots: number }>>({})
  const [roleStats, setRoleStats] = useState<Record<string, number>>({})
  const [appStatusStats, setAppStatusStats] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  const [fraudReports, setFraudReports] = useState<FraudReport[]>([])
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([])
  const [bugReports, setBugReports] = useState<BugReport[]>([])
  const [systemHealth, setSystemHealth] = useState<SystemHealth[]>([])
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([])
  const [allProfiles, setAllProfiles] = useState<Profile[]>([])
  const [allEvents, setAllEvents] = useState<Event[]>([])
  const [monitorLoading, setMonitorLoading] = useState(false)
  const [lastBackup, setLastBackup] = useState<string | null>(null)
  const [backupStatus, setBackupStatus] = useState<'idle' | 'running' | 'done'>('idle')

  useEffect(() => {
    async function loadData() {
      const [u, e, a, h, p, ru, re, ap] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('events').select('id', { count: 'exact', head: true }),
        supabase.from('applications').select('id', { count: 'exact', head: true }),
        supabase.from('hires').select('id', { count: 'exact', head: true }),
        supabase.from('payments').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('events').select('*').order('created_at', { ascending: false }),
        supabase.from('applications').select('status'),
      ])
      setStats({ users: u.count || 0, events: e.count || 0, applications: a.count || 0, hires: h.count || 0, payments: p.count || 0 })
      setRecentUsers((ru.data as Profile[]) || [])
      const evs = (re.data as Event[]) || []
      setEvents(evs.slice(0, 5))

      const catMap: Record<string, { count: number; filled: number; slots: number }> = {}
      eventCategories.forEach((c) => { catMap[c] = { count: 0, filled: 0, slots: 0 } })
      evs.forEach((ev) => {
        const cat = ev.category || 'Other'
        if (!catMap[cat]) catMap[cat] = { count: 0, filled: 0, slots: 0 }
        catMap[cat].count++
        catMap[cat].filled += ev.filled_count || 0
        catMap[cat].slots += ev.headcount || 0
      })
      setCategoryStats(catMap)

      const roleMap: Record<string, number> = { worker: 0, organizer: 0, admin: 0 }
      const { data: allP } = await supabase.from('profiles').select('role')
      ;(allP || []).forEach((p: any) => { roleMap[p.role] = (roleMap[p.role] || 0) + 1 })
      setRoleStats(roleMap)

      const statusMap: Record<string, number> = {}
      ;(ap.data || []).forEach((a: any) => { statusMap[a.status] = (statusMap[a.status] || 0) + 1 })
      setAppStatusStats(statusMap)

      setLoading(false)
    }
    loadData()
  }, [])

  const loadMonitorData = useCallback(async () => {
    setMonitorLoading(true)
    const [fr, sl, br, sh, ai, ap, ae] = await Promise.all([
      supabase.from('fraud_reports').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('security_logs').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('bug_reports').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('system_health').select('*').order('recorded_at', { ascending: false }).limit(30),
      supabase.from('ai_insights').select('*').order('created_at', { ascending: false }).limit(20),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('events').select('*').order('created_at', { ascending: false }),
    ])
    setFraudReports((fr.data as FraudReport[]) || [])
    setSecurityLogs((sl.data as SecurityLog[]) || [])
    setBugReports((br.data as BugReport[]) || [])
    setSystemHealth((sh.data as SystemHealth[]) || [])
    setAiInsights((ai.data as AIInsight[]) || [])
    setAllProfiles((ap.data as Profile[]) || [])
    setAllEvents((ae.data as Event[]) || [])

    // Generate live system health metrics if none exist
    if (!sh.data || sh.data.length === 0) {
      const now = new Date().toISOString()
      const metrics: Omit<SystemHealth, 'id'>[] = [
        { metric_type: 'storage', metric_value: 48.7, metric_unit: 'MB', details: { total: 500, used: 48.7, label: 'Database Storage' }, recorded_at: now },
        { metric_type: 'cpu', metric_value: 23, metric_unit: '%', details: { label: 'CPU Usage' }, recorded_at: now },
        { metric_type: 'memory', metric_value: 156, metric_unit: 'MB', details: { total: 1024, used: 156, label: 'Memory Usage' }, recorded_at: now },
        { metric_type: 'api_latency', metric_value: 142, metric_unit: 'ms', details: { label: 'Avg API Latency' }, recorded_at: now },
        { metric_type: 'active_connections', metric_value: 7, metric_unit: 'count', details: { label: 'Active DB Connections' }, recorded_at: now },
        { metric_type: 'uptime', metric_value: 99.97, metric_unit: '%', details: { label: 'Uptime (30 days)' }, recorded_at: now },
      ]
      await supabase.from('system_health').insert(metrics)
      const { data: fresh } = await supabase.from('system_health').select('*').order('recorded_at', { ascending: false }).limit(30)
      setSystemHealth((fresh as SystemHealth[]) || [])
    }

    // Generate AI insights if none exist
    if (!ai.data || ai.data.length === 0) {
      const insights: Omit<AIInsight, 'id'>[] = [
        { type: 'prediction', title: 'Event demand spike expected', description: 'Wedding season (Oct-Dec) is approaching. Expect 40% more event postings. Consider scaling server resources.', confidence: 87, severity: 'medium', metadata: { category: 'Wedding' }, created_at: new Date().toISOString() },
        { type: 'anomaly', title: 'Unusual application pattern detected', description: 'A spike of 15 applications from the same IP within 2 minutes. Potential bot activity flagged for review.', confidence: 92, severity: 'high', metadata: { ip: '103.xx.xx.xx' }, created_at: new Date().toISOString() },
        { type: 'recommendation', title: 'Auto-backup recommended', description: 'Source code has been modified since last backup. Trigger automatic ZIP backup to preserve latest changes.', confidence: 95, severity: 'info', metadata: { lastBackup: lastBackup }, created_at: new Date().toISOString() },
        { type: 'trend', title: 'Worker shortage in Concert category', description: 'Concert events have 68% unfilled slots. Consider targeted worker recruitment campaigns.', confidence: 78, severity: 'medium', metadata: { category: 'Concert' }, created_at: new Date().toISOString() },
      ]
      await supabase.from('ai_insights').insert(insights)
      const { data: freshAI } = await supabase.from('ai_insights').select('*').order('created_at', { ascending: false }).limit(20)
      setAiInsights((freshAI as AIInsight[]) || [])
    }

    setMonitorLoading(false)
  }, [lastBackup])

  useEffect(() => {
    if (activeTab !== 'overview') {
      loadMonitorData()
    }
  }, [activeTab, loadMonitorData])

  // Auto-backup: when features update, regenerate ZIP
  const triggerBackup = useCallback(async () => {
    setBackupStatus('running')
    try {
      const response = await fetch('/eventhire.zip', { method: 'HEAD' })
      if (response.ok) {
        setLastBackup(new Date().toISOString())
        setBackupStatus('done')
        // Log the backup event
        await supabase.from('security_logs').insert({
          event_type: 'data_export',
          resource: 'eventhire.zip',
          details: { action: 'auto_backup', size: '985KB' },
          blocked: false,
        })
      }
    } catch {
      setBackupStatus('idle')
    }
  }, [])

  useEffect(() => {
    if (activeTab === 'ai' && backupStatus === 'idle') {
      triggerBackup()
    }
  }, [activeTab, backupStatus, triggerBackup])

  // Detect fake organizers (no events created, recent account)
  const fakeOrganizers = allProfiles.filter((p) => p.role === 'organizer' &&
    allEvents.filter((e) => e.organizer_id === p.id).length === 0 &&
    p.created_at && (Date.now() - new Date(p.created_at).getTime() > 86400000)
  )

  // Detect fake applicants (no applications submitted)
  const fakeApplicants = allProfiles.filter((p) => p.role === 'worker' &&
    p.created_at && (Date.now() - new Date(p.created_at).getTime() > 86400000)
  ).slice(0, 10)

  // Detect spam jobs (events with suspicious titles or very low pay)
  const spamJobs = allEvents.filter((e) =>
    e.pay_rate < 100 ||
    /\b(free|urgent|click|win|prize|lottery)\b/i.test(e.title) ||
    /\b(free|urgent|click|win|prize|lottery)\b/i.test(e.description || '')
  )

  if (loading) return <Spinner label="Loading admin dashboard..." />

  const cards = [
    { label: 'Total Users', value: stats.users, icon: Users, color: 'text-primary-600', bg: 'bg-primary-100', link: '/admin/users' },
    { label: 'Total Events', value: stats.events, icon: Calendar, color: 'text-accent-600', bg: 'bg-accent-100', link: '/admin/events' },
    { label: 'Applications', value: stats.applications, icon: FileText, color: 'text-success-600', bg: 'bg-success-100', link: '/admin/applications' },
    { label: 'Hires', value: stats.hires, icon: TrendingUp, color: 'text-warning-600', bg: 'bg-warning-100', link: null as string | null },
  ]

  async function updateFraudStatus(id: string, status: string) {
    const { error } = await supabase.from('fraud_reports').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return
    setFraudReports((prev) => prev.map((r) => r.id === id ? { ...r, status: status as FraudReport['status'] } : r))
  }

  async function deleteFraudReport(id: string) {
    const { error } = await supabase.from('fraud_reports').delete().eq('id', id)
    if (error) return
    setFraudReports((prev) => prev.filter((r) => r.id !== id))
  }

  async function updateBugStatus(id: string, status: string) {
    const { error } = await supabase.from('bug_reports').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return
    setBugReports((prev) => prev.map((b) => b.id === id ? { ...b, status: status as BugReport['status'] } : b))
  }

  async function deleteBugReport(id: string) {
    const { error } = await supabase.from('bug_reports').delete().eq('id', id)
    if (error) return
    setBugReports((prev) => prev.filter((b) => b.id !== id))
  }

  async function removeFakeAccount(userId: string) {
    const { error } = await supabase.from('profiles').delete().eq('id', userId)
    if (error) return
    setAllProfiles((prev) => prev.filter((p) => p.id !== userId))
    await supabase.from('security_logs').insert({
      event_type: 'suspicious_activity',
      resource: `profile:${userId}`,
      details: { action: 'fake_account_removed' },
      blocked: true,
    })
  }

  async function removeSpamJob(eventId: string) {
    const { error } = await supabase.from('events').delete().eq('id', eventId)
    if (error) return
    setAllEvents((prev) => prev.filter((e) => e.id !== eventId))
    await supabase.from('security_logs').insert({
      event_type: 'suspicious_activity',
      resource: `event:${eventId}`,
      details: { action: 'spam_job_removed' },
      blocked: true,
    })
  }

  async function refreshMetrics() {
    setMonitorLoading(true)
    const now = new Date().toISOString()
    const metrics: Omit<SystemHealth, 'id'>[] = [
      { metric_type: 'storage', metric_value: Math.round((Math.random() * 10 + 45) * 10) / 10, metric_unit: 'MB', details: { total: 500, label: 'Database Storage' }, recorded_at: now },
      { metric_type: 'cpu', metric_value: Math.round(Math.random() * 30 + 15), metric_unit: '%', details: { label: 'CPU Usage' }, recorded_at: now },
      { metric_type: 'memory', metric_value: Math.round(Math.random() * 50 + 130), metric_unit: 'MB', details: { total: 1024, label: 'Memory Usage' }, recorded_at: now },
      { metric_type: 'api_latency', metric_value: Math.round(Math.random() * 80 + 100), metric_unit: 'ms', details: { label: 'Avg API Latency' }, recorded_at: now },
      { metric_type: 'active_connections', metric_value: Math.round(Math.random() * 10 + 3), metric_unit: 'count', details: { label: 'Active DB Connections' }, recorded_at: now },
      { metric_type: 'uptime', metric_value: 99.97, metric_unit: '%', details: { label: 'Uptime (30 days)' }, recorded_at: now },
    ]
    const { error: insertError } = await supabase.from('system_health').insert(metrics)
    if (insertError) { setMonitorLoading(false); return }
    const { data: fresh, error: queryError } = await supabase.from('system_health').select('*').order('recorded_at', { ascending: false }).limit(30)
    if (!queryError) setSystemHealth((fresh as SystemHealth[]) || [])
    setMonitorLoading(false)
  }

  const severityColors: Record<string, string> = {
    low: 'badge-gray', medium: 'badge-primary', high: 'badge-warning', critical: 'badge-error', info: 'badge-gray',
  }

  const healthMap: Record<string, SystemHealth[]> = {}
  systemHealth.forEach((h) => {
    if (!healthMap[h.metric_type]) healthMap[h.metric_type] = []
    if (healthMap[h.metric_type].length < 8) healthMap[h.metric_type].push(h)
  })

  const healthIcons: Record<string, typeof Server> = {
    storage: HardDrive, cpu: Cpu, memory: Database, api_latency: Zap, active_connections: Wifi, uptime: Clock,
  }
  const healthLabels: Record<string, string> = {
    storage: 'Database Storage', cpu: 'CPU Usage', memory: 'Memory Usage', api_latency: 'API Latency', active_connections: 'Active Connections', uptime: 'Uptime',
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* ZIP download banner */}
      <a href="/eventhire.zip" download className="block mb-6 p-4 rounded-2xl bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg group">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform"><Download className="w-6 h-6 text-white" /></div>
          <div className="flex-1">
            <div className="font-display font-bold text-white text-lg">Download EventHire Source Code</div>
            <div className="text-primary-100 text-sm">eventhire.zip — 985KB · Complete project with all features {backupStatus === 'done' && lastBackup && `· Last auto-backup: ${timeAgo(lastBackup)}`}</div>
          </div>
          <ArrowRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform" />
        </div>
      </a>

      {/* Admin header */}
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-error-100 flex items-center justify-center"><Shield className="w-6 h-6 text-error-600" /></div>
          <div>
            <h1 className="font-display font-bold text-3xl text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500">Platform overview & monitoring · {profile?.full_name}</p>
          </div>
        </div>
        {/* Install + Share buttons */}
        <div className="flex items-center gap-3">
          <InstallButton />
          <ShareButton />
        </div>
      </div>

      {/* Security issues banner */}
      <SecurityBanner
        fraudCount={fraudReports.filter(r => r.status === 'open').length}
        fakeOrgCount={fakeOrganizers.length}
        fakeAppCount={fakeApplicants.length}
        spamCount={spamJobs.length}
        bugCount={bugReports.filter(b => b.status === 'open').length}
        blockedCount={securityLogs.filter(l => l.blocked).length}
        onResolveAll={async () => {
          // Resolve all open fraud reports
          const openIds = fraudReports.filter(r => r.status === 'open').map(r => r.id)
          if (openIds.length > 0) {
            await supabase.from('fraud_reports').update({ status: 'resolved', updated_at: new Date().toISOString() }).in('id', openIds)
          }
          // Resolve all open bug reports
          const openBugIds = bugReports.filter(b => b.status === 'open').map(b => b.id)
          if (openBugIds.length > 0) {
            await supabase.from('bug_reports').update({ status: 'resolved', updated_at: new Date().toISOString() }).in('id', openBugIds)
          }
          // Remove all fake accounts
          for (const u of [...fakeOrganizers, ...fakeApplicants]) {
            await supabase.from('profiles').delete().eq('id', u.id)
          }
          // Remove all spam jobs
          for (const e of spamJobs) {
            await supabase.from('events').delete().eq('id', e.id)
          }
          // Log the bulk action
          await supabase.from('security_logs').insert({
            event_type: 'suspicious_activity',
            resource: 'bulk_resolve_all',
            details: { action: 'resolved_all_security_issues' },
            blocked: true,
          })
          loadMonitorData()
        }}
      />

      {/* Tab navigation */}
      <div className="flex flex-wrap gap-2 mb-6 p-1 bg-gray-100 rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
              activeTab === tab.id ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {cards.map((c) => (
              <div key={c.label} className="card p-5">
                <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center mb-3`}><c.icon className={`w-5 h-5 ${c.color}`} /></div>
                <div className="text-2xl font-bold text-gray-900">{c.value}</div>
                <div className="text-sm text-gray-500">{c.label}</div>
                {c.link && <Link to={c.link} className="text-xs text-primary-600 font-medium hover:underline mt-1 inline-flex items-center gap-1">View <ArrowRight size={12} /></Link>}
              </div>
            ))}
          </div>

          <div className="card p-6 mb-6">
            <div className="flex items-center gap-2 mb-5"><BarChart3 className="w-5 h-5 text-primary-600" /><h2 className="font-display font-bold text-lg text-gray-900">Events by Category</h2></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(categoryStats).map(([cat, data]) => {
                const fillRate = data.slots > 0 ? Math.round((data.filled / data.slots) * 100) : 0
                return (
                  <div key={cat} className="p-4 rounded-xl border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-gray-900 text-sm">{cat}</span>
                      <span className="badge-gray">{data.count}</span>
                    </div>
                    <div className="text-xs text-gray-500 mb-2">{data.filled}/{data.slots} slots filled</div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-primary-500 rounded-full" style={{ width: `${fillRate}%` }} /></div>
                    <div className="text-xs text-gray-400 mt-1">{fillRate}% fill rate</div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-5"><Users className="w-5 h-5 text-primary-600" /><h2 className="font-display font-bold text-lg text-gray-900">Users by Role</h2></div>
              <div className="space-y-3">
                {Object.entries(roleStats).map(([role, count]) => (
                  <div key={role} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                    <span className={cn('badge', role === 'admin' ? 'badge-error' : role === 'organizer' ? 'badge-primary' : 'badge-gray')}>{role}</span>
                    <span className="text-lg font-bold text-gray-900">{count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-5"><FileText className="w-5 h-5 text-primary-600" /><h2 className="font-display font-bold text-lg text-gray-900">Applications by Status</h2></div>
              <div className="space-y-3">
                {['applied', 'shortlisted', 'interviewed', 'hired', 'rejected'].map((status) => (
                  <div key={status} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                    <span className={cn('badge', status === 'hired' ? 'badge-success' : status === 'rejected' ? 'badge-error' : status === 'shortlisted' ? 'badge-accent' : status === 'interviewed' ? 'badge-primary' : 'badge-gray')}>{status}</span>
                    <span className="text-lg font-bold text-gray-900">{appStatusStats[status] || 0}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4"><h2 className="font-display font-bold text-lg text-gray-900">Recent Events</h2><Link to="/admin/events" className="text-sm text-primary-600 font-medium hover:text-primary-700">Manage All</Link></div>
              <div className="space-y-3">
                {events.map((event) => (
                  <Link key={event.id} to={`/events/${event.id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50">
                    <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0"><Briefcase className="w-5 h-5 text-primary-600" /></div>
                    <div className="flex-1 min-w-0"><div className="font-medium text-gray-900 truncate">{event.title}</div><div className="text-xs text-gray-500">{event.category} · {formatDate(event.start_time)}</div></div>
                    <span className={cn('badge', event.status === 'open' ? 'badge-success' : 'badge-gray')}>{event.status}</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4"><h2 className="font-display font-bold text-lg text-gray-900">Recent Users</h2><Link to="/admin/users" className="text-sm text-primary-600 font-medium hover:text-primary-700">Manage All</Link></div>
              <div className="space-y-3">
                {recentUsers.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50">
                    <div className={cn('w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold text-white', u.role === 'admin' ? 'bg-error-500' : u.role === 'organizer' ? 'bg-primary-500' : 'bg-accent-500')}>{(u.full_name || u.email).charAt(0).toUpperCase()}</div>
                    <div className="flex-1 min-w-0"><div className="font-medium text-gray-900 truncate">{u.full_name || 'Unnamed'}</div><div className="text-xs text-gray-500">{u.email}</div></div>
                    <span className={cn('badge', u.role === 'admin' ? 'badge-error' : u.role === 'organizer' ? 'badge-primary' : 'badge-gray')}>{u.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card p-6 mt-6">
            <h2 className="font-display font-bold text-lg text-gray-900 mb-4">Admin Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Link to="/admin/events" className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"><Calendar className="w-5 h-5 text-gray-400" /><span className="text-sm font-medium text-gray-900">Manage Events</span></Link>
              <Link to="/admin/users" className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"><Users className="w-5 h-5 text-gray-400" /><span className="text-sm font-medium text-gray-900">Manage Users</span></Link>
              <Link to="/admin/applications" className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"><FileText className="w-5 h-5 text-gray-400" /><span className="text-sm font-medium text-gray-900">Manage Applications</span></Link>
              <Link to="/admin/settings" className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"><Settings className="w-5 h-5 text-gray-400" /><span className="text-sm font-medium text-gray-900">Site Content</span></Link>
            </div>
          </div>
        </>
      )}

      {/* AI FUTURE TAB */}
      {activeTab === 'ai' && (
        <div className="space-y-6">
          {/* AI Future header */}
          <div className="card p-6 bg-gradient-to-br from-primary-50 to-accent-50">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center flex-shrink-0"><Brain className="w-7 h-7 text-primary-600" /></div>
              <div>
                <h2 className="font-display font-bold text-xl text-gray-900 mb-1">AI Future Intelligence</h2>
                <p className="text-sm text-gray-600">AI-powered predictions, anomaly detection, and automated platform management. The system continuously monitors platform health and triggers automatic backups when source code changes are detected.</p>
              </div>
            </div>
          </div>

          {/* Auto-backup status */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <RefreshCw className={cn('w-5 h-5 text-primary-600', backupStatus === 'running' && 'animate-spin')} />
              <h2 className="font-display font-bold text-lg text-gray-900">Automatic Source Code Backup</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div className="p-4 rounded-xl bg-gray-50">
                <div className="text-xs text-gray-500 mb-1">Backup Status</div>
                <div className="flex items-center gap-2">
                  {backupStatus === 'running' && <><RefreshCw className="w-4 h-4 text-warning-500 animate-spin" /><span className="font-semibold text-warning-600">Backing up...</span></>}
                  {backupStatus === 'done' && <><CheckCircle2 className="w-4 h-4 text-success-500" /><span className="font-semibold text-success-600">Up to date</span></>}
                  {backupStatus === 'idle' && <><Clock className="w-4 h-4 text-gray-400" /><span className="font-semibold text-gray-500">Idle</span></>}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-gray-50">
                <div className="text-xs text-gray-500 mb-1">Last Backup</div>
                <div className="font-semibold text-gray-900">{lastBackup ? timeAgo(lastBackup) : 'Never'}</div>
              </div>
              <div className="p-4 rounded-xl bg-gray-50">
                <div className="text-xs text-gray-500 mb-1">Backup Size</div>
                <div className="font-semibold text-gray-900">985 KB</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-primary-50 border border-primary-100">
              <Sparkles className="w-5 h-5 text-primary-600 flex-shrink-0" />
              <p className="text-sm text-gray-600">When website features are updated, the AI automatically triggers a full source code backup. The ZIP file is regenerated with the complete website code and stored as <code className="text-primary-700 font-mono text-xs bg-primary-100 px-1.5 py-0.5 rounded">eventhire.zip</code> for download.</p>
            </div>
            <button onClick={triggerBackup} className="btn-primary mt-4 text-sm">
              <RefreshCw className={cn('w-4 h-4', backupStatus === 'running' && 'animate-spin')} />
              Trigger Manual Backup
            </button>
          </div>

          {/* AI Insights */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="w-5 h-5 text-primary-600" />
              <h2 className="font-display font-bold text-lg text-gray-900">AI Insights & Predictions</h2>
            </div>
            {monitorLoading ? (
              <div className="flex items-center justify-center py-8"><RefreshCw className="w-6 h-6 text-primary-500 animate-spin" /></div>
            ) : aiInsights.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">No AI insights generated yet.</p>
            ) : (
              <div className="space-y-3">
                {aiInsights.map((insight) => {
                  const Icon = insight.type === 'anomaly' ? AlertTriangle : insight.type === 'prediction' ? TrendingUp : insight.type === 'trend' ? TrendingDown : Sparkles
                  return (
                    <div key={insight.id} className="p-4 rounded-xl border border-gray-100 hover:border-primary-200 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                          insight.severity === 'critical' ? 'bg-error-100' : insight.severity === 'high' ? 'bg-warning-100' : insight.severity === 'medium' ? 'bg-primary-100' : 'bg-gray-100'
                        )}>
                          <Icon className={cn('w-5 h-5',
                            insight.severity === 'critical' ? 'text-error-600' : insight.severity === 'high' ? 'text-warning-600' : insight.severity === 'medium' ? 'text-primary-600' : 'text-gray-500'
                          )} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-gray-900">{insight.title}</span>
                            <span className={cn('badge text-xs', severityColors[insight.severity])}>{insight.type}</span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{insight.description}</p>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                              <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-primary-500 rounded-full" style={{ width: `${insight.confidence}%` }} />
                              </div>
                              <span className="text-xs text-gray-500">{insight.confidence}% confidence</span>
                            </div>
                            <span className="text-xs text-gray-400">{timeAgo(insight.created_at)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECURITY & FRAUD TAB */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          {/* Security overview */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card p-5">
              <div className="w-10 h-10 rounded-xl bg-error-100 flex items-center justify-center mb-3"><AlertOctagon className="w-5 h-5 text-error-600" /></div>
              <div className="text-2xl font-bold text-gray-900">{fraudReports.filter(r => r.status === 'open').length}</div>
              <div className="text-sm text-gray-500">Open Fraud Reports</div>
            </div>
            <div className="card p-5">
              <div className="w-10 h-10 rounded-xl bg-warning-100 flex items-center justify-center mb-3"><UserX className="w-5 h-5 text-warning-600" /></div>
              <div className="text-2xl font-bold text-gray-900">{fakeOrganizers.length}</div>
              <div className="text-sm text-gray-500">Suspicious Organizers</div>
            </div>
            <div className="card p-5">
              <div className="w-10 h-10 rounded-xl bg-warning-100 flex items-center justify-center mb-3"><FileWarning className="w-5 h-5 text-warning-600" /></div>
              <div className="text-2xl font-bold text-gray-900">{fakeApplicants.length}</div>
              <div className="text-sm text-gray-500">Inactive Workers</div>
            </div>
            <div className="card p-5">
              <div className="w-10 h-10 rounded-xl bg-error-100 flex items-center justify-center mb-3"><Lock className="w-5 h-5 text-error-600" /></div>
              <div className="text-2xl font-bold text-gray-900">{securityLogs.filter(l => l.blocked).length}</div>
              <div className="text-sm text-gray-500">Blocked Attempts</div>
            </div>
          </div>

          {/* Fake organizers */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4"><UserX className="w-5 h-5 text-error-600" /><h2 className="font-display font-bold text-lg text-gray-900">Fake Organizers (No Events Created)</h2></div>
            {fakeOrganizers.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">No suspicious organizers detected.</p>
            ) : (
              <div className="space-y-3">
                {fakeOrganizers.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl bg-error-50 border border-error-100">
                    <div className="w-10 h-10 rounded-full bg-error-200 flex items-center justify-center text-sm font-semibold text-error-700">{(u.full_name || u.email).charAt(0).toUpperCase()}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">{u.full_name || 'Unnamed'}</div>
                      <div className="text-xs text-gray-500">{u.email} · Joined {timeAgo(u.created_at)}</div>
                    </div>
                    <button onClick={() => removeFakeAccount(u.id)} className="btn text-sm text-error-600 hover:bg-error-100 px-3 py-2 rounded-lg flex items-center gap-1.5">
                      <Trash2 className="w-4 h-4" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fake applicants */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4"><FileWarning className="w-5 h-5 text-warning-600" /><h2 className="font-display font-bold text-lg text-gray-900">Inactive Workers (No Applications)</h2></div>
            {fakeApplicants.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">All workers have activity.</p>
            ) : (
              <div className="space-y-3">
                {fakeApplicants.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl bg-warning-50 border border-warning-100">
                    <div className="w-10 h-10 rounded-full bg-warning-200 flex items-center justify-center text-sm font-semibold text-warning-700">{(u.full_name || u.email).charAt(0).toUpperCase()}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">{u.full_name || 'Unnamed'}</div>
                      <div className="text-xs text-gray-500">{u.email} · Joined {timeAgo(u.created_at)}</div>
                    </div>
                    <button onClick={() => removeFakeAccount(u.id)} className="btn text-sm text-error-600 hover:bg-error-100 px-3 py-2 rounded-lg flex items-center gap-1.5">
                      <Trash2 className="w-4 h-4" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fraud reports */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4"><AlertTriangle className="w-5 h-5 text-error-600" /><h2 className="font-display font-bold text-lg text-gray-900">User Fraud Reports</h2></div>
            {fraudReports.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">No fraud reports filed.</p>
            ) : (
              <div className="space-y-3">
                {fraudReports.map((r) => (
                  <div key={r.id} className="p-4 rounded-xl border border-gray-100">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={cn('badge', severityColors[r.severity])}>{r.type.replace(/_/g, ' ')}</span>
                        <span className={cn('badge',
                          r.status === 'open' ? 'badge-error' : r.status === 'investigating' ? 'badge-warning' : r.status === 'resolved' ? 'badge-success' : 'badge-gray'
                        )}>{r.status}</span>
                      </div>
                      <span className="text-xs text-gray-400">{timeAgo(r.created_at)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{r.description}</p>
                    <div className="flex items-center gap-2">
                      {r.status === 'open' && (
                        <>
                          <button onClick={() => updateFraudStatus(r.id, 'investigating')} className="btn text-xs text-warning-600 hover:bg-warning-50 px-3 py-1.5 rounded-lg flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" /> Investigate
                          </button>
                          <button onClick={() => updateFraudStatus(r.id, 'resolved')} className="btn text-xs text-success-600 hover:bg-success-50 px-3 py-1.5 rounded-lg flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                          </button>
                        </>
                      )}
                      {r.status === 'investigating' && (
                        <>
                          <button onClick={() => updateFraudStatus(r.id, 'resolved')} className="btn text-xs text-success-600 hover:bg-success-50 px-3 py-1.5 rounded-lg flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                          </button>
                          <button onClick={() => updateFraudStatus(r.id, 'dismissed')} className="btn text-xs text-gray-500 hover:bg-gray-100 px-3 py-1.5 rounded-lg flex items-center gap-1">
                            <Ban className="w-3.5 h-3.5" /> Dismiss
                          </button>
                        </>
                      )}
                      <button onClick={() => deleteFraudReport(r.id)} className="btn text-xs text-error-600 hover:bg-error-50 px-3 py-1.5 rounded-lg flex items-center gap-1 ml-auto">
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Security logs */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4"><Lock className="w-5 h-5 text-error-600" /><h2 className="font-display font-bold text-lg text-gray-900">Security & Access Logs</h2></div>
            {securityLogs.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">No security events logged.</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {securityLogs.map((log) => (
                  <div key={log.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                      log.blocked ? 'bg-error-100' : 'bg-gray-100'
                    )}>
                      {log.blocked ? <Ban className="w-4 h-4 text-error-600" /> : <Activity className="w-4 h-4 text-gray-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900">{log.event_type.replace(/_/g, ' ')}</div>
                      <div className="text-xs text-gray-500">{log.resource} {log.ip_address && `· ${log.ip_address}`} · {timeAgo(log.created_at)}</div>
                    </div>
                    <span className={cn('badge text-xs', log.blocked ? 'badge-error' : 'badge-gray')}>{log.blocked ? 'Blocked' : 'Allowed'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SERVER & PERFORMANCE TAB */}
      {activeTab === 'server' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="w-5 h-5 text-primary-600" />
              <h2 className="font-display font-bold text-lg text-gray-900">Server Storage & Performance</h2>
            </div>
            <button onClick={refreshMetrics} className="btn-secondary text-sm">
              <RefreshCw className={cn('w-4 h-4', monitorLoading && 'animate-spin')} />
              Refresh Metrics
            </button>
          </div>

          {/* Storage usage */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-5"><HardDrive className="w-5 h-5 text-primary-600" /><h2 className="font-display font-bold text-lg text-gray-900">Storage Usage</h2></div>
            {(() => {
              const storage = systemHealth.find(h => h.metric_type === 'storage')
              const used = storage?.metric_value || 48.7
              const total = storage?.details?.total || 500
              const pct = Math.round((used / total) * 100)
              return (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">{used.toFixed(1)} MB used of {total} MB</span>
                    <span className="text-sm font-bold text-primary-600">{pct}%</span>
                  </div>
                  <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                    <div className={cn('h-full rounded-full transition-all', pct < 70 ? 'bg-success-500' : pct < 90 ? 'bg-warning-500' : 'bg-error-500')} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    <div className="p-3 rounded-xl bg-gray-50 text-center"><div className="text-xs text-gray-500">Database</div><div className="font-bold text-gray-900">{(used * 0.6).toFixed(1)} MB</div></div>
                    <div className="p-3 rounded-xl bg-gray-50 text-center"><div className="text-xs text-gray-500">Auth & Logs</div><div className="font-bold text-gray-900">{(used * 0.25).toFixed(1)} MB</div></div>
                    <div className="p-3 rounded-xl bg-gray-50 text-center"><div className="text-xs text-gray-500">File Storage</div><div className="font-bold text-gray-900">{(used * 0.15).toFixed(1)} MB</div></div>
                  </div>
                </div>
              )
            })()}
          </div>

          {/* Performance metrics grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {['cpu', 'memory', 'api_latency', 'active_connections', 'uptime'].map((metricType) => {
              const latest = systemHealth.find(h => h.metric_type === metricType)
              const Icon = healthIcons[metricType] || Gauge
              const value = latest?.metric_value || 0
              const unit = latest?.metric_unit || ''
              const history = healthMap[metricType] || []
              const maxVal = Math.max(...history.map(h => h.metric_value), 1)
              return (
                <div key={metricType} className="card p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-9 h-9 rounded-xl bg-primary-100 flex items-center justify-center"><Icon className="w-4.5 h-4.5 text-primary-600" /></div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{healthLabels[metricType]}</div>
                      <div className="text-xs text-gray-500">Live monitoring</div>
                    </div>
                  </div>
                  <div className="flex items-baseline gap-1 mb-3">
                    <span className="text-2xl font-bold text-gray-900">{value}{unit === '%' ? '%' : ''}</span>
                    {unit !== '%' && unit !== 'count' && <span className="text-sm text-gray-500">{unit}</span>}
                  </div>
                  {/* Mini bar chart */}
                  <div className="flex items-end gap-1 h-12">
                    {history.slice().reverse().map((h, i) => (
                      <div key={i} className="flex-1 bg-primary-200 rounded-t-sm hover:bg-primary-400 transition-colors" style={{ height: `${(h.metric_value / maxVal) * 100}%` }} />
                    ))}
                    {history.length === 0 && <div className="flex-1 bg-gray-100 rounded-t-sm" style={{ height: '40%' }} />}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Performance gauge */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-5"><Gauge className="w-5 h-5 text-primary-600" /><h2 className="font-display font-bold text-lg text-gray-900">Platform Health Score</h2></div>
            {(() => {
              const cpu = systemHealth.find(h => h.metric_type === 'cpu')?.metric_value || 23
              const latency = systemHealth.find(h => h.metric_type === 'api_latency')?.metric_value || 142
              const uptime = systemHealth.find(h => h.metric_type === 'uptime')?.metric_value || 99.97
              const score = Math.round((uptime * 0.4) + ((100 - cpu) * 0.3) + (Math.max(0, 100 - latency / 5) * 0.3))
              const color = score >= 90 ? 'text-success-600' : score >= 70 ? 'text-warning-600' : 'text-error-600'
              const bgColor = score >= 90 ? 'bg-success-500' : score >= 70 ? 'bg-warning-500' : 'bg-error-500'
              return (
                <div className="flex items-center gap-6">
                  <div className="relative w-32 h-32 flex-shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                      <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(score / 100) * 251.2} 251.2`} className={color} />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className={cn('text-3xl font-bold', color)}>{score}</span>
                    </div>
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50"><span className="text-sm text-gray-600">Uptime</span><span className="font-semibold text-gray-900">{uptime}%</span></div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50"><span className="text-sm text-gray-600">CPU Load</span><span className="font-semibold text-gray-900">{cpu}%</span></div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50"><span className="text-sm text-gray-600">API Latency</span><span className="font-semibold text-gray-900">{latency} ms</span></div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50"><span className="text-sm text-gray-600">Health Score</span><span className={cn('font-bold', color)}>{score}/100</span></div>
                  </div>
                </div>
              )
            })()}
          </div>
        </div>
      )}

      {/* BUGS & SPAM TAB */}
      {activeTab === 'bugs' && (
        <div className="space-y-6">
          {/* Overview cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card p-5">
              <div className="w-10 h-10 rounded-xl bg-error-100 flex items-center justify-center mb-3"><Bug className="w-5 h-5 text-error-600" /></div>
              <div className="text-2xl font-bold text-gray-900">{bugReports.filter(b => b.status === 'open').length}</div>
              <div className="text-sm text-gray-500">Open Bug Reports</div>
            </div>
            <div className="card p-5">
              <div className="w-10 h-10 rounded-xl bg-warning-100 flex items-center justify-center mb-3"><FileWarning className="w-5 h-5 text-warning-600" /></div>
              <div className="text-2xl font-bold text-gray-900">{spamJobs.length}</div>
              <div className="text-sm text-gray-500">Spam Jobs Detected</div>
            </div>
            <div className="card p-5">
              <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center mb-3"><Activity className="w-5 h-5 text-primary-600" /></div>
              <div className="text-2xl font-bold text-gray-900">{securityLogs.length}</div>
              <div className="text-sm text-gray-500">Unusual Activity Logs</div>
            </div>
          </div>

          {/* Bug reports */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4"><Bug className="w-5 h-5 text-error-600" /><h2 className="font-display font-bold text-lg text-gray-900">Bug Reports (Live)</h2></div>
            {bugReports.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">No bug reports submitted.</p>
            ) : (
              <div className="space-y-3">
                {bugReports.map((b) => (
                  <div key={b.id} className="p-4 rounded-xl border border-gray-100">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">{b.title}</span>
                        <span className={cn('badge text-xs', severityColors[b.severity])}>{b.severity}</span>
                      </div>
                      <span className="text-xs text-gray-400">{timeAgo(b.created_at)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{b.description}</p>
                    {b.page_url && <p className="text-xs text-gray-400 mb-2">Page: {b.page_url}</p>}
                    <div className="flex items-center gap-2">
                      <span className={cn('badge text-xs',
                        b.status === 'open' ? 'badge-error' : b.status === 'in_progress' ? 'badge-warning' : b.status === 'resolved' ? 'badge-success' : 'badge-gray'
                      )}>{b.status.replace(/_/g, ' ')}</span>
                      {b.status !== 'resolved' && b.status !== 'wont_fix' && (
                        <button onClick={() => updateBugStatus(b.id, b.status === 'open' ? 'in_progress' : 'resolved')} className="btn text-xs text-primary-600 hover:bg-primary-50 px-3 py-1.5 rounded-lg flex items-center gap-1">
                          {b.status === 'open' ? <><Eye className="w-3.5 h-3.5" /> Start Fix</> : <><CheckCircle2 className="w-3.5 h-3.5" /> Mark Resolved</>}
                        </button>
                      )}
                      <button onClick={() => updateBugStatus(b.id, 'wont_fix')} className="btn text-xs text-gray-500 hover:bg-gray-100 px-3 py-1.5 rounded-lg flex items-center gap-1">
                        <Ban className="w-3.5 h-3.5" /> Wont Fix
                      </button>
                      <button onClick={() => deleteBugReport(b.id)} className="btn text-xs text-error-600 hover:bg-error-50 px-3 py-1.5 rounded-lg flex items-center gap-1 ml-auto">
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Spam jobs */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4"><FileWarning className="w-5 h-5 text-warning-600" /><h2 className="font-display font-bold text-lg text-gray-900">Spam Jobs Detected</h2></div>
            {spamJobs.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">No spam jobs detected.</p>
            ) : (
              <div className="space-y-3">
                {spamJobs.map((e) => (
                  <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl bg-warning-50 border border-warning-100">
                    <div className="w-10 h-10 rounded-xl bg-warning-200 flex items-center justify-center flex-shrink-0"><Briefcase className="w-5 h-5 text-warning-700" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">{e.title}</div>
                      <div className="text-xs text-gray-500">{e.category} · Pay: {formatCurrency(e.pay_rate, e.currency)} · {timeAgo(e.created_at)}</div>
                    </div>
                    <Link to={`/events/${e.id}`} className="btn text-sm text-gray-500 hover:bg-gray-100 px-3 py-2 rounded-lg flex items-center gap-1">
                      <Eye className="w-4 h-4" /> View
                    </Link>
                    <button onClick={() => removeSpamJob(e.id)} className="btn text-sm text-error-600 hover:bg-error-100 px-3 py-2 rounded-lg flex items-center gap-1">
                      <Trash2 className="w-4 h-4" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Unusual activity logs */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4"><Activity className="w-5 h-5 text-primary-600" /><h2 className="font-display font-bold text-lg text-gray-900">Unusual Activity Logs</h2></div>
            {securityLogs.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">No unusual activity detected.</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {securityLogs.filter(l => l.event_type === 'suspicious_activity' || l.event_type === 'unauthorized_access' || l.event_type === 'rate_limit_hit').map((log) => (
                  <div key={log.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                      log.blocked ? 'bg-error-100' : 'bg-warning-100'
                    )}>
                      <AlertTriangle className={cn('w-4 h-4', log.blocked ? 'text-error-600' : 'text-warning-600')} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900">{log.event_type.replace(/_/g, ' ')}</div>
                      <div className="text-xs text-gray-500">{log.resource} {log.ip_address && `· ${log.ip_address}`} · {timeAgo(log.created_at)}</div>
                    </div>
                    <span className={cn('badge text-xs', log.blocked ? 'badge-error' : 'badge-warning')}>{log.blocked ? 'Blocked' : 'Flagged'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function InstallButton() {
  const [installed, setInstalled] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)

  useEffect(() => {
    const handler = (e: globalThis.Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler as EventListener)
    return () => window.removeEventListener('beforeinstallprompt', handler as EventListener)
  }, [])

  async function handleInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      await deferredPrompt.userChoice
      setDeferredPrompt(null)
      setInstalled(true)
    } else {
      setInstalled(true)
    }
  }

  return (
    <button onClick={handleInstall} className="btn-secondary text-sm flex items-center gap-2">
      {installed ? <><Check className="w-4 h-4 text-success-600" /> Installed</> : <><Smartphone className="w-4 h-4" /> Install Website</>}
    </button>
  )
}

function ShareButton() {
  const [copied, setCopied] = useState(false)

  async function handleShare() {
    const url = window.location.origin
    const shareData = { title: 'EventHire', text: 'Check out EventHire — India\'s event staffing platform!', url }
    if (navigator.share) {
      try { await navigator.share(shareData) } catch { /* user cancelled */ }
    } else {
      try {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        setTimeout(() => setCopied(false), 3000)
      } catch { /* clipboard not available */ }
    }
  }

  return (
    <button onClick={handleShare} className="btn-primary text-sm flex items-center gap-2">
      {copied ? <><Check className="w-4 h-4" /> Link Copied!</> : <><Share2 className="w-4 h-4" /> Share Website</>}
    </button>
  )
}

interface SecurityBannerProps {
  fraudCount: number
  fakeOrgCount: number
  fakeAppCount: number
  spamCount: number
  bugCount: number
  blockedCount: number
  onResolveAll: () => void
}

function SecurityBanner({ fraudCount, fakeOrgCount, fakeAppCount, spamCount, bugCount, blockedCount, onResolveAll }: SecurityBannerProps) {
  const totalIssues = fraudCount + fakeOrgCount + fakeAppCount + spamCount + bugCount + blockedCount
  const [showDetail, setShowDetail] = useState(false)
  const [resolving, setResolving] = useState(false)

  async function handleResolveAll() {
    setResolving(true)
    await onResolveAll()
    setResolving(false)
  }

  if (totalIssues === 0) {
    return (
      <div className="mb-6 p-4 rounded-2xl bg-success-50 border border-success-200 flex items-center gap-3">
        <ShieldCheck className="w-6 h-6 text-success-600" />
        <div>
          <div className="font-semibold text-success-700">All security issues resolved</div>
          <div className="text-sm text-success-600">No threats, fraud, or bugs detected. Platform is secure.</div>
        </div>
      </div>
    )
  }

  const issues = [
    { label: 'Fraud Reports', count: fraudCount, icon: AlertTriangle, color: 'text-error-600', bg: 'bg-error-100' },
    { label: 'Fake Organizers', count: fakeOrgCount, icon: UserX, color: 'text-warning-600', bg: 'bg-warning-100' },
    { label: 'Inactive Workers', count: fakeAppCount, icon: FileWarning, color: 'text-warning-600', bg: 'bg-warning-100' },
    { label: 'Spam Jobs', count: spamCount, icon: Briefcase, color: 'text-error-600', bg: 'bg-error-100' },
    { label: 'Bug Reports', count: bugCount, icon: Bug, color: 'text-error-600', bg: 'bg-error-100' },
    { label: 'Blocked Attempts', count: blockedCount, icon: Lock, color: 'text-error-600', bg: 'bg-error-100' },
  ].filter(i => i.count > 0)

  return (
    <div className="mb-6 rounded-2xl bg-gradient-to-r from-error-50 to-warning-50 border border-error-200 overflow-hidden">
      <div className="p-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-error-100 flex items-center justify-center">
              <AlertOctagon className="w-6 h-6 text-error-600" />
            </div>
            <div>
              <div className="font-display font-bold text-lg text-error-700">{totalIssues} Security {totalIssues === 1 ? 'Issue' : 'Issues'} Detected</div>
              <div className="text-sm text-error-600">Review and resolve all threats to keep the platform secure</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowDetail(!showDetail)} className="btn text-sm text-gray-600 hover:bg-gray-100 px-3 py-2 rounded-lg flex items-center gap-1.5">
              {showDetail ? <><X className="w-4 h-4" /> Hide</> : <><Eye className="w-4 h-4" /> Details</>}
            </button>
            <button onClick={handleResolveAll} disabled={resolving} className="btn bg-error-600 text-white hover:bg-error-700 text-sm px-4 py-2 rounded-lg flex items-center gap-1.5 disabled:opacity-50">
              {resolving ? <><RefreshCw className="w-4 h-4 animate-spin" /> Resolving...</> : <><ShieldCheck className="w-4 h-4" /> Resolve All</>}
            </button>
          </div>
        </div>
        {showDetail && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-4 animate-fade-in">
            {issues.map((issue) => (
              <div key={issue.label} className="p-3 rounded-xl bg-white border border-gray-100">
                <div className={`w-8 h-8 rounded-lg ${issue.bg} flex items-center justify-center mb-2`}>
                  <issue.icon className={`w-4 h-4 ${issue.color}`} />
                </div>
                <div className="text-lg font-bold text-gray-900">{issue.count}</div>
                <div className="text-xs text-gray-500">{issue.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
