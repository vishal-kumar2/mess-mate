import { useState, useEffect, useRef } from 'react'
import { getNotifications } from '../api/api'

const TYPE_ICON = { announcement: '📢', special_dinner: '🎉' }

export default function NotificationBell() {
  const [open, setOpen]           = useState(false)
  const [notifications, setNotifs] = useState([])
  const [loading, setLoading]     = useState(false)
  const [readIds, setReadIds]     = useState(() => JSON.parse(localStorage.getItem('mm_read_notifs') || '[]'))
  const ref = useRef(null)

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Load when opened
  useEffect(() => {
    if (!open) return
    setLoading(true)
    getNotifications()
      .then(r => setNotifs(r.data.notifications || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [open])

  const unread = notifications.filter(n => !readIds.includes(n.id)).length

  const markAllRead = () => {
    const ids = notifications.map(n => n.id)
    localStorage.setItem('mm_read_notifs', JSON.stringify(ids))
    setReadIds(ids)
  }

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins  = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days  = Math.floor(diff / 86400000)
    if (mins < 1)   return 'just now'
    if (mins < 60)  return `${mins}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {/* Bell button */}
      <button
        onClick={() => setOpen(p => !p)}
        style={{
          width: 38, height: 38,
          border: '1.5px solid var(--border)',
          borderRadius: 9, background: open ? 'var(--accent-light)' : '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', position: 'relative', fontSize: 17,
          transition: 'background .15s',
        }}
        title="Notifications"
      >
        🔔
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: 5, right: 5,
            width: 9, height: 9, borderRadius: '50%',
            background: 'var(--accent2)', border: '1.5px solid #fff',
          }} />
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{
          position: 'absolute', top: 46, right: 0,
          width: 340, background: '#fff',
          border: '1px solid var(--border)', borderRadius: 12,
          boxShadow: '0 8px 32px rgba(0,0,0,.12)',
          zIndex: 500, overflow: 'hidden',
          animation: 'slideUp .18s ease',
        }}>
          {/* Header */}
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontWeight: 600, fontSize: 14 }}>Notifications</span>
              {unread > 0 && (
                <span style={{ marginLeft: 8, background: 'var(--accent)', color: '#fff', fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 10 }}>{unread} new</span>
              )}
            </div>
            {unread > 0 && (
              <button onClick={markAllRead} style={{ background: 'none', border: 'none', fontSize: 12, color: 'var(--accent)', cursor: 'pointer', fontWeight: 500 }}>
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div style={{ maxHeight: 360, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--ink3)', fontSize: 13 }}>Loading...</div>
            ) : notifications.length === 0 ? (
              <div style={{ padding: '32px 16px', textAlign: 'center' }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>🔕</div>
                <div style={{ fontSize: 13, color: 'var(--ink3)' }}>No notifications yet</div>
              </div>
            ) : (
              notifications.map(n => {
                const isRead = readIds.includes(n.id)
                return (
                  <div key={n.id} style={{
                    padding: '12px 16px',
                    background: isRead ? '#fff' : 'var(--accent-light)',
                    borderBottom: '1px solid var(--border)',
                    cursor: 'default',
                    transition: 'background .2s',
                  }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <div style={{ fontSize: 20, flexShrink: 0, marginTop: 1 }}>{TYPE_ICON[n.type] || '🔔'}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: isRead ? 400 : 600, color: 'var(--ink)', lineHeight: 1.4 }}>{n.title}</div>
                        {n.body && <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 3, lineHeight: 1.5 }}>{n.body}</div>}
                        <div style={{ fontSize: 11, color: 'var(--ink3)', marginTop: 5 }}>{timeAgo(n.created_at)}</div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
