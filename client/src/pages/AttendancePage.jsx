import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Spinner, EmptyState } from '../components/ui'
import { getMyHostelMenus, markAttendance, getMyAttendance } from '../api/api'
import { useToast } from '../components/ui'

const MEAL_TYPES = ['BREAKFAST','LUNCH','SNACKS','DINNER']
const MEAL_ICON  = { BREAKFAST:'☀️', LUNCH:'🍱', SNACKS:'🍪', DINNER:'🌙' }
const MEAL_TIME  = { BREAKFAST:'7:30–9:30 AM', LUNCH:'12:30–2:30 PM', SNACKS:'5:00–6:00 PM', DINNER:'7:30–9:30 PM' }

// TODAY only — derive from current date
const DAYS      = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY']
const TODAY_KEY = DAYS[new Date().getDay()]
const TODAY_LABEL = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })

export default function AttendancePage() {
  const toast = useToast()
  const [menus,      setMenus]      = useState([])
  const [attendance, setAttendance] = useState({})  // { menu_id: bool }
  const [loading,    setLoading]    = useState(true)
  const [saving,     setSaving]     = useState({})

  useEffect(() => {
    Promise.all([getMyHostelMenus(), getMyAttendance()])
      .then(([mRes, aRes]) => {
        setMenus(mRes.data.menus || [])
        setAttendance(aRes.data.attendance || {})
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // ✅ Only today's menu — NO day picker
  const todayMenus = menus.filter(m => m.day === TODAY_KEY)
  const mealGroups = MEAL_TYPES
    .map(mt => ({ type: mt, items: todayMenus.filter(m => m.meal_type === mt) }))
    .filter(g => g.items.length > 0)

  const toggle = async (menuId, current) => {
    const next = !current
    setAttendance(p => ({ ...p, [menuId]: next }))
    setSaving(p => ({ ...p, [menuId]: true }))
    try {
      await markAttendance({ menu_id: menuId, will_attend: next })
      toast.show(next ? '✅ Marked attending' : '❌ Marked skip', next ? 'success' : 'default')
    } catch {
      setAttendance(p => ({ ...p, [menuId]: current }))
      toast.show('Failed to update', 'error')
    }
    setSaving(p => ({ ...p, [menuId]: false }))
  }

  const attending = todayMenus.filter(m => attendance[m.id] === true).length
  const skipping  = todayMenus.filter(m => attendance[m.id] === false).length

  if (loading) return <Layout title="Today's Attendance"><Spinner/></Layout>

  return (
    <Layout title="Today's Attendance" subtitle={`Mark which meals you'll eat — ${TODAY_LABEL}`}>

      {/* Impact banner */}
      <div style={{ background:'linear-gradient(135deg,var(--accent-dark),var(--accent))', borderRadius:14, padding:'16px 20px', marginBottom:20, color:'#fff' }}>
        <div style={{ fontFamily:'var(--font-serif)', fontSize:17, fontWeight:600, marginBottom:4 }}>Help reduce food waste 🌿</div>
        <div style={{ fontSize:12, opacity:.85, lineHeight:1.5 }}>Your RSVP lets the mess cook the right amount. Marking "Skip" = less food wasted today.</div>
      </div>

      {/* Today summary pills */}
      {todayMenus.length > 0 && (
        <div style={{ display:'flex', gap:10, marginBottom:20 }}>
          {[
            { label:'Eating',      count: attending,                              color:'var(--accent)' },
            { label:'Skipping',    count: skipping,                               color:'var(--red)' },
            { label:'Not marked',  count: todayMenus.length - attending - skipping, color:'var(--ink3)' },
          ].map(s => (
            <div key={s.label} style={{ flex:1, background:'#fff', border:'1px solid var(--border)', borderRadius:10, padding:'10px 12px', textAlign:'center' }}>
              <div style={{ fontFamily:'var(--font-serif)', fontSize:22, fontWeight:700, color:s.color }}>{s.count}</div>
              <div style={{ fontSize:10, color:'var(--ink3)', marginTop:2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {mealGroups.length === 0 ? (
        <EmptyState icon="📋" title={`No menu set for ${TODAY_KEY.slice(0,1)+TODAY_KEY.slice(1).toLowerCase()}`}
          sub="The secretary hasn't added today's menu yet. Check back later." />
      ) : (
        mealGroups.map(group => (
          <div key={group.type} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:14, marginBottom:14, overflow:'hidden' }}>
            {/* Meal header */}
            <div style={{ padding:'12px 18px', background:'var(--bg)', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontSize:20 }}>{MEAL_ICON[group.type]}</span>
              <div>
                <div style={{ fontWeight:700, fontSize:15 }}>{group.type.slice(0,1)+group.type.slice(1).toLowerCase()}</div>
                <div style={{ fontSize:11, color:'var(--ink3)' }}>{MEAL_TIME[group.type]}</div>
              </div>
            </div>

            {/* Dishes */}
            {group.items.map(item => {
              const status = attendance[item.id]
              return (
                <div key={item.id} style={{ padding:'14px 18px', display:'flex', alignItems:'center', gap:14, borderBottom:'1px solid var(--bg)' }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight:500 }}>{item.dish_name}</div>
                    {status !== undefined && (
                      <div style={{ fontSize:12, marginTop:2, color:status?'var(--accent)':'var(--red)', fontWeight:500 }}>
                        {status ? '✅ You said you\'ll eat this' : '❌ You said you\'ll skip this'}
                      </div>
                    )}
                  </div>
                  <div style={{ display:'flex', gap:8, flexShrink:0 }}>
                    <button
                      onClick={() => status !== true && toggle(item.id, status)}
                      disabled={saving[item.id]}
                      style={{
                        padding:'9px 16px', borderRadius:10, fontSize:13, fontWeight:600, cursor:saving[item.id]?'wait':'pointer',
                        border:'1.5px solid '+(status===true?'var(--accent)':'var(--border)'),
                        background:status===true?'var(--accent)':'#fff',
                        color:status===true?'#fff':'var(--ink2)',
                        opacity:saving[item.id]?.6:1, transition:'all .15s',
                      }}>
                      ✅ Eating
                    </button>
                    <button
                      onClick={() => status !== false && toggle(item.id, status)}
                      disabled={saving[item.id]}
                      style={{
                        padding:'9px 16px', borderRadius:10, fontSize:13, fontWeight:600, cursor:saving[item.id]?'wait':'pointer',
                        border:'1.5px solid '+(status===false?'var(--red)':'var(--border)'),
                        background:status===false?'var(--red-light)':'#fff',
                        color:status===false?'var(--red)':'var(--ink2)',
                        opacity:saving[item.id]?.6:1, transition:'all .15s',
                      }}>
                      ❌ Skip
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ))
      )}

      <div style={{ marginTop:16, padding:'12px 16px', background:'var(--bg)', borderRadius:10, fontSize:12, color:'var(--ink3)', textAlign:'center', lineHeight:1.5 }}>
        Attendance is for <strong>today only</strong>. You can change your response at any time before the meal is served.
      </div>
    </Layout>
  )
}
