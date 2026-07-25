import { useEffect, useState, useRef } from 'react'
import { Send, Search } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Message, Profile } from '../lib/types'
import { timeAgo, cn } from '../lib/utils'
import Avatar from '../components/Avatar'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

interface Conversation { otherUser: Profile; messages: Message[]; lastMessage: Message | null }

export default function Messages() {
  const { user, profile } = useAuth()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [search, setSearch] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function loadConversations() {
      if (!user) return
      const { data, error } = await supabase.from('messages').select('*').or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`).order('created_at',{ascending:false})
      if (error) { setLoading(false); return }
      const allMessages = (data as Message[]) || []
      const userMap: Record<string, Profile> = {}
      const convMap: Record<string, Message[]> = {}
      for (const msg of allMessages) {
        const otherId = msg.sender_id === user.id ? msg.recipient_id : msg.sender_id
        if (!convMap[otherId]) convMap[otherId] = []
        convMap[otherId].push(msg)
      }
      const otherIds = Object.keys(convMap)
      if (otherIds.length > 0) {
        const { data: profiles, error: profilesError } = await supabase.from('profiles').select('*').in('id', otherIds)
        if (profilesError) { setLoading(false); return }
        ;(profiles as Profile[]||[]).forEach((p) => { userMap[p.id] = p })
      }
      const convs: Conversation[] = otherIds.map((id) => ({ otherUser: userMap[id] || { id, full_name:'Unknown', email:'' } as Profile, messages: convMap[id], lastMessage: convMap[id][0] || null }))
      convs.sort((a,b) => (b.lastMessage?.created_at||'').localeCompare(a.lastMessage?.created_at||''))
      setConversations(convs); setLoading(false)
      if (convs.length > 0) setActiveId(convs[0].otherUser.id)
    }
    loadConversations()
  }, [user])

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior:'smooth' }) }, [activeId, conversations])

  const filteredConvs = conversations.filter((c) => !search || (c.otherUser.full_name||'').toLowerCase().includes(search.toLowerCase()))
  const activeConv = conversations.find((c) => c.otherUser.id === activeId)

  async function sendMessage() {
    if (!user || !activeId || !newMessage.trim()) return
    setSending(true)
    const { data, error } = await supabase.from('messages').insert({ sender_id: user.id, recipient_id: activeId, body: newMessage.trim() }).select().single()
    setSending(false)
    if (error) return
    if (data) {
      setConversations((prev) => prev.map((c) => {
        if (c.otherUser.id === activeId) return { ...c, messages: [data as Message, ...c.messages], lastMessage: data as Message }
        return c
      }))
      setNewMessage('')
    }
  }

  if (loading) return <Spinner label="Loading messages..." />

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display font-bold text-3xl text-gray-900 mb-6">Messages</h1>
      <div className="card overflow-hidden h-[600px] flex">
        <div className="w-1/3 border-r border-gray-100 flex flex-col">
          <div className="p-3 border-b border-gray-100"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input type="text" value={search} onChange={(e)=>setSearch(e.target.value)} className="input pl-9 text-sm" placeholder="Search..." /></div></div>
          <div className="flex-1 overflow-y-auto">
            {filteredConvs.length === 0 ? <div className="p-4 text-center text-sm text-gray-500">No conversations yet</div> : filteredConvs.map((conv) => (
              <button key={conv.otherUser.id} onClick={()=>setActiveId(conv.otherUser.id)} className={cn('w-full p-4 flex items-center gap-3 text-left border-b border-gray-50 transition-colors', activeId===conv.otherUser.id?'bg-primary-50':'hover:bg-gray-50')}>
                <Avatar name={conv.otherUser.full_name || conv.otherUser.email} src={conv.otherUser.avatar_url} size="md" />
                <div className="flex-1 min-w-0"><div className="font-medium text-gray-900 truncate">{conv.otherUser.full_name || 'Unknown'}</div><div className="text-xs text-gray-500 truncate">{conv.lastMessage?.body || 'No messages'}</div></div>
                <div className="text-xs text-gray-400">{conv.lastMessage ? timeAgo(conv.lastMessage.created_at) : ''}</div>
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col">
          {activeConv ? (
            <>
              <div className="p-4 border-b border-gray-100 flex items-center gap-3"><Avatar name={activeConv.otherUser.full_name || activeConv.otherUser.email} src={activeConv.otherUser.avatar_url} size="md" /><div><div className="font-medium text-gray-900">{activeConv.otherUser.full_name || 'Unknown'}</div><div className="text-xs text-gray-500">{activeConv.otherUser.email}</div></div></div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {[...activeConv.messages].reverse().map((msg) => (
                  <div key={msg.id} className={cn('flex', msg.sender_id===user?.id?'justify-end':'justify-start')}>
                    <div className={cn('max-w-[70%] px-4 py-2 rounded-2xl text-sm', msg.sender_id===user?.id?'bg-primary-600 text-white':'bg-gray-100 text-gray-900')}>{msg.body}<div className={cn('text-xs mt-1', msg.sender_id===user?.id?'text-primary-200':'text-gray-400')}>{timeAgo(msg.created_at)}</div></div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="p-4 border-t border-gray-100 flex gap-2">
                <input type="text" value={newMessage} onChange={(e)=>setNewMessage(e.target.value)} onKeyDown={(e)=>{if(e.key==='Enter'&&!sending) sendMessage()}} className="input flex-1" placeholder="Type a message..." />
                <button onClick={sendMessage} className="btn-primary" disabled={sending || !newMessage.trim()}><Send size={18} /></button>
              </div>
            </>
          ) : <EmptyState icon={Send} title="No Conversations" description="Start applying to events to connect with organizers." />}
        </div>
      </div>
    </div>
  )
}
