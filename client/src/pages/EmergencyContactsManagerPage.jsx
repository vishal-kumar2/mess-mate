import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Spinner, EmptyState, Btn, Badge, Modal, Field, inputStyle } from '../components/ui'
import { getAllHostels, getHostelEmergencyContacts, createEmergencyContact, updateEmergencyContact, deleteEmergencyContact } from '../api/api'
import { useToast } from '../components/ui'

const ROLES = ['Warden', 'Security', 'Medical', 'Principal', 'Maintenance', 'Other']
const ROLE_COLORS = { Warden:'green', Security:'purple', Medical:'red', Principal:'orange', Maintenance:'grey', Other:'grey' }

export default function EmergencyContactsManagerPage() {
  const toast = useToast()
  const [hostels,   setHostels]  = useState([])
  const [selHostel, setSelH]     = useState('')
  const [contacts,  setContacts] = useState([])
  const [loading,   setLoading]  = useState(false)
  const [modal,     setModal]    = useState(false)
  const [edit,      setEdit]     = useState(null)
  const [form,      setForm]     = useState({ hostel_id:'', name:'', phone:'', role:'Warden' })
  const [saving,    setSaving]   = useState(false)

  useEffect(() => {
    getAllHostels().then(r => setHostels(r.data.hostels||[])).catch(()=>{})
  }, [])

  useEffect(() => {
    if (!selHostel) return
    setLoading(true)
    getHostelEmergencyContacts(selHostel)
      .then(r => setContacts(r.data.contacts||[]))
      .catch(()=>setContacts([]))
      .finally(()=>setLoading(false))
  }, [selHostel])

  const openAdd  = () => { setForm({ hostel_id:selHostel, name:'', phone:'', role:'Warden' }); setEdit(null); setModal(true) }
  const openEdit = (c) => { setForm({ hostel_id:c.hostel_id, name:c.name, phone:c.phone, role:c.role }); setEdit(c); setModal(true) }

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      edit ? await updateEmergencyContact(edit.id, { name:form.name, phone:form.phone, role:form.role })
           : await createEmergencyContact({ hostel_id:Number(form.hostel_id), name:form.name, phone:form.phone, role:form.role })
      toast.show(edit?'Updated!':'Contact added!','success')
      setModal(false)
      getHostelEmergencyContacts(selHostel).then(r=>setContacts(r.data.contacts||[]))
    } catch(err) { toast.show(err.response?.data?.message||'Error','error') }
    setSaving(false)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this contact?')) return
    try {
      await deleteEmergencyContact(id)
      toast.show('Deleted.','success')
      setContacts(p=>p.filter(c=>c.id!==id))
    } catch { toast.show('Error','error') }
  }

  return (
    <Layout title="Emergency Contacts Manager" subtitle="Manage hostel emergency contacts visible to students"
      actions={selHostel && <Btn onClick={openAdd}>+ Add Contact</Btn>}>

      {/* Hostel selector */}
      <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:12, padding:'16px 20px', marginBottom:20 }}>
        <div style={{ fontSize:13, fontWeight:600, color:'var(--ink2)', marginBottom:10 }}>Select Hostel</div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          {hostels.map(h => (
            <button key={h.id} onClick={()=>setSelH(String(h.id))} style={{
              padding:'8px 16px', borderRadius:20, fontSize:13, fontWeight:600,
              border:'1.5px solid '+(selHostel===String(h.id)?'var(--accent)':'var(--border)'),
              background:selHostel===String(h.id)?'var(--accent)':'#fff',
              color:selHostel===String(h.id)?'#fff':'var(--ink2)', cursor:'pointer',
            }}>{h.name}</button>
          ))}
        </div>
      </div>

      {!selHostel ? (
        <EmptyState icon="🏢" title="Select a hostel above" sub="Then you can manage its emergency contacts." />
      ) : loading ? <Spinner/> : contacts.length===0 ? (
        <EmptyState icon="📞" title="No contacts yet" sub="Add emergency contacts for this hostel." />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {contacts.map(c => (
            <div key={c.id} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:12, padding:'14px 18px', display:'flex', alignItems:'center', gap:14 }}>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
                  <span style={{ fontSize:15, fontWeight:700 }}>{c.name}</span>
                  <Badge color={ROLE_COLORS[c.role]||'grey'}>{c.role}</Badge>
                </div>
                <div style={{ fontSize:14, color:'var(--accent)', fontWeight:600 }}>📞 {c.phone}</div>
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <Btn small variant="outline" onClick={()=>openEdit(c)}>✏️</Btn>
                <Btn small variant="danger" onClick={()=>handleDelete(c.id)}>🗑️</Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={edit?'Edit Contact':'Add Emergency Contact'} onClose={()=>setModal(false)}>
          <form onSubmit={handleSave}>
            <Field label="Contact Name">
              <input type="text" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))}
                placeholder="e.g. Dr. Ramesh Kumar" style={inputStyle} required autoFocus/>
            </Field>
            <Field label="Phone Number">
              <input type="tel" value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))}
                placeholder="e.g. +91 98765 43210" style={inputStyle} required/>
            </Field>
            <Field label="Role">
              <select value={form.role} onChange={e=>setForm(p=>({...p,role:e.target.value}))} style={inputStyle}>
                {ROLES.map(r=><option key={r} value={r}>{r}</option>)}
              </select>
            </Field>
            <div style={{ display:'flex', gap:10 }}>
              <Btn type="button" variant="outline" onClick={()=>setModal(false)} full>Cancel</Btn>
              <Btn type="submit" disabled={saving||!form.name||!form.phone} full>{saving?'Saving...':edit?'Update':'Add'}</Btn>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}
