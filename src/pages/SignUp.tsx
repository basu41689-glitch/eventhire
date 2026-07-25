import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Calendar, User, AlertCircle, Briefcase, Building2, ArrowRight, Sparkles, Shield } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { cn } from '../lib/utils'
import type { UserRole } from '../lib/types'

export default function SignUp() {
  const { quickSignUp } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<UserRole>('worker')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setError(null)
    if (!fullName.trim()) { setError('Please enter your full name'); return }
    setLoading(true)
    const { error } = await quickSignUp(fullName, role)
    setLoading(false)
    if (error) setError(error)
    else navigate(role === 'worker' ? '/worker' : role === 'admin' ? '/admin' : '/organizer')
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-primary-50 to-white">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-2xl text-primary-700 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center text-white"><Calendar size={22} /></div>
            EventHire
          </Link>
          <h1 className="font-display font-bold text-2xl text-gray-900">Get Started</h1>
          <p className="text-sm text-gray-500 mt-1">Just enter your name and pick a role — that's it!</p>
        </div>
        <form onSubmit={handleSubmit} className="card p-8">
          {error && <div className="mb-4 p-3 rounded-xl bg-error-50 border border-error-200 flex items-center gap-2 text-sm text-error-700"><AlertCircle size={18} /> {error}</div>}
          <div className="mb-6">
            <label className="label">Full Name *</label>
            <div className="relative">
              <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" value={fullName} onChange={(e)=>setFullName(e.target.value)} className="input pl-10" placeholder="Enter your full name" required autoFocus />
            </div>
          </div>
          <div className="mb-6">
            <label className="label">I want to</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button type="button" onClick={()=>setRole('worker')} className={cn('p-4 rounded-xl border-2 text-center transition-all', role==='worker'?'border-primary-500 bg-primary-50':'border-gray-200 hover:border-gray-300')}>
                <Briefcase className={cn('w-6 h-6 mx-auto mb-2', role==='worker'?'text-primary-600':'text-gray-400')} />
                <div className="text-sm font-semibold text-gray-900">Find Jobs</div>
                <div className="text-xs text-gray-500">As a Worker</div>
              </button>
              <button type="button" onClick={()=>setRole('organizer')} className={cn('p-4 rounded-xl border-2 text-center transition-all', role==='organizer'?'border-primary-500 bg-primary-50':'border-gray-200 hover:border-gray-300')}>
                <Building2 className={cn('w-6 h-6 mx-auto mb-2', role==='organizer'?'text-primary-600':'text-gray-400')} />
                <div className="text-sm font-semibold text-gray-900">Hire Staff</div>
                <div className="text-xs text-gray-500">As an Organizer</div>
              </button>
              <button type="button" onClick={()=>setRole('admin')} className={cn('p-4 rounded-xl border-2 text-center transition-all', role==='admin'?'border-error-500 bg-error-50':'border-gray-200 hover:border-gray-300')}>
                <Shield className={cn('w-6 h-6 mx-auto mb-2', role==='admin'?'text-error-600':'text-gray-400')} />
                <div className="text-sm font-semibold text-gray-900">Manage Platform</div>
                <div className="text-xs text-gray-500">As an Admin</div>
              </button>
            </div>
          </div>
          <button type="submit" className="btn-primary w-full text-base" disabled={loading}>
            {loading ? 'Creating your account...' : 'Get Started'}
            {!loading && <ArrowRight size={18} />}
          </button>
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
            <Sparkles size={14} /><span>No email or password needed — we'll set everything up for you</span>
          </div>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">Already have an account? <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">Sign in</Link></p>
      </div>
    </div>
  )
}
