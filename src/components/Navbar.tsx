import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Menu, X, Bell, User, LogOut, Calendar, LayoutDashboard, MessageSquare, Settings, Shield } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { cn, getInitials, avatarColor } from '../lib/utils'
import { supabase } from '../lib/supabase'

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileMenu, setProfileMenu] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!user) return
    supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('read', false)
      .then(({ count }) => setUnreadCount(count ?? 0))
  }, [user, location.pathname])

  const dashboardLink = profile?.role === 'admin' ? '/admin' : profile?.role === 'organizer' ? '/organizer' : '/worker'
  const navLinks = [{ to: '/events', label: 'Browse Jobs' }, { to: '/about', label: 'About' }]

  function handleSignOut() { signOut(); navigate('/') }

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-display font-bold text-xl text-primary-700">
            <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-white"><Calendar size={20} /></div>
            EventHire
          </Link>
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-colors', location.pathname === link.to ? 'text-primary-700 bg-primary-50' : 'text-gray-600 hover:text-primary-700 hover:bg-gray-50')}>{link.label}</Link>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-3">
            {user && profile ? (
              <>
                <Link to={dashboardLink} className="btn-ghost"><LayoutDashboard size={18} /> Dashboard</Link>
                <Link to="/notifications" className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
                  <Bell size={20} className="text-gray-600" />
                  {unreadCount > 0 && <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-error-500 text-white text-[10px] font-bold flex items-center justify-center">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                </Link>
                <div className="relative">
                  <button onClick={() => setProfileMenu(!profileMenu)} className="flex items-center gap-2 p-1 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold', avatarColor(profile.full_name || profile.email))}>{getInitials(profile.full_name || profile.email)}</div>
                  </button>
                  {profileMenu && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setProfileMenu(false)} />
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20 animate-slide-down">
                        <div className="px-4 py-2 border-b border-gray-100">
                          <p className="text-sm font-semibold text-gray-900">{profile.full_name}</p>
                          <p className="text-xs text-gray-500">{profile.email}</p>
                          <span className={cn('badge mt-1', profile.role === 'admin' ? 'badge-error' : profile.role === 'organizer' ? 'badge-primary' : 'badge-gray')}>{profile.role}</span>
                        </div>
                        <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50" onClick={() => setProfileMenu(false)}><User size={16} /> My Profile</Link>
                        <Link to="/messages" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50" onClick={() => setProfileMenu(false)}><MessageSquare size={16} /> Messages</Link>
                        {profile.role === 'admin' && <Link to="/admin/settings" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50" onClick={() => setProfileMenu(false)}><Settings size={16} /> Site Settings</Link>}
                        <button onClick={handleSignOut} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50"><LogOut size={16} /> Sign Out</button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Sign In</Link>
                <Link to="/signup" className="btn-primary">Get Started</Link>
              </>
            )}
          </div>
          <button className="md:hidden p-2 rounded-lg hover:bg-gray-100" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={24} /> : <Menu size={24} />}</button>
        </div>
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 animate-slide-down">
            {navLinks.map((link) => (<Link key={link.to} to={link.to} className="block px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50" onClick={() => setMobileOpen(false)}>{link.label}</Link>))}
            {user && profile ? (
              <>
                <Link to={dashboardLink} className="block px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50" onClick={() => setMobileOpen(false)}>Dashboard</Link>
                <Link to="/profile" className="block px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50" onClick={() => setMobileOpen(false)}>Profile</Link>
                <Link to="/notifications" className="block px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50" onClick={() => setMobileOpen(false)}>Notifications</Link>
                <button onClick={handleSignOut} className="block w-full text-left px-4 py-2 text-sm font-medium text-error-600 hover:bg-error-50">Sign Out</button>
              </>
            ) : (
              <div className="flex flex-col gap-2 px-4 pt-2">
                <Link to="/login" className="btn-secondary w-full" onClick={() => setMobileOpen(false)}>Sign In</Link>
                <Link to="/signup" className="btn-primary w-full" onClick={() => setMobileOpen(false)}>Get Started</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
