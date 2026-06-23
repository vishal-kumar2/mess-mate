// Admin All Menus page
import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, Spinner, EmptyState, Btn, Badge } from '../components/ui'
import { getAllMenus, getAllHostels } from '../api/api'

const MEAL_TYPES = ['BREAKFAST','LUNCH','SNACKS','DINNER']
const MEAL_COLORS = { BREAKFAST: 'orange', LUNCH: 'purple', SNACKS: 'green', DINNER: 'grey' }

export default function AdminMenusPage() {
  const [menus, setMenus]     = useState([])
  const [hostels, setHostels] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterHostel, setFilterHostel] = useState('ALL')
  const [filterDay, setFilterDay] = useState('ALL')

  useEffect(() => {
    Promise.all([getAllMenus(), getAllHostels()])
      .then(([m, h]) => { setMenus(m.data.menus || []); setHostels(h.data.hostels || []) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']

  const displayed = menus
    .filter(m => filterHostel === 'ALL' || m.hostel_id === parseInt(filterHostel))
    .filter(m => filterDay === 'ALL' || m.day === filterDay)

  const hostelName = (id) => hostels.find(h => h.id === id)?.name || `Hostel #${id}`

  return (
    <Layout title="All Menus" subtitle={`${menus.length} total menu items across all hostels`}>
      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div>
          <select value={filterHostel} onChange={e => setFilterHostel(e.target.value)}
            style={{ padding: '8px 14px', border: '1.5px solid var(--border)', borderRadius: 9, fontSize: 13, background: '#fff', cursor: 'pointer' }}>
            <option value="ALL">All Hostels</option>
            {hostels.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => setFilterDay('ALL')} style={tab('ALL', filterDay)}>All Days</button>
          {DAYS.map(d => <button key={d} onClick={() => setFilterDay(d)} style={tab(d, filterDay)}>{d.slice(0,3)}</button>)}
        </div>
      </div>

      {loading ? <Spinner size={32} /> : displayed.length === 0 ? (
        <EmptyState icon="📋" title="No menu items found" sub="Adjust filters or have secretaries add menu items." />
      ) : (
        <Card>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                {['Dish Name', 'Meal Type', 'Day', 'Hostel', 'Created'].map(h => (
                  <th key={h} style={{ fontSize: 11, fontWeight: 500, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.6px', padding: '0 12px 10px', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map(item => (
                <tr key={item.id}>
                  <td style={{ padding: '11px 12px', borderBottom: '1px solid var(--border)' }}><strong>{item.dish_name}</strong></td>
                  <td style={{ padding: '11px 12px', borderBottom: '1px solid var(--border)' }}><Badge color={MEAL_COLORS[item.meal_type]}>{item.meal_type}</Badge></td>
                  <td style={{ padding: '11px 12px', borderBottom: '1px solid var(--border)', color: 'var(--ink2)' }}>{item.day}</td>
                  <td style={{ padding: '11px 12px', borderBottom: '1px solid var(--border)', color: 'var(--ink2)' }}>{hostelName(item.hostel_id)}</td>
                  <td style={{ padding: '11px 12px', borderBottom: '1px solid var(--border)', color: 'var(--ink3)' }}>{new Date(item.created_at).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </Layout>
  )
}

const tab = (val, curr) => ({
  padding: '7px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500,
  border: '1.5px solid ' + (curr === val ? 'var(--accent)' : 'var(--border)'),
  background: curr === val ? 'var(--accent)' : '#fff',
  color: curr === val ? '#fff' : 'var(--ink2)',
  cursor: 'pointer', fontFamily: 'var(--font-sans)',
})
