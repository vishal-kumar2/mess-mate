import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, Spinner, EmptyState, Badge } from '../components/ui'
import { getAllSpecialDinners } from '../api/api'

export default function SpecialDinnersPage() {
  const [dinners, setDinners] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllSpecialDinners()
      .then(r => setDinners(r.data.specialDinners || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Layout title="Special Dinners"><Spinner size={32} /></Layout>

  const now = new Date()

  return (
    <Layout title="🎉 Special Dinners" subtitle="Upcoming and past special dining events">
      {dinners.length === 0 ? (
        <EmptyState icon="🍽️" title="No special dinners scheduled" sub="Check back soon!" />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {dinners.map(d => {
            const isPast = new Date(d.event_date) < now
            const items = d.menu_items?.split(',').map(s => s.trim()).filter(Boolean) || []
            return (
              <Card key={d.id}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 28 }}>🎉</span>
                  <Badge color={isPast ? 'grey' : 'green'}>{isPast ? 'Past' : 'Upcoming'}</Badge>
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 600, marginBottom: 6 }}>{d.title}</div>
                <div style={{ fontSize: 13, color: 'var(--ink3)', marginBottom: 12 }}>
                  📅 {new Date(d.event_date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
                {d.description && (
                  <div style={{ fontSize: 14, color: 'var(--ink2)', marginBottom: 12, lineHeight: 1.6 }}>{d.description}</div>
                )}
                {items.length > 0 && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--ink3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.6px' }}>Menu Items</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {items.map((item, i) => (
                        <span key={i} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 20, padding: '4px 12px', fontSize: 12, color: 'var(--ink2)' }}>
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </Layout>
  )
}
