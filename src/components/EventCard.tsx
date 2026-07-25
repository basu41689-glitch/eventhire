import { Link } from 'react-router-dom'
import { MapPin, Clock, IndianRupee, Users, Briefcase } from 'lucide-react'
import type { Event } from '../lib/types'
import { formatCurrency, formatDate, cn } from '../lib/utils'

const categoryColors: Record<string, string> = {
  Wedding:'bg-accent-100 text-accent-700', Seminar:'bg-primary-100 text-primary-700', Conference:'bg-success-100 text-success-700',
  Concert:'bg-warning-100 text-warning-700', Corporate:'bg-primary-100 text-primary-700', Exhibition:'bg-accent-100 text-accent-700', Other:'bg-gray-100 text-gray-600',
}
const statusColors: Record<string, string> = { open:'badge-success', draft:'badge-gray', closed:'badge-warning', completed:'badge-primary' }

export default function EventCard({ event }: { event: Event }) {
  const filledPercent = event.headcount > 0 ? Math.min(100, (event.filled_count / event.headcount) * 100) : 0
  return (
    <Link to={`/events/${event.id}`} className="card overflow-hidden group block">
      <div className="h-40 bg-gradient-to-br from-primary-500 to-primary-700 relative overflow-hidden">
        {event.image_url ? <img src={event.image_url} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center"><Briefcase className="w-16 h-16 text-white/30" /></div>}
        <div className="absolute top-3 left-3"><span className={cn('badge', categoryColors[event.category] || categoryColors.Other)}>{event.category || 'Other'}</span></div>
        <div className="absolute top-3 right-3"><span className={statusColors[event.status] || 'badge-gray'}>{event.status}</span></div>
      </div>
      <div className="p-5">
        <h3 className="font-display font-bold text-lg text-gray-900 mb-2 group-hover:text-primary-700 transition-colors">{event.title}</h3>
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{event.description || 'No description provided'}</p>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center gap-2"><MapPin size={15} className="text-gray-400" /><span>{event.venue || 'TBD'}{event.city ? `, ${event.city}` : ''}</span></div>
          <div className="flex items-center gap-2"><Clock size={15} className="text-gray-400" /><span>{formatDate(event.start_time)}</span></div>
          <div className="flex items-center gap-2"><IndianRupee size={15} className="text-gray-400" /><span>{formatCurrency(event.pay_rate, event.currency)} / shift</span></div>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
            <span className="flex items-center gap-1"><Users size={14} /> {event.filled_count}/{event.headcount} filled</span>
            <span>{event.application_count} applied</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${filledPercent}%` }} /></div>
        </div>
      </div>
    </Link>
  )
}
