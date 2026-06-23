import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, Spinner, EmptyState } from '../components/ui'
import { getMyEmergencyContacts } from '../api/api'
import useIsMobile from '../hooks/useIsMobile'

const ROLE_META = {
  Warden:     { icon:'👨‍💼', color:'var(--accent)',  bg:'var(--accent-light)' },
  Security:   { icon:'🛡️',  color:'var(--purple)', bg:'var(--purple-light)' },
  Medical:    { icon:'🏥',  color:'var(--red)',    bg:'var(--red-light)' },
  Principal:  { icon:'🏫',  color:'var(--accent2)', bg:'var(--accent2-light)' },
  Default:    { icon:'📞',  color:'var(--ink2)',   bg:'var(--bg)' },
}
const meta = (role) => ROLE_META[role] || ROLE_META.Default

export default function EmergencyContactsPage() {
  const isMobile = useIsMobile()
  const [contacts, setContacts] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    getMyEmergencyContacts()
      .then(r => setContacts(r.data.contacts || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Layout title="Emergency Contacts"><Spinner/></Layout>

  return (
    <Layout title="Emergency Contacts" subtitle="Important contacts for your hostel">
      <div style={{ background:'linear-gradient(135deg,#fff0f0,#fff5f5)', border:'1.5px solid var(--red)', borderRadius:12, padding:'14px 18px', marginBottom:24, display:'flex', gap:12, alignItems:'center' }}>
        <span style={{ fontSize:24 }}>🚨</span>
        <div>
          <div style={{ fontSize:14, fontWeight:700, color:'var(--red)' }}>Emergency Contacts</div>
          <div style={{ fontSize:12, color:'var(--ink3)', marginTop:2 }}>Call immediately in case of emergency. Keep this page bookmarked.</div>
        </div>
      </div>

      {contacts.length === 0 ? (
        <EmptyState icon="📞" title="No contacts added yet" sub="Your hostel admin hasn't added emergency contacts yet." />
      ) : (
        <div style={{ display:'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill,minmax(280px,1fr))', gap:14 }}>
          {contacts.map(c => {
            const m = meta(c.role)
            return (
              <a key={c.id} href={`tel:${c.phone}`} style={{ textDecoration:'none' }}>
                <div style={{ background:'#fff', border:`1.5px solid ${m.color}22`, borderRadius:14, padding:'18px 20px', display:'flex', gap:14, alignItems:'center', cursor:'pointer', transition:'box-shadow .15s', boxShadow:'0 1px 4px rgba(0,0,0,.04)' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,.1)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow='0 1px 4px rgba(0,0,0,.04)'}>
                  <div style={{ width:50, height:50, borderRadius:12, background:m.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:24, flexShrink:0 }}>
                    {m.icon}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:11, fontWeight:700, color:m.color, textTransform:'uppercase', letterSpacing:'1px', marginBottom:3 }}>{c.role}</div>
                    <div style={{ fontSize:16, fontWeight:600, color:'var(--ink)', marginBottom:4 }}>{c.name}</div>
                    <div style={{ fontSize:14, color:m.color, fontWeight:600 }}>📞 {c.phone}</div>
                  </div>
                  <div style={{ fontSize:22, color:m.color, opacity:.6 }}>›</div>
                </div>
              </a>
            )
          })}
        </div>
      )}

      <div style={{ marginTop:24, padding:'14px 18px', background:'var(--bg)', borderRadius:10, fontSize:12, color:'var(--ink3)', textAlign:'center' }}>
        Tap any contact to call directly. In life-threatening emergencies also dial <strong>112</strong>.
      </div>
    </Layout>
  )
}
