import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Spinner, EmptyState } from '../components/ui'
import { getMyHostelMenus } from '../api/api'
import useIsMobile from '../hooks/useIsMobile'

const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']
const MEAL_TYPES = ['BREAKFAST','LUNCH','SNACKS','DINNER']
const MEAL_ICON  = { BREAKFAST:'☀️', LUNCH:'🍱', SNACKS:'🍪', DINNER:'🌙' }
const MEAL_COLOR = { BREAKFAST:'#FFF8E1', LUNCH:'#E3F2FD', SNACKS:'var(--accent-light)', DINNER:'#F3E5F5' }
const TODAY_KEY  = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'][new Date().getDay()]

export default function MenuPage() {
  const isMobile = useIsMobile()
  const [menus,   setMenus]   = useState([])
  const [loading, setLoading] = useState(true)
  const [selDay,  setSelDay]  = useState(TODAY_KEY)

  useEffect(() => {
    getMyHostelMenus()
      .then(r => setMenus(r.data.menus || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const dayItems  = menus.filter(m => m.day === selDay)
  const byMeal    = (mt) => dayItems.filter(m => m.meal_type === mt)
  const totalByDay = (d) => menus.filter(m => m.day === d).length

  if (loading) return <Layout title="Weekly Menu"><Spinner/></Layout>

  return (
    <Layout title="Weekly Menu" subtitle="Your mess menu for the week">
      {menus.length === 0 ? (
        <EmptyState icon="📋" title="No menu yet" sub="Your mess secretary hasn't published this week's menu." />
      ) : (
        <>
          {/* Day selector — scrollable on mobile */}
          <div style={{ display:'flex', gap:8, overflowX:'auto', marginBottom:20, paddingBottom:2 }}>
            {DAYS.map(d => {
              const count   = totalByDay(d)
              const isToday = d === TODAY_KEY
              const active  = d === selDay
              return (
                <button key={d} onClick={() => setSelDay(d)} style={{
                  flexShrink:0, display:'flex', flexDirection:'column', alignItems:'center', gap:2,
                  padding:'10px 14px', borderRadius:12, cursor:'pointer', minWidth:60,
                  border:'1.5px solid '+(active?'var(--accent)':'var(--border)'),
                  background: active ? 'var(--accent)' : isToday ? 'var(--accent-light)' : '#fff',
                  color: active ? '#fff' : isToday ? 'var(--accent)' : 'var(--ink2)',
                }}>
                  <span style={{ fontSize:11, fontWeight:600, textTransform:'uppercase', letterSpacing:'.5px' }}>{d.slice(0,3)}</span>
                  <span style={{ fontSize:16, fontWeight:700, fontFamily:'var(--font-serif)' }}>{count}</span>
                  {isToday && <span style={{ fontSize:9, fontWeight:600, opacity:.8 }}>TODAY</span>}
                </button>
              )
            })}
          </div>

          {/* Selected day meals */}
          {dayItems.length === 0 ? (
            <EmptyState icon="🥗" title={`No menu for ${selDay.slice(0,1)+selDay.slice(1).toLowerCase()}`} sub="The secretary hasn't added items for this day yet." />
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              {MEAL_TYPES.map(mt => {
                const items = byMeal(mt)
                if (items.length === 0) return null
                return (
                  <div key={mt} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)', overflow:'hidden' }}>
                    {/* Meal header */}
                    <div style={{ background: MEAL_COLOR[mt], padding:'12px 16px', display:'flex', alignItems:'center', gap:10, borderBottom:'1px solid var(--border)' }}>
                      <span style={{ fontSize:20 }}>{MEAL_ICON[mt]}</span>
                      <span style={{ fontWeight:700, fontSize:15 }}>{mt.slice(0,1)+mt.slice(1).toLowerCase()}</span>
                      <span style={{ marginLeft:'auto', fontSize:11, color:'var(--ink3)' }}>{items.length} item{items.length>1?'s':''}</span>
                    </div>
                    {/* Items */}
                    {items.map((item, i) => (
                      <div key={item.id} style={{ padding:'12px 16px', display:'flex', alignItems:'center', gap:12, borderBottom: i<items.length-1 ? '1px solid var(--bg)' : 'none' }}>
                        <div style={{ width:36, height:36, background:'var(--bg)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>🍽️</div>
                        <div style={{ fontSize:14, fontWeight:500 }}>{item.dish_name}</div>
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </Layout>
  )
}
