import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, CardTitle, Spinner, EmptyState, Btn } from '../components/ui'
import { getAllHostels, getAllMenus, getAllAnnouncements, getAllSpecialDinners } from '../api/api'
import { useNavigate } from 'react-router-dom'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [hostels, setHostels]       = useState([])
  const [menus, setMenus]           = useState([])
  const [announcements, setAnn]     = useState([])
  const [specials, setSpecials]     = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    Promise.all([getAllHostels(), getAllMenus(), getAllAnnouncements(), getAllSpecialDinners()])
      .then(([h, m, a, s]) => {
        setHostels(h.data.hostels || [])
        setMenus(m.data.menus || [])
        setAnn(a.data.announcements || [])
        setSpecials(s.data.specialDinners || [])
      }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <Layout title="Admin Overview"><Spinner size={32} /></Layout>

  // Build chart data from menus grouped by day
  const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']
  const menuByDay = DAYS.map(d => ({
    day: d.slice(0,3),
    items: menus.filter(m => m.day === d).length,
    hostels: new Set(menus.filter(m => m.day === d).map(m => m.hostel_id)).size,
  }))

  const hostelMenuCount = hostels.map(h => ({
    name: h.name.length > 14 ? h.name.slice(0, 12) + '…' : h.name,
    items: menus.filter(m => m.hostel_id === h.id).length,
  }))

  const dateStr = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <Layout title="Admin Overview" subtitle={dateStr} actions={
      <>
        <Btn variant="outline" onClick={() => navigate('/admin/hostels')}>🏢 Manage Hostels</Btn>
        <Btn onClick={() => navigate('/admin/menus')}>📋 All Menus</Btn>
      </>
    }>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 28 }}>
        {[
          { label: 'Total Hostels', val: hostels.length, accent: 'var(--accent)', path: '/admin/hostels' },
          { label: 'Total Menu Items', val: menus.length, accent: 'var(--accent2)', path: '/admin/menus' },
          { label: 'Announcements', val: announcements.length, accent: 'var(--purple)', path: '/admin/announcements' },
          { label: 'Special Dinners', val: specials.length, accent: 'var(--red)', path: '/admin/special-dinners' },
        ].map(kpi => (
          <div key={kpi.label} onClick={() => navigate(kpi.path)}
            style={{ background: '#fff', border: '1px solid var(--border)', borderTop: `3px solid ${kpi.accent}`, borderRadius: 'var(--radius)', padding: '18px 20px', cursor: 'pointer' }}>
            <div style={{ fontSize: 12, color: 'var(--ink3)', marginBottom: 8 }}>{kpi.label}</div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 36, fontWeight: 600, lineHeight: 1 }}>{kpi.val}</div>
            <div style={{ fontSize: 12, color: kpi.accent, marginTop: 6 }}>Click to manage →</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24, marginBottom: 28 }}>
        <Card>
          <CardTitle>Menu Items per Day (All Hostels)</CardTitle>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={menuByDay} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9A9A94' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9A9A94' }} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 9, border: '1px solid var(--border)', fontSize: 12 }} />
              <Bar dataKey="items" fill="rgba(45,106,79,.8)" radius={[4,4,0,0]} name="Items" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardTitle>Menu Coverage by Hostel</CardTitle>
          {hostelMenuCount.length === 0 ? <EmptyState icon="📊" title="No data" /> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              {hostelMenuCount.map(h => (
                <div key={h.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ fontSize: 13, color: 'var(--ink2)', width: 110, flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.name}</div>
                  <div style={{ flex: 1, height: 8, background: 'var(--bg)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', background: 'var(--accent)', borderRadius: 4, width: `${Math.min(100, h.items * 3)}%`, transition: 'width .6s' }} />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--accent)', width: 28, textAlign: 'right' }}>{h.items}</div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Hostel list */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <CardTitle>Hostels</CardTitle>
          <Btn small onClick={() => navigate('/admin/hostels')}>Manage All →</Btn>
        </div>
        {hostels.length === 0 ? <EmptyState icon="🏢" title="No hostels" sub="Create a hostel first." /> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                {['Hostel Name','Capacity','Menu Items','Action'].map(h => (
                  <th key={h} style={{ fontSize: 11, fontWeight: 500, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.6px', padding: '0 12px 10px', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hostels.map(h => (
                <tr key={h.id}>
                  <td style={{ padding: '12px', borderBottom: '1px solid var(--border)' }}><strong>{h.name}</strong></td>
                  <td style={{ padding: '12px', borderBottom: '1px solid var(--border)', color: 'var(--ink2)' }}>{h.capacity}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid var(--border)', color: 'var(--accent)', fontWeight: 500 }}>{menus.filter(m => m.hostel_id === h.id).length}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid var(--border)' }}>
                    <Btn small variant="outline" onClick={() => navigate('/admin/hostels')}>View</Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </Layout>
  )
}
