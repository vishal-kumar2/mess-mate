import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Spinner, EmptyState, Btn, Badge, Modal, Field, inputStyle } from '../components/ui'
import { getAllHostels, getHostelComplaintsById, getHostelComplaints, updateComplaintStatus } from '../api/api'
import { useToast } from '../components/ui'
import { useAuthStore } from '../store/useAuthStore'
import client from '../api/client'

const CAT_META = {
  FOOD:        { icon:'🍽️', color:'orange', label:'Food Quality' },
  HYGIENE:     { icon:'🧹', color:'red',    label:'Hygiene' },
  MAINTENANCE: { icon:'🔧', color:'purple', label:'Maintenance' },
  STAFF:       { icon:'👤', color:'grey',   label:'Staff Behavior' },
  OTHER:       { icon:'📝', color:'grey',   label:'Other' },
}
const STATUS_META = {
  PENDING:     { color:'orange', label:'Pending',     icon:'⏳', bgVar:'var(--accent2-light)', textVar:'var(--accent2)' },
  IN_PROGRESS: { color:'purple', label:'In Progress', icon:'🔄', bgVar:'var(--purple-light)',  textVar:'var(--purple)' },
  RESOLVED:    { color:'green',  label:'Resolved',    icon:'✅', bgVar:'var(--accent-light)',  textVar:'var(--accent)' },
}

// Secretary uses /complaints/hostel (own hostel enforced by backend)
// Admin uses /complaints/hostel/:id
const getComplaintsForHostel = (hostelId, params) =>
  hostelId ? client.get(`/complaints/hostel/${hostelId}`, { params }) : client.get('/complaints/hostel', { params })

const getStatsForHostel = (hostelId) =>
  client.get(hostelId ? `/complaints/stats/${hostelId}` : '/complaints/hostel')

export default function ComplaintsManagerPage() {
  const toast      = useToast()
  const { user }   = useAuthStore()
  const isAdmin    = user?.role === 'ADMIN'

  const [hostels,    setHostels]    = useState([])
  const [selH,       setSelH]       = useState('')
  const [complaints, setComplaints] = useState([])
  const [stats,      setStats]      = useState(null)
  const [loading,    setLoading]    = useState(true)
  const [filter,     setFilter]     = useState('ALL')
  const [modal,      setModal]      = useState(null)
  const [note,       setNote]       = useState('')
  const [newStatus,  setNewStatus]  = useState('')
  const [saving,     setSaving]     = useState(false)

  // Admin: load hostel list first; Secretary: go straight to their data
  useEffect(() => {
    if (isAdmin) {
      getAllHostels()
        .then(r => {
          const list = r.data.hostels || []
          setHostels(list)
          if (list[0]) setSelH(String(list[0].id))
          // Don't load complaints yet — wait for selH effect below
        })
        .catch(() => setLoading(false))
    } else {
      // Secretary: load immediately, backend enforces own hostel
      loadComplaints(null)
    }
  }, [])

  // Admin: reload when hostel or filter changes
  useEffect(() => {
    if (isAdmin && selH) loadComplaints(selH)
  }, [selH, filter])

  // Secretary: reload when filter changes
  useEffect(() => {
    if (!isAdmin) loadComplaints(null)
  }, [filter])

  const loadComplaints = async (hostelId) => {
    setLoading(true)
    try {
      const params = filter !== 'ALL' ? { status: filter } : {}
      const res = await getComplaintsForHostel(hostelId, params)
      const list = res.data.complaints || []
      setComplaints(list)

      // Compute stats from returned list
      setStats({
        total:      list.length,
        pending:    list.filter(c => c.status === 'PENDING').length,
        inProgress: list.filter(c => c.status === 'IN_PROGRESS').length,
        resolved:   list.filter(c => c.status === 'RESOLVED').length,
      })
    } catch (e) {
      console.error('Load complaints error:', e)
    }
    setLoading(false)
  }

  const openManage = (c) => { setModal(c); setNote(c.admin_note || ''); setNewStatus(c.status) }

  const handleUpdate = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      await updateComplaintStatus(modal.id, { status: newStatus, admin_note: note })
      toast.show('Status updated!', 'success')
      setModal(null)
      // Update local state
      setComplaints(prev => prev.map(c => c.id === modal.id ? { ...c, status: newStatus, admin_note: note } : c))
    } catch (err) {
      toast.show(err.response?.data?.message || 'Error updating', 'error')
    }
    setSaving(false)
  }

  // All counts always from full unfiltered list — recomputed on complaints change
  const allCounts = {
    total:      complaints.length + (filter !== 'ALL' ? 0 : 0),  // stats are pre-filtered, use stats state
    pending:    stats?.pending    || 0,
    inProgress: stats?.inProgress || 0,
    resolved:   stats?.resolved   || 0,
  }

  return (
    <Layout
      title="Complaints Manager"
      subtitle={isAdmin ? 'Review and resolve student complaints across hostels' : 'Manage complaints for your hostel'}
    >
      {/* ✅ Admin ONLY: hostel picker. Secretary never sees this. */}
      {isAdmin && (
        <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:12, padding:'14px 18px', marginBottom:18 }}>
          <div style={{ fontSize:11, fontWeight:700, color:'var(--ink3)', textTransform:'uppercase', letterSpacing:'.8px', marginBottom:10 }}>
            Select Hostel
          </div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {hostels.map(h => (
              <button key={h.id} onClick={() => setSelH(String(h.id))} style={{
                padding:'7px 14px', borderRadius:20, fontSize:13, fontWeight:600,
                border:'1.5px solid '+(selH===String(h.id)?'var(--accent)':'var(--border)'),
                background:selH===String(h.id)?'var(--accent)':'#fff',
                color:selH===String(h.id)?'#fff':'var(--ink2)', cursor:'pointer',
              }}>{h.name}</button>
            ))}
          </div>
        </div>
      )}

      {/* Stats cards — clickable to filter */}
      {stats && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:18 }}>
          {[
            { label:'Total',       val:stats.pending + stats.inProgress + stats.resolved, color:'var(--ink2)',    f:'ALL' },
            { label:'Pending',     val:stats.pending,    color:'var(--accent2)', f:'PENDING' },
            { label:'In Progress', val:stats.inProgress, color:'var(--purple)',  f:'IN_PROGRESS' },
            { label:'Resolved',    val:stats.resolved,   color:'var(--accent)',  f:'RESOLVED' },
          ].map(k => (
            <div key={k.label} onClick={() => setFilter(k.f)}
              style={{
                background: filter===k.f ? k.color : '#fff',
                border:'1.5px solid '+(filter===k.f ? k.color : 'var(--border)'),
                borderRadius:10, padding:'12px 14px', textAlign:'center', cursor:'pointer', transition:'all .15s',
              }}>
              <div style={{ fontFamily:'var(--font-serif)', fontSize:24, fontWeight:700, color:filter===k.f?'#fff':k.color }}>{k.val}</div>
              <div style={{ fontSize:11, color:filter===k.f?'rgba(255,255,255,.8)':'var(--ink3)', marginTop:2 }}>{k.label}</div>
            </div>
          ))}
        </div>
      )}

      {loading ? <Spinner/> : complaints.length === 0 ? (
        <EmptyState icon="✅" title="No complaints"
          sub={filter === 'ALL' ? 'No complaints submitted yet.' : `No ${filter.toLowerCase().replace('_',' ')} complaints.`} />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {complaints.map(c => {
            const cm = CAT_META[c.category] || CAT_META.OTHER
            const sm = STATUS_META[c.status] || STATUS_META.PENDING
            return (
              <div key={c.id} style={{
                background:'#fff', borderRadius:12, overflow:'hidden',
                border:'1px solid var(--border)',
                borderLeft:`4px solid ${sm.textVar}`,
              }}>
                <div style={{ padding:'14px 18px', display:'flex', alignItems:'flex-start', gap:12 }}>
                  <span style={{ fontSize:22, marginTop:2, flexShrink:0 }}>{cm.icon}</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:5 }}>
                      <span style={{ fontSize:14, fontWeight:700 }}>{c.title}</span>
                      <Badge color={cm.color}>{cm.label}</Badge>
                      <span style={{ background:sm.bgVar, color:sm.textVar, fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20 }}>
                        {sm.icon} {sm.label}
                      </span>
                    </div>
                    <div style={{ fontSize:13, color:'var(--ink2)', lineHeight:1.6, marginBottom:6 }}>{c.description}</div>
                    <div style={{ fontSize:11, color:'var(--ink3)', display:'flex', gap:14, flexWrap:'wrap' }}>
                      <span>👤 <strong>{c.user?.name}</strong> ({c.user?.email})</span>
                      <span>📅 {new Date(c.created_at).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})}</span>
                      {c.resolved_at && <span>✅ Resolved {new Date(c.resolved_at).toLocaleDateString('en-IN', {day:'numeric',month:'short'})}</span>}
                    </div>
                  </div>
                  <Btn small onClick={() => openManage(c)} style={{ flexShrink:0 }}>Manage →</Btn>
                </div>
                {c.admin_note && (
                  <div style={{ padding:'10px 18px', background:'var(--accent-light)', borderTop:'1px solid var(--border)', fontSize:13 }}>
                    <strong style={{ color:'var(--accent)' }}>Response: </strong>
                    <span style={{ color:'var(--ink2)' }}>{c.admin_note}</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Manage modal */}
      {modal && (
        <Modal title={`Manage Complaint #${modal.id}`} onClose={() => setModal(null)}>
          <div style={{ background:'var(--bg)', borderRadius:10, padding:'12px 14px', marginBottom:18 }}>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:4 }}>{modal.title}</div>
            <div style={{ fontSize:13, color:'var(--ink2)', lineHeight:1.5 }}>{modal.description}</div>
            <div style={{ fontSize:11, color:'var(--ink3)', marginTop:6 }}>
              By {modal.user?.name} · {new Date(modal.created_at).toLocaleDateString('en-IN')}
            </div>
          </div>
          <form onSubmit={handleUpdate}>
            <Field label="Update Status">
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8 }}>
                {['PENDING','IN_PROGRESS','RESOLVED'].map(s => {
                  const sm = STATUS_META[s]
                  const active = newStatus === s
                  return (
                    <button type="button" key={s} onClick={() => setNewStatus(s)} style={{
                      padding:'12px 6px', borderRadius:10, cursor:'pointer', textAlign:'center',
                      border:'1.5px solid '+(active ? sm.textVar : 'var(--border)'),
                      background: active ? sm.bgVar : '#fff',
                      fontFamily:'var(--font-sans)', transition:'all .15s',
                    }}>
                      <div style={{ fontSize:20, marginBottom:3 }}>{sm.icon}</div>
                      <div style={{ fontSize:12, fontWeight:700, color:sm.textVar }}>{sm.label}</div>
                    </button>
                  )
                })}
              </div>
            </Field>
            <Field label="Response to student (they will see this)" hint="Explain what's being done about this complaint">
              <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
                placeholder="e.g. Acknowledged. Warden has been informed. Will be resolved by Thursday."
                style={{ ...inputStyle, resize:'vertical' }}/>
            </Field>
            <div style={{ display:'flex', gap:10 }}>
              <Btn type="button" variant="outline" onClick={() => setModal(null)} full>Cancel</Btn>
              <Btn type="submit" disabled={saving} full>{saving ? 'Updating...' : 'Update Status'}</Btn>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}
