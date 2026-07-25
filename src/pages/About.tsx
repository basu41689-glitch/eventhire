import { Link } from 'react-router-dom'
import { Calendar, Users, Sparkles, Shield, Zap, IndianRupee, ArrowRight, Heart, Target } from 'lucide-react'

export default function About() {
  return (
    <div>
      <section className="bg-gradient-to-br from-primary-50 to-white py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="badge-primary mb-4"><Sparkles size={14} /> About Us</span>
          <h1 className="font-display font-extrabold text-4xl text-gray-900 mb-4">Connecting India's Event Workforce</h1>
          <p className="text-lg text-gray-600">EventHire is India's first AI-powered event staffing marketplace. We connect event organizers with skilled workers — bartenders, photographers, security personnel, sound engineers, and more — using intelligent matching technology.</p>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Target, title: 'Our Mission', desc: 'To empower event workers with fair pay, reliable opportunities, and professional growth while helping organizers staff events effortlessly.' },
            { icon: Heart, title: 'Our Values', desc: 'Transparency, fairness, and trust. We believe every worker deserves respect and every organizer deserves quality staff.' },
            { icon: Zap, title: 'Our Technology', desc: 'AI-powered matching scores worker profiles against job requirements, ensuring the right fit every time.' },
          ].map((item, i) => (
            <div key={i} className="card p-8"><div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center mb-4"><item.icon className="w-7 h-7 text-primary-600" /></div><h3 className="font-display font-bold text-lg text-gray-900 mb-2">{item.title}</h3><p className="text-sm text-gray-500">{item.desc}</p></div>
          ))}
        </div>
      </section>
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display font-bold text-3xl text-gray-900 text-center mb-12">What We Offer</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Calendar, title: 'Event Jobs', desc: 'Browse hundreds of events across India' },
              { icon: Sparkles, title: 'AI Matching', desc: 'Smart scoring for better job fit' },
              { icon: Shield, title: 'Verified Profiles', desc: 'Trust scores and verified credentials' },
              { icon: IndianRupee, title: 'Secure Payments', desc: 'Get paid directly through the platform' },
            ].map((item, i) => (
              <div key={i} className="text-center"><div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center mx-auto mb-4"><item.icon className="w-7 h-7 text-primary-600" /></div><h3 className="font-display font-semibold text-gray-900 mb-1">{item.title}</h3><p className="text-sm text-gray-500">{item.desc}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-primary-600 py-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-display font-bold text-3xl text-white mb-4">Join the EventHire Community</h2>
          <p className="text-primary-100 mb-8">Whether you're looking for work or looking to hire, we've got you covered.</p>
          <Link to="/signup" className="btn bg-white text-primary-700 hover:bg-primary-50 text-base px-8 py-3">Get Started <ArrowRight size={18} /></Link>
        </div>
      </section>
    </div>
  )
}
