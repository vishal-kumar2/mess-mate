import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Spinner, EmptyState, Btn, Badge, Modal, Field, inputStyle } from '../components/ui'
import { createComplaint, getMyComplaints } from '../api/api'
import { useToast } from '../components/ui'

const CATEGORIES = ['FOOD','HYGIENE','MAINTENANCE','STAFF','OTHER']
const CAT_META = {
  FOOD:        { icon:'🍽️', color:'orange', label:'Food Quality' },
  HYGIENE:     { icon:'🧹', color:'red',    label:'Hygiene' },
  MAINTENANCE: { icon:'🔧', color:'purple', label:'Maintenance' },
  STAFF:       { icon:'👤', color:'grey',   label:'Staff' },
  OTHER:       { icon:'📝', color:'grey',   label:'Other' },
}
const STATUS_META = {
  PENDING:     { color:'orange', label:'Pending',     icon:'⏳' },
  IN_PROGRESS: { color:'purple', label:'In Progress', icon:'🔄' },
  RESOLVED:    { color:'green',  label:'Resolved',    icon:'✅' },
}

export default function ComplaintsPage() {
  const toast = useToast()
  const [complaints, setComplaints] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [modal,      setModal]      = useState(false)
  const [form,       setForm]       = useState({ title:'', description:'', category:'FOOD' })
  const [saving,     setSaving]     = useState(false)
  const [filter,     setFilter]     = useState('ALL')

  const load = () => {
    setLoading(true)
    getMyComplaints().then(r=>setComplaints(r.data.complaints||[])).catch(()=>{}).finally(()=>setLoading(false))
  }
  useEffect(load, [])

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      await createComplaint(form)
      toast.show('Complaint submitted!','success')
      setModal(false)
      setForm({ title:'', description:'', category:'FOOD' })
      load()
    } catch(err) { toast.show(err.response?.data?.message||'Error submitting','error') }
    setSaving(false)
  }

  const filtered = filter==='ALL' ? complaints : complaints.filter(c=>c.status===filter)

  return (
    <Layout title="Complaints" subtitle="Submit and track your hostel complaints"
      actions={<Btn onClick={()=>setModal(true)}>+ New Complaint</Btn>}>

      {/* Stats row */}
      {complaints.length > 0 && (
        <div style={{ display:'flex', gap:8, overflowX:'auto', marginBottom:20 }}>
          {[['ALL','All',complaints.length,'var(--ink2)'],
            ['PENDING','Pending',complaints.filter(c=>c.status==='PENDING').length,'var(--accent2)'],
            ['IN_PROGRESS','In Progress',complaints.filter(c=>c.status==='IN_PROGRESS').length,'var(--purple)'],
            ['RESOLVED','Resolved',complaints.filter(c=>c.status==='RESOLVED').length,'var(--accent)'],
          ].map(([val,label,count,color]) => (
            <button key={val} onClick={()=>setFilter(val)} style={{
              flexShrink:0, padding:'8px 16px', borderRadius:20, fontSize:13, fontWeight:600,
              border:'1.5px solid '+(filter===val?color:'var(--border)'),
              background:filter===val?color:'#fff', color:filter===val?'#fff':color, cursor:'pointer',
            }}>
              {label} <span style={{ opacity:.8 }}>({count})</span>
            </button>
          ))}
        </div>
      )}

      {loading ? <Spinner/> : complaints.length===0 ? (
        <div style={{ textAlign:'center', padding:'48px 24px' }}>
          <div style={{ fontSize:40, marginBottom:12 }}>💬</div>
          <div style={{ fontSize:16, fontWeight:600, color:'var(--ink2)', marginBottom:8 }}>No complaints yet</div>
          <div style={{ fontSize:13, color:'var(--ink3)', marginBottom:20 }}>Have an issue? Submit a complaint and the admin will look into it.</div>
          <Btn onClick={()=>setModal(true)}>+ Submit Complaint</Btn>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon="🔍" title="No complaints in this category" />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {filtered.map(c => {
            const cm = CAT_META[c.category] || CAT_META.OTHER
            const sm = STATUS_META[c.status] || STATUS_META.PENDING
            return (
              <div key={c.id} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden' }}>
                <div style={{ padding:'14px 18px', display:'flex', alignItems:'flex-start', gap:12 }}>
                  <div style={{ width:42, height:42, borderRadius:10, background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>{cm.icon}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:4 }}>
                      <span style={{ fontSize:15, fontWeight:700 }}>{c.title}</span>
                      <Badge color={cm.color}>{cm.label}</Badge>
                      <Badge color={sm.color}>{sm.icon} {sm.label}</Badge>
                    </div>
                    <div style={{ fontSize:13, color:'var(--ink2)', lineHeight:1.6 }}>{c.description}</div>
                    <div style={{ fontSize:11, color:'var(--ink3)', marginTop:6 }}>
                      Submitted {new Date(c.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}
                      {c.resolved_at && ` · Resolved ${new Date(c.resolved_at).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}`}
                    </div>
                  </div>
                </div>
                {c.admin_note && (
                  <div style={{ padding:'10px 18px', background:'var(--accent-light)', borderTop:'1px solid var(--border)' }}>
                    <span style={{ fontSize:12, fontWeight:600, color:'var(--accent)' }}>Admin response: </span>
                    <span style={{ fontSize:13, color:'var(--ink2)' }}>{c.admin_note}</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {modal && (
        <Modal title="Submit a Complaint" onClose={()=>setModal(false)}>
          <form onSubmit={handleSubmit}>
            <Field label="Category">
              <select value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))} style={inputStyle}>
                {CATEGORIES.map(c=><option key={c} value={c}>{CAT_META[c].icon} {CAT_META[c].label}</option>)}
              </select>
            </Field>
            <Field label="Title" hint="Short description of the issue">
              <input type="text" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))}
                placeholder="e.g. Food quality issue on Monday lunch" style={inputStyle} required autoFocus/>
            </Field>
            <Field label="Description" hint="Provide as much detail as possible">
              <textarea value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))}
                rows={4} placeholder="Describe the issue in detail..." style={{ ...inputStyle, resize:'vertical' }} required/>
            </Field>
            <div style={{ fontSize:12, color:'var(--ink3)', marginBottom:14 }}>
              Your complaint will be reviewed by the hostel admin. You'll see status updates here.
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <Btn type="button" variant="outline" onClick={()=>setModal(false)} full>Cancel</Btn>
              <Btn type="submit" disabled={saving||!form.title||!form.description} full>{saving?'Submitting...':'Submit'}</Btn>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}
