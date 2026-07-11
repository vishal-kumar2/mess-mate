import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'
import { supabase } from '../lib/supabaseClient'
import NotificationBell from './NotificationBell'
import ProfileModal from './ProfileModal'
import useIsMobile from '../hooks/useIsMobile'

const NAV = {
  STUDENT: [
    { icon:'🏠', label:'Home',        path:'/dashboard' },
    { icon:'📅', label:'Menu',        path:'/menu' },
    { icon:'✅', label:'Attendance',  path:'/attendance' },
    { icon:'⭐', label:'Rate',        path:'/feedback' },
    { icon:'📢', label:'Notice',      path:'/announcements' },
    { icon:'🚨', label:'Emergency',   path:'/emergency-contacts' },
    { icon:'💬', label:'Complaints',  path:'/complaints' },
    { icon:'🎉', label:'Events',      path:'/special-dinners' },
  ],
  SECRETARY: [
    { icon:'🏠', label:'Home',        path:'/secretary' },
    { icon:'📋', label:'Menu',        path:'/secretary/menu' },
    { icon:'✅', label:'Headcount',   path:'/secretary/attendance' },   // ✅ FIXED
    { icon:'📢', label:'Announce',    path:'/secretary/announcements' },
    { icon:'🎉', label:'Events',      path:'/secretary/special-dinners' },
    { icon:'💬', label:'Feedback',    path:'/secretary/feedback' },
    { icon:'📝', label:'Complaints',  path:'/secretary/complaints' },
  ],
  ADMIN: [
    { icon:'📊', label:'Overview',    path:'/admin' },
    { icon:'🏢', label:'Hostels',     path:'/admin/hostels' },
    { icon:'📋', label:'Menus',       path:'/admin/menus' },
    { icon:'🌿', label:'Attendance',  path:'/admin/attendance' },
    { icon:'📝', label:'Complaints',  path:'/admin/complaints' },
    { icon:'🚨', label:'Emergency',   path:'/admin/emergency-contacts' },
    { icon:'📢', label:'Announce',    path:'/admin/announcements' },
    { icon:'🎉', label:'Events',      path:'/admin/special-dinners' },
  ],
}

// Mobile bottom nav: 5 most important per role
const MOBILE_NAV = {
  STUDENT:   [NAV.STUDENT[0], NAV.STUDENT[1], NAV.STUDENT[2], NAV.STUDENT[3], NAV.STUDENT[6]],
  SECRETARY: [NAV.SECRETARY[0], NAV.SECRETARY[1], NAV.SECRETARY[2], NAV.SECRETARY[3], NAV.SECRETARY[5]],
  ADMIN:     [NAV.ADMIN[0], NAV.ADMIN[1], NAV.ADMIN[2], NAV.ADMIN[3], NAV.ADMIN[4]],
}

const ROLE_COLOR = { ADMIN:'var(--purple)', SECRETARY:'var(--accent2)', STUDENT:'var(--accent)' }
const ROLE_LABEL = { ADMIN:'Administrator', SECRETARY:'Mess Secretary', STUDENT:'Student' }

export default function Sidebar() {
  const navigate   = useNavigate()
  const location   = useLocation()
  const { user, clear } = useAuthStore()
  const isMobile   = useIsMobile()
  const [showProfile, setShowProfile] = useState(false)

  const nav       = NAV[user?.role] || NAV.STUDENT
  const mobileNav = MOBILE_NAV[user?.role] || MOBILE_NAV.STUDENT
  const roleColor = ROLE_COLOR[user?.role] || 'var(--accent)'
  const initials  = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U'

  const handleLogout = async () => {
    await supabase.auth.signOut() // AuthProvider's SIGNED_OUT listener also calls clear(),
    clear()                       // but we call it directly too for an instant UI update
    navigate('/login')
  }

  if (isMobile) {
    return (
      <>
        <header style={mob.header}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <div style={{ ...mob.logoIcon, background:roleColor }}>🍽️</div>
            <span style={mob.logoText}>MessMate</span>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <NotificationBell />
            <div onClick={()=>setShowProfile(true)}
              style={{ ...mob.avatar, background:roleColor+'22', color:roleColor }}>
              {initials}
            </div>
          </div>
        </header>

        <nav style={mob.bottomNav}>
          {mobileNav.map(item => {
            const active = location.pathname === item.path
            return (
              <button key={item.path} onClick={()=>navigate(item.path)}
                style={{ ...mob.navBtn, color:active ? 'var(--accent)' : 'var(--ink3)' }}>
                <span style={{ fontSize:20, lineHeight:1 }}>{item.icon}</span>
                <span style={{ fontSize:9, fontWeight:active ? 700 : 400, marginTop:2 }}>{item.label}</span>
                {active && <span style={mob.dot}/>}
              </button>
            )
          })}
        </nav>

        {showProfile && <ProfileModal onClose={()=>setShowProfile(false)}/>}
      </>
    )
  }

  return (
    <>
      <aside style={desk.sidebar}>
        <div style={desk.logoRow}>
          <div style={{ display:'flex', alignItems:'center', gap:9, flex:1 }}>
            <div style={{ ...desk.logoIcon, background:roleColor }}>🍽️</div>
            <span style={desk.logoText}>MessMate</span>
          </div>
          <NotificationBell/>
        </div>

        <nav style={{ flex:1, padding:'8px 10px', overflowY:'auto' }}>
          <div style={desk.sectionLabel}>{ROLE_LABEL[user?.role]}</div>
          {nav.map(item => {
            const active = location.pathname === item.path
            return (
              <div key={item.path} onClick={()=>navigate(item.path)} style={{
                ...desk.navItem,
                background: active ? 'var(--accent-light)' : 'transparent',
                color:      active ? 'var(--accent)' : 'var(--ink2)',
                fontWeight: active ? 600 : 400,
              }}>
                <span style={desk.navIcon}>{item.icon}</span>
                {item.label}
              </div>
            )
          })}
        </nav>

        <div style={desk.userRow} onClick={()=>setShowProfile(true)}>
          <div style={{ ...desk.avatar, background:roleColor+'22', color:roleColor }}>{initials}</div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={desk.userName}>{user?.name}</div>
            <div style={desk.userRole}>{ROLE_LABEL[user?.role]}</div>
          </div>
          <div style={{ display:'flex', gap:4, alignItems:'center' }}>
            <span style={{ fontSize:12, color:'var(--ink3)' }}>✏️</span>
            <button onClick={e=>{e.stopPropagation();handleLogout()}} style={desk.logoutBtn} title="Logout">⏻</button>
          </div>
        </div>
      </aside>

      {showProfile && <ProfileModal onClose={()=>setShowProfile(false)}/>}
    </>
  )
}

const mob = {
  header:    { position:'fixed', top:0, left:0, right:0, height:56, background:'#fff', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 16px', zIndex:100 },
  logoIcon:  { width:30, height:30, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 },
  logoText:  { fontFamily:'var(--font-serif)', fontSize:17, fontWeight:600, color:'var(--ink)' },
  avatar:    { width:32, height:32, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:600, cursor:'pointer' },
  bottomNav: { position:'fixed', bottom:0, left:0, right:0, height:'var(--bottom-nav)', background:'#fff', borderTop:'1px solid var(--border)', display:'flex', zIndex:100, paddingBottom:'env(safe-area-inset-bottom,0px)' },
  navBtn:    { flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', border:'none', background:'none', cursor:'pointer', padding:'4px 0', position:'relative', gap:1 },
  dot:       { position:'absolute', bottom:4, left:'50%', transform:'translateX(-50%)', width:4, height:4, borderRadius:'50%', background:'var(--accent)' },
}
const desk = {
  sidebar:      { width:'var(--sidebar)', flexShrink:0, background:'var(--white)', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', position:'fixed', top:0, left:0, height:'100vh', overflowY:'auto' },
  logoRow:      { display:'flex', alignItems:'center', gap:8, padding:'20px 14px 18px', borderBottom:'1px solid var(--border)' },
  logoIcon:     { width:32, height:32, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 },
  logoText:     { fontFamily:'var(--font-serif)', fontSize:18, fontWeight:600, color:'var(--ink)' },
  sectionLabel: { fontSize:10, fontWeight:600, letterSpacing:'1.2px', color:'var(--ink3)', textTransform:'uppercase', padding:'4px 12px 8px', marginTop:4 },
  navItem:      { display:'flex', alignItems:'center', gap:10, padding:'9px 12px', borderRadius:10, cursor:'pointer', fontSize:13, transition:'all .12s', marginBottom:1 },
  navIcon:      { width:20, textAlign:'center', fontSize:15, flexShrink:0 },
  userRow:      { display:'flex', alignItems:'center', gap:10, padding:'12px 14px', borderTop:'1px solid var(--border)', cursor:'pointer' },
  avatar:       { width:32, height:32, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:600, flexShrink:0 },
  userName:     { fontSize:13, fontWeight:500, color:'var(--ink)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' },
  userRole:     { fontSize:11, color:'var(--ink3)' },
  logoutBtn:    { background:'none', border:'1px solid var(--border)', borderRadius:6, width:26, height:26, cursor:'pointer', fontSize:13, color:'var(--ink3)', display:'flex', alignItems:'center', justifyContent:'center' },
}
