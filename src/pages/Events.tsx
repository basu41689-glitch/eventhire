import { useEffect, useState } from 'react'
import { Search, MapPin, Filter, Calendar } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Event } from '../lib/types'
import EventCard from '../components/EventCard'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

const categories = ['All','Wedding','Seminar','Conference','Concert','Corporate','Exhibition','Other']

export default function Events() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [city, setCity] = useState('')

  useEffect(() => {
    async function loadEvents() {
      const { data, error } = await supabase.from('events').select('*').eq('status','open').order('created_at',{ascending:false})
      if (error) { setLoading(false); return }
      setEvents((data as Event[]) || []); setLoading(false)
    }
    loadEvents()
  }, [])

  const filtered = events.filter((e) => {
    const ms = !search || e.title.toLowerCase().includes(search.toLowerCase()) || e.description.toLowerCase().includes(search.toLowerCase()) || (e.city||'').toLowerCase().includes(search.toLowerCase()) || (e.required_skills||[]).some((s)=>s.toLowerCase().includes(search.toLowerCase()))
    const mc = category === 'All' || e.category === category
    const mci = !city || (e.city||'').toLowerCase().includes(city.toLowerCase())
    return ms && mc && mci
  })

  if (loading) return <Spinner label="Loading events..." />

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8"><h1 className="font-display font-bold text-3xl text-gray-900 mb-2">Browse Event Jobs</h1><p className="text-gray-500">Find your next gig from {events.length} open events</p></div>
      <div className="card p-4 mb-8">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input type="text" value={search} onChange={(e)=>setSearch(e.target.value)} className="input pl-10" placeholder="Search by title, city, or skill..." /></div>
          <div className="relative"><MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input type="text" value={city} onChange={(e)=>setCity(e.target.value)} className="input pl-10 w-full md:w-48" placeholder="Filter by city" /></div>
        </div>
        <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
          <Filter size={16} className="text-gray-400 flex-shrink-0" />
          {categories.map((cat) => <button key={cat} onClick={()=>setCategory(cat)} className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${category===cat?'bg-primary-600 text-white':'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{cat}</button>)}
        </div>
      </div>
      {filtered.length === 0 ? <EmptyState icon={Calendar} title="No Events Found" description="Try adjusting your search filters to find more events." /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{filtered.map((event) => <EventCard key={event.id} event={event} />)}</div>
      )}
    </div>
  )
}
