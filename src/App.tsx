import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Landing from './pages/Landing'
import About from './pages/About'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Events from './pages/Events'
import EventDetail from './pages/EventDetail'
import WorkerDashboard from './pages/WorkerDashboard'
import WorkerApplications from './pages/WorkerApplications'
import OrganizerDashboard from './pages/OrganizerDashboard'
import OrganizerEvents from './pages/OrganizerEvents'
import OrganizerApplications from './pages/OrganizerApplications'
import CreateEvent from './pages/CreateEvent'
import AdminDashboard from './pages/AdminDashboard'
import AdminEvents from './pages/AdminEvents'
import AdminUsers from './pages/AdminUsers'
import AdminApplications from './pages/AdminApplications'
import AdminSettings from './pages/AdminSettings'
import Profile from './pages/Profile'
import Messages from './pages/Messages'
import Notifications from './pages/Notifications'
import NotFound from './pages/NotFound'
import ProtectedRoute from './components/ProtectedRoute'
import { hasRequiredConfig } from './lib/config'

export default function App() {
  if (!hasRequiredConfig()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-lg rounded-2xl border border-yellow-300 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-gray-900">Configuration required</h1>
          <p className="mt-2 text-sm text-gray-600">Set your Supabase environment variables before launching EventHire online.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          {/* Worker-only routes */}
          <Route path="/worker" element={<ProtectedRoute roles={['worker']}><WorkerDashboard /></ProtectedRoute>} />
          <Route path="/worker/applications" element={<ProtectedRoute roles={['worker']}><WorkerApplications /></ProtectedRoute>} />
          {/* Organizer + Admin routes */}
          <Route path="/organizer" element={<ProtectedRoute roles={['organizer','admin']}><OrganizerDashboard /></ProtectedRoute>} />
          <Route path="/organizer/events" element={<ProtectedRoute roles={['organizer','admin']}><OrganizerEvents /></ProtectedRoute>} />
          <Route path="/organizer/events/new" element={<ProtectedRoute roles={['organizer','admin']}><CreateEvent /></ProtectedRoute>} />
          <Route path="/organizer/applications" element={<ProtectedRoute roles={['organizer','admin']}><OrganizerApplications /></ProtectedRoute>} />
          {/* Admin-only routes — workers and organizers cannot access */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/events" element={<ProtectedRoute roles={['admin']}><AdminEvents /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/applications" element={<ProtectedRoute roles={['admin']}><AdminApplications /></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute roles={['admin']}><AdminSettings /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
