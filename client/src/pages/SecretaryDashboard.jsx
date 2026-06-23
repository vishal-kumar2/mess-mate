import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, CardTitle, Spinner, EmptyState, Btn, Badge } from '../components/ui'
import { getMyHostelMenus, getAllAnnouncements, getAllSpecialDinners } from '../api/api'
import { getProfile } from '../api/auth'
import { useAuthStore } from '../store/useAuthStore'
import { useNavigate } from 'react-router-dom'
import useIsMobile from '../hooks/useIsMobile'

const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']

export default function SecretaryDashboard() {
  const { user, updateUser } = useAuthStore()
  const navigate  = useNavigate()
  const isMobile  = useIsMobile()
  const [menus, setMenus]       = useState([])
  const [ann,   setAnn]         = useState([])
  const [spec,  setSpec]        = useState([])
  const [hostelName, setHN]     = useState('')
  const [loading, setLoading]   = useState(true)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const pRes = await getProfile()
      const fu = pRes.data.user
      updateUser(fu)
      setHN(fu?.hostel?.name || (fu?.hostel_id ? `Hostel #${fu.hostel_id}` : null))
      const [m, a, s] = await Promise.all([
        fu?.hostel_id ? getMyHostelMenus() : Promise.resolve({ data:{ menus:[] } }),
        getAllAnnouncements(),
        getAllSpecialDinners(),
      ])
      setMenus(m.data.menus || [])
      setAnn(a.data.announcements || [])
      setSpec(s.data.specialDinners || [])
    } catch {}
    setLoading(false)
  }

  if (loading) return <Layout title="Secretary Dashboard"><Spinner/></Layout>

  const menuByDay = {}
  DAYS.forEach(d => { menuByDay[d] = menus.filter(m => m.day === d) })
  const covered = DAYS.filter(d => menuByDay[d].length > 0).length

  const QUICK = [
    { icon:'📋', label:'Manage Menu',     sub:'Add/edit daily items',path:'/secretary/menu',            accent:'var(--accent)' },
    { icon:'📢', label:'Announcements',   sub:'Post hostel notices', path:'/secretary/announcements',   accent:'var(--accent2)' },
    { icon:'🎉', label:'Special Dinners',sub:'Plan and Manage special events',path:'/secretary/special-dinners', accent:'var(--purple)' },
    { icon:'📝', label:'View Complaints',sub:'Students Complaints',path:'/secretary/complaints',        accent:'var(--red)' },
  ]

  return (
    <Layout
      title="Secretary Dashboard"
      subtitle={hostelName ? `Managing ${hostelName}` : 'No hostel assigned'}
      actions={!isMobile && <Btn onClick={() => navigate('/secretary/menu')}>+ Add Menu Item</Btn>}
    >
      {!user?.hostel_id && (
        <div style={{ background:'var(--red-light)', border:'1.5px solid var(--red)', borderRadius:10, padding:'12px 16px', marginBottom:20, fontSize:13, display:'flex', gap:10 }}>
          <span style={{fontSize:18}}>⚠️</span>
          <div><strong>No hostel assigned.</strong> Ask an admin to assign you to a hostel. Or update from your profile.</div>
        </div>
      )}

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10, marginBottom:20 }}>
        {[
          { label:'Menu items', val:menus.length, icon:'🍽️', color:'var(--accent)', path:'/secretary/menu' },
          { label:'Days covered', val:`${covered}/7`, icon:'📅', color: covered===7?'var(--accent)':'var(--accent2)' },
          { label:'Announcements', val:ann.length, icon:'📢', color:'var(--accent2)', path:'/secretary/announcements' },
          { label:'Complaints', val:spec.length, icon:'⚠️', color:'var(--red)' },
        ].map(k => (
          <div key={k.label} onClick={() => k.path && navigate(k.path)}
            style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'14px 16px', cursor:k.path?'pointer':'default' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
              <span style={{ fontSize:11, color:'var(--ink3)', fontWeight:500, textTransform:'uppercase', letterSpacing:'.6px' }}>{k.label}</span>
              <span>{k.icon}</span>
            </div>
            <div style={{ fontFamily:'var(--font-serif)', fontSize:28, fontWeight:600, color:k.color }}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Quick action cards */}
      <div style={{ display:'grid', gridTemplateColumns: isMobile ? 'repeat(2,1fr)' : 'repeat(4,1fr)', gap:10, marginBottom:20 }}>
        {QUICK.map(item => (
          <div key={item.label} onClick={() => navigate(item.path)}
            style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding: isMobile?'16px 14px':20, cursor:'pointer' }}>
            <div style={{ fontSize:isMobile?28:32, marginBottom:10 }}>{item.icon}</div>
            <div style={{ fontSize: isMobile?13:14, fontWeight:600, color:'var(--ink)', marginBottom:3 }}>{item.label}</div>
            <div style={{ fontSize:11, color:'var(--ink3)', lineHeight:1.4 }}>{item.sub}</div>
          </div>
        ))}
      </div>

      {/* Weekly coverage bar */}
      <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:20 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
          <div style={{ fontSize:13, fontWeight:600, color:'var(--ink2)' }}>Weekly Menu Coverage</div>
          <button onClick={() => navigate('/secretary/menu')} style={{ background:'none', border:'none', color:'var(--accent)', fontSize:13, fontWeight:500, cursor:'pointer' }}>Manage →</button>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:6 }}>
          {DAYS.map(d => {
            const count = menuByDay[d].length
            return (
              <div key={d} onClick={() => navigate('/secretary/menu')}
                style={{ textAlign:'center', padding:'10px 4px', background: count>0?'var(--accent-light)':'var(--bg)', borderRadius:8, border:'1px solid '+(count>0?'var(--accent)':'var(--border)'), cursor:'pointer' }}>
                <div style={{ fontSize:9, fontWeight:600, color:'var(--ink3)', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:4 }}>{d.slice(0,3)}</div>
                <div style={{ fontFamily:'var(--font-serif)', fontSize:20, fontWeight:600, color: count>0?'var(--accent)':'var(--ink3)', lineHeight:1 }}>{count}</div>
              </div>
            )
          })}
        </div>
        {covered < 7 && (
          <div style={{ marginTop:12, padding:'10px 14px', background:'var(--accent2-light)', borderRadius:8, fontSize:13 }}>
            ⚠️ <strong>{7-covered} day{7-covered>1?'s':''}</strong> still need menu items. <span style={{ color:'var(--accent)', cursor:'pointer', fontWeight:500 }} onClick={() => navigate('/secretary/menu')}>Add now →</span>
          </div>
        )}
      </div>
    </Layout>
  )
}
