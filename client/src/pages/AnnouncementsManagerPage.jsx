import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, Spinner, EmptyState, Btn, Modal, Field, inputStyle } from '../components/ui'
import { getAllAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '../api/api'
import { useToast } from '../components/ui'

export default function AnnouncementsManagerPage() {
  const toast = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [edit, setEdit] = useState(null)
  const [form, setForm] = useState({ title: '', description: '' })
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    getAllAnnouncements()
      .then(r => setItems(r.data.announcements || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openAdd = () => { setForm({ title: '', description: '' }); setEdit(null); setModal(true) }
  const openEdit = (item) => { setForm({ title: item.title, description: item.description }); setEdit(item); setModal(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      edit ? await updateAnnouncement(edit.id, form) : await createAnnouncement(form)
      toast.show(edit ? 'Announcement updated!' : 'Announcement posted!', 'success')
      setModal(false); load()
    } catch (err) {
      toast.show(err.response?.data?.message || 'Error', 'error')
    }
    setSaving(false)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return
    try {
      await deleteAnnouncement(id)
      toast.show('Deleted.', 'success')
      setItems(p => p.filter(a => a.id !== id))
    } catch { toast.show('Error', 'error') }
  }

  return (
    <Layout title="Announcements" subtitle="Post updates and notices to students" actions={<Btn onClick={openAdd}>+ New Announcement</Btn>}>
      {loading ? <Spinner size={32} /> : items.length === 0 ? (
        <EmptyState icon="📢" title="No announcements" sub="Post your first announcement." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {items.map(a => (
            <Card key={a.id}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 600, fontFamily: 'var(--font-serif)', marginBottom: 8 }}>{a.title}</div>
                  <div style={{ fontSize: 14, color: 'var(--ink2)', lineHeight: 1.7 }}>{a.description}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink3)', marginTop: 10 }}>📅 {new Date(a.created_at).toLocaleString('en-IN')}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <Btn small variant="outline" onClick={() => openEdit(a)}>✏️ Edit</Btn>
                  <Btn small variant="danger" onClick={() => handleDelete(a.id)}>🗑️</Btn>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={edit ? 'Edit Announcement' : 'New Announcement'} onClose={() => setModal(false)}>
          <form onSubmit={handleSave}>
            <Field label="Title">
              <input type="text" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Menu change for Friday" style={inputStyle} required />
            </Field>
            <Field label="Description">
              <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                rows={5} placeholder="Write your announcement here..." style={{ ...inputStyle, resize: 'vertical' }} required />
            </Field>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <Btn type="button" variant="outline" onClick={() => setModal(false)}>Cancel</Btn>
              <Btn type="submit" disabled={saving}>{saving ? 'Posting...' : edit ? 'Update' : 'Post'}</Btn>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}
