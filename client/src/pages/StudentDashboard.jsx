import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { Card, Spinner, EmptyState, Btn, SectionHeader, Badge } from '../components/ui'
import { getMyHostelMenus, getAllAnnouncements, getAllSpecialDinners } from '../api/api'
import { getProfile } from '../api/auth'
import { useAuthStore } from '../store/useAuthStore'
import useIsMobile from '../hooks/useIsMobile'

const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']
const MEAL_TYPES = ['BREAKFAST','LUNCH','SNACKS','DINNER']
const MEAL_ICON  = { BREAKFAST:'☀️', LUNCH:'🍱', SNACKS:'🍪', DINNER:'🌙' }
const MEAL_TIME  = { BREAKFAST:'7:30–9:30 AM', LUNCH:'12:30–2:30 PM', SNACKS:'5:00–6:00 PM', DINNER:'7:30–9:30 PM' }
const TODAY_KEY  = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'][new Date().getDay()]

export default function StudentDashboard() {
  const { user, updateUser } = useAuthStore()
  const navigate   = useNavigate()
  const isMobile   = useIsMobile()
  const [menus, setMenus]         = useState([])
  const [announcements, setAnn]   = useState([])
  const [specials, setSpecials]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [activeMeal, setActiveMeal] = useState(() => {
    const h = new Date().getHours()
    if (h < 10) return 'BREAKFAST'
    if (h < 15) return 'LUNCH'
    if (h < 18) return 'SNACKS'
    return 'DINNER'
  })

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const pRes = await getProfile()
      updateUser(pRes.data.user)
      const freshUser = pRes.data.user
      const [mRes, aRes, sRes] = await Promise.all([
        freshUser?.hostel_id ? getMyHostelMenus() : Promise.resolve({ data:{ menus:[] } }),
        getAllAnnouncements(),
        getAllSpecialDinners(),
      ])
      setMenus(mRes.data.menus || [])
      setAnn((aRes.data.announcements || []).slice(0,3))
      setSpecials((sRes.data.specialDinners || []).filter(s => new Date(s.event_date) >= new Date()).slice(0,2))
    } catch {}
    setLoading(false)
  }

  if (loading) return <Layout><div style={{paddingTop:80}}><Spinner size={32}/></div></Layout>

  const now       = new Date()
  const greeting  = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening'
  const todayItems = menus.filter(m => m.day === TODAY_KEY && m.meal_type === activeMeal)
  const allToday   = menus.filter(m => m.day === TODAY_KEY)

  return (
    <Layout>
      {/* Greeting banner */}
      <div style={{ background:'linear-gradient(135deg, var(--accent-dark), var(--accent))', borderRadius:'var(--radius)', padding: isMobile ? '20px 18px' : '24px 28px', marginBottom:20, color:'#fff', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', right:-20, top:-20, fontSize:80, opacity:.08 }}>🍽️</div>
        <div style={{ fontSize: isMobile ? 11 : 12, opacity:.7, textTransform:'uppercase', letterSpacing:'1px', marginBottom:4 }}>
          {now.toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })}
        </div>
        <div style={{ fontFamily:'var(--font-serif)', fontSize: isMobile ? 20 : 24, fontWeight:600, marginBottom:4 }}>
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </div>
        <div style={{ fontSize: isMobile ? 12 : 13, opacity:.8 }}>
          {user?.hostel?.name || (user?.hostel_id ? `Hostel #${user.hostel_id}` : 'No hostel assigned')}
        </div>
      </div>

      {!user?.hostel_id && (
        <div style={{ background:'var(--accent2-light)', border:'1.5px solid var(--accent2)', borderRadius:10, padding:'12px 16px', marginBottom:20, fontSize:13, display:'flex', gap:10, alignItems:'center' }}>
          <span style={{fontSize:18}}>⚠️</span>
          <div>No hostel assigned. <strong style={{cursor:'pointer', textDecoration:'underline'}} onClick={() => {}}>Set it from your profile →</strong></div>
        </div>
      )}

      {/* Quick stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10, marginBottom:20 }}>
        {[
          { label:"Today's items", val: allToday.length || '—', icon:'🍽️', color:'var(--accent)' },
          { label:'Announcements', val: announcements.length, icon:'📢', color:'var(--accent2)', path:'/announcements' },
        ].map(k => (
          <div key={k.label} onClick={() => k.path && navigate(k.path)}
            style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'14px 16px', cursor:k.path?'pointer':'default' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
              <span style={{ fontSize:11, color:'var(--ink3)', fontWeight:500, textTransform:'uppercase', letterSpacing:'.6px' }}>{k.label}</span>
              <span style={{ fontSize:20 }}>{k.icon}</span>
            </div>
            <div style={{ fontFamily:'var(--font-serif)', fontSize:28, fontWeight:600, color:k.color }}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Today's Menu */}
      <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)', marginBottom:20, overflow:'hidden' }}>
        <div style={{ padding:'16px 18px 12px', borderBottom:'1px solid var(--border)' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
            <div style={{ fontFamily:'var(--font-serif)', fontSize:17, fontWeight:600 }}>Today's Menu</div>
            <button onClick={() => navigate('/menu')} style={{ background:'none', border:'none', color:'var(--accent)', fontSize:13, fontWeight:500, cursor:'pointer' }}>Full week →</button>
          </div>
          {/* Meal type tabs */}
          <div style={{ display:'flex', gap:6, overflowX:'auto', paddingBottom:2 }}>
            {MEAL_TYPES.map(m => (
              <button key={m} onClick={() => setActiveMeal(m)} style={{
                flexShrink:0, padding:'7px 14px', borderRadius:20, fontSize:12, fontWeight:600,
                border:'1.5px solid '+(activeMeal===m ? 'var(--accent)' : 'var(--border)'),
                background: activeMeal===m ? 'var(--accent)' : '#fff',
                color: activeMeal===m ? '#fff' : 'var(--ink2)', cursor:'pointer',
              }}>
                {MEAL_ICON[m]} {m.slice(0,1)+m.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
        <div style={{ padding:'4px 0 8px' }}>
          <div style={{ padding:'8px 18px', fontSize:11, color:'var(--ink3)' }}>⏰ {MEAL_TIME[activeMeal]}</div>
          {todayItems.length === 0 ? (
            <EmptyState icon="🥗" title="Nothing added yet" sub="Check back later or browse the full week." />
          ) : (
            todayItems.map(item => (
              <div key={item.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 18px', borderBottom:'1px solid var(--bg)' }}>
                <div style={{ width:40, height:40, background:'var(--bg)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>🍽️</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14, fontWeight:500 }}>{item.dish_name}</div>
                  <div style={{ fontSize:11, color:'var(--ink3)', marginTop:1 }}>{item.meal_type}</div>
                </div>
                <button onClick={() => navigate('/feedback')} style={{ background:'none', border:'1px solid var(--border)', borderRadius:8, padding:'5px 10px', fontSize:12, color:'var(--ink2)', cursor:'pointer' }}>⭐ Rate</button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Announcements */}
      {announcements.length > 0 && (
        <div style={{ marginBottom:20 }}>
          <SectionHeader title="📢 Announcements" action="See all" onAction={() => navigate('/announcements')} />
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {announcements.map(a => (
              <div key={a.id} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'14px 16px', borderLeft:'3px solid var(--accent)' }}>
                <div style={{ fontSize:14, fontWeight:600, marginBottom:4 }}>{a.title}</div>
                <div style={{ fontSize:13, color:'var(--ink2)', lineHeight:1.5 }}>{a.description.slice(0,120)}{a.description.length>120?'...':''}</div>
                <div style={{ fontSize:11, color:'var(--ink3)', marginTop:6 }}>{new Date(a.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Special Dinners */}
      {specials.length > 0 && (
        <div>
          <SectionHeader title="🎉 Upcoming Special Dinners" action="See all" onAction={() => navigate('/special-dinners')} />
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {specials.map(s => (
              <div key={s.id} style={{ background:'linear-gradient(135deg,#fff9f3,#fff)', border:'1.5px solid var(--accent2)', borderRadius:'var(--radius-sm)', padding:'14px 16px', display:'flex', gap:12, alignItems:'center' }}>
                <span style={{ fontSize:28 }}>🎉</span>
                <div>
                  <div style={{ fontSize:14, fontWeight:600 }}>{s.title}</div>
                  <div style={{ fontSize:12, color:'var(--accent2)', fontWeight:500, marginTop:2 }}>
                    {new Date(s.event_date).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout>
  )
}
