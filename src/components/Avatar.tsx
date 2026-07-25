import { cn, getInitials, avatarColor } from '../lib/utils'

interface AvatarProps { name: string; src?: string; size?: 'sm' | 'md' | 'lg' | 'xl' }
const sizeClasses = { sm:'w-8 h-8 text-xs', md:'w-10 h-10 text-sm', lg:'w-14 h-14 text-lg', xl:'w-20 h-20 text-2xl' }

export default function Avatar({ name, src, size = 'md' }: AvatarProps) {
  if (src) return <img src={src} alt={name} className={cn('rounded-full object-cover', sizeClasses[size])} />
  return <div className={cn('rounded-full flex items-center justify-center text-white font-semibold', sizeClasses[size], avatarColor(name))}>{getInitials(name) || '?'}</div>
}
