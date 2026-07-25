import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="font-display font-bold text-8xl text-primary-600 mb-4">404</h1>
        <h2 className="font-display font-bold text-2xl text-gray-900 mb-2">Page Not Found</h2>
        <p className="text-gray-500 mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn-primary inline-flex"><Home size={18} /> Back to Home</Link>
      </div>
    </div>
  )
}
