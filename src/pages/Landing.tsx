import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Users, Sparkles, TrendingUp, ArrowRight, Star, Search, IndianRupee, CheckCircle2, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { SiteContent, Event } from '../lib/types'
import EventCard from '../components/EventCard'
import Spinner from '../components/Spinner'

interface SiteContentMap { [key: string]: string | any[] }

export default function Landing() {
  const [content, setContent] = useState<SiteContentMap>({})
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const [{ data: contentData }, { data: eventsData }] = await Promise.all([
        supabase.from('site_content').select('*'),
        supabase.from('events').select('*').eq('status', 'open').order('created_at', { ascending: false }).limit(6),
      ])
      const map: SiteContentMap = {}
      ;(contentData as SiteContent[] || []).forEach((item) => { map[`${item.section}.${item.key}`] = item.value })
      setContent(map)
      setEvents((eventsData as Event[]) || [])
      setLoading(false)
    }
    loadData()
  }, [])

  if (loading) return <Spinner label="Loading EventHire..." />

  const hero = content
  const testimonials = (hero['testimonials.items'] as any[]) || []
  const successStories = (hero['success_stories.items'] as any[]) || []
  const storyIcons: Record<string, typeof Calendar> = { calendar: Calendar, sparkles: Sparkles, rupee: IndianRupee, star: Star }

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-accent-50">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent-200 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <span className="badge-primary mb-6 animate-fade-in"><Sparkles size={14} />{String(hero['hero.badge_text'] || 'Event Staffing Platform')}</span>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-gray-900 leading-tight mb-4 animate-slide-up">
              {String(hero['hero.title_line1'] || 'Find Event Jobs.')}<br />
              {String(hero['hero.title_line2'] || 'Hire Event Staff.')}<br />
              <span className="text-primary-600">{String(hero['hero.title_line3'] || 'Powered by EventHire')}</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto animate-slide-up">{String(hero['hero.subtitle'] || "India's first event staffing marketplace. Get matched, get hired, get paid — all in one platform.")}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
              <Link to="/events" className="btn-primary text-base px-8 py-3">{String(hero['hero.find_jobs_btn'] || 'Find Event Jobs')}<ArrowRight size={18} /></Link>
              <Link to="/signup" className="btn-secondary text-base px-8 py-3">{String(hero['hero.hire_staff_btn'] || 'Hire Staff')}</Link>
            </div>
          </div>
          <div className="mt-16 grid grid-cols-3 gap-4 sm:gap-8 max-w-2xl mx-auto">
            {[{label:'Workers',value:hero['hero.counter_workers']||'10,000+'},{label:'Events',value:hero['hero.counter_events']||'2,500+'},{label:'Cities',value:hero['hero.counter_cities']||'150+'}].map((stat) => (
              <div key={stat.label} className="text-center"><div className="font-display font-bold text-3xl sm:text-4xl text-primary-700">{stat.value}</div><div className="text-sm text-gray-500 mt-1">{stat.label}</div></div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12"><h2 className="font-display font-bold text-3xl text-gray-900 mb-3">How It Works</h2><p className="text-gray-500">Three simple steps to get hired or staff your event</p></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Search, title: 'Discover Jobs', desc: 'Browse hundreds of event jobs filtered by your skills, location, and pay rate.' },
            { icon: Zap, title: 'AI Matching', desc: 'Our AI engine scores your profile against job requirements to boost your chances.' },
            { icon: CheckCircle2, title: 'Get Hired & Paid', desc: 'Apply with one click, get hired, and receive payments directly through the platform.' },
          ].map((step, i) => (
            <div key={i} className="card p-8 text-center group hover:border-primary-200">
              <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-600 group-hover:scale-110 transition-all duration-300"><step.icon className="w-7 h-7 text-primary-600 group-hover:text-white transition-colors" /></div>
              <h3 className="font-display font-bold text-lg text-gray-900 mb-2">{step.title}</h3><p className="text-sm text-gray-500">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {events.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex items-center justify-between mb-8">
            <div><h2 className="font-display font-bold text-3xl text-gray-900 mb-2">Featured Events</h2><p className="text-gray-500">Latest job openings on the platform</p></div>
            <Link to="/events" className="btn-secondary hidden sm:flex">View All <ArrowRight size={18} /></Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{events.map((event) => <EventCard key={event.id} event={event} />)}</div>
        </section>
      )}

      {successStories.length > 0 && (
        <section className="bg-gradient-to-br from-primary-50 to-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12"><h2 className="font-display font-bold text-3xl text-gray-900 mb-3">Success Stories</h2><p className="text-gray-500">Real results from EventHire users</p></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {successStories.map((story: any, i: number) => {
                const Icon = storyIcons[story.icon] || TrendingUp
                return <div key={i} className="card p-6 text-center"><div className="w-12 h-12 rounded-xl bg-accent-100 flex items-center justify-center mx-auto mb-4"><Icon className="w-6 h-6 text-accent-600" /></div><div className="font-display font-bold text-2xl text-primary-700 mb-2">{story.metric}</div><p className="text-sm text-gray-500">{story.label}</p></div>
              })}
            </div>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-12"><h2 className="font-display font-bold text-3xl text-gray-900 mb-3">What People Say</h2><p className="text-gray-500">Trusted by workers and organizers across India</p></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((t: any, i: number) => (
              <div key={i} className="card p-6">
                <div className="flex gap-1 mb-4">{Array.from({ length: 5 }).map((_, j) => <Star key={j} size={16} className={j < t.rating ? 'text-accent-500 fill-accent-500' : 'text-gray-300'} />)}</div>
                <p className="text-gray-700 mb-4 italic">"{t.text}"</p>
                <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center font-semibold text-primary-700">{t.name.charAt(0)}</div><div><div className="font-semibold text-gray-900">{t.name}</div><div className="text-sm text-gray-500">{t.role}</div></div></div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bg-gradient-to-br from-primary-600 to-primary-800 py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mb-4">{String(hero['cta.title'] || 'Ready to get started?')}</h2>
          <p className="text-primary-100 mb-8 text-lg">{String(hero['cta.subtitle'] || 'Join 10,000+ workers and 2,500+ events on EventHire today.')}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup" className="btn bg-white text-primary-700 hover:bg-primary-50 text-base px-8 py-3">Sign Up Free <ArrowRight size={18} /></Link>
            <Link to="/events" className="btn bg-primary-500 text-white hover:bg-primary-400 text-base px-8 py-3 border border-primary-400">Browse Jobs</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
