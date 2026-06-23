import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, Spinner, EmptyState } from '../components/ui'
import { getAllAnnouncements } from '../api/api'

export default function AnnouncementsPage() {
  const [announcements, setAnn] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllAnnouncements()
      .then(r => setAnn(r.data.announcements || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Layout title="Announcements"><Spinner size={32} /></Layout>

  return (
    <Layout title="Announcements" subtitle="Updates from your mess secretary">
      {announcements.length === 0 ? (
        <EmptyState icon="📭" title="No announcements yet" sub="Check back later." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {announcements.map(a => (
            <Card key={a.id}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 600, fontFamily: 'var(--font-serif)', marginBottom: 8 }}>{a.title}</div>
                  <div style={{ fontSize: 14, color: 'var(--ink2)', lineHeight: 1.7 }}>{a.description}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 12 }}>
                    📅 {new Date(a.created_at).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
                <div style={{ background: 'var(--accent-light)', color: 'var(--accent)', borderRadius: 10, padding: '8px 14px', fontSize: 20, flexShrink: 0 }}>📢</div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Layout>
  )
}
