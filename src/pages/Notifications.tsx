import { useEffect, useState } from 'react'
import { Bell, CheckCircle2, Info, AlertCircle, Calendar, Briefcase, Star } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Notification } from '../lib/types'
import { timeAgo, cn } from '../lib/utils'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

const iconMap: Record<string, typeof Bell> = { info: Info, success: CheckCircle2, warning: AlertCircle, event: Calendar, application: Briefcase, rating: Star }
const colorMap: Record<string, string> = { info: 'bg-primary-100 text-primary-600', success: 'bg-success-100 text-success-600', warning: 'bg-warning-100 text-warning-600', event: 'bg-accent-100 text-accent-600', application: 'bg-primary-100 text-primary-600', rating: 'bg-accent-100 text-accent-600' }

export default function Notifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadNotifications() {
      if (!user) return
      const { data, error } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at',{ascending:false})
      if (error) { setLoading(false); return }
      setNotifications((data as Notification[]) || []); setLoading(false)
    }
    loadNotifications()
  }, [user])

  async function markAsRead(id: string) {
    const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id)
    if (!error) setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n))
  }

  async function markAllRead() {
    if (!user) return
    const { error } = await supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('read', false)
    if (!error) setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  if (loading) return <Spinner label="Loading notifications..." />
  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display font-bold text-3xl text-gray-900">Notifications</h1><p className="text-gray-500">{unreadCount} unread</p></div>
        {unreadCount > 0 && <button onClick={markAllRead} className="btn-ghost text-sm">Mark all read</button>}
      </div>
      {notifications.length === 0 ? <EmptyState icon={Bell} title="No Notifications" description="You're all caught up!" /> : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const Icon = iconMap[n.type] || Bell
            return (
              <div key={n.id} className={cn('card p-4 flex items-start gap-4', !n.read && 'ring-2 ring-primary-200')}>
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', colorMap[n.type]||'bg-gray-100 text-gray-600')}><Icon size={20} /></div>
                <div className="flex-1 min-w-0"><div className="flex items-center gap-2"><h3 className="font-medium text-gray-900">{n.title}</h3>{!n.read && <span className="w-2 h-2 rounded-full bg-primary-500" />}</div><p className="text-sm text-gray-500 mt-0.5">{n.body}</p><div className="text-xs text-gray-400 mt-1">{timeAgo(n.created_at)}</div></div>
                {!n.read && <button onClick={()=>markAsRead(n.id)} className="text-xs text-primary-600 font-medium hover:underline">Mark read</button>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
