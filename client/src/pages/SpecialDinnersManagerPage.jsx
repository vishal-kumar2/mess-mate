import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, Spinner, EmptyState, Btn, Badge, Modal, Field, inputStyle } from '../components/ui'
import { getAllSpecialDinners, createSpecialDinner, updateSpecialDinner, deleteSpecialDinner } from '../api/api'
import { useToast } from '../components/ui'

export default function SpecialDinnersManagerPage() {
  const toast = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [edit, setEdit] = useState(null)
  const [form, setForm] = useState({ title: '', description: '', event_date: '', menu_items: '' })
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    getAllSpecialDinners()
      .then(r => setItems(r.data.specialDinners || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openAdd = () => {
    setForm({ title: '', description: '', event_date: '', menu_items: '' })
    setEdit(null); setModal(true)
  }
  const openEdit = (item) => {
    const d = new Date(item.event_date)
    const dateStr = d.toISOString().split('T')[0]
    setForm({ title: item.title, description: item.description || '', event_date: dateStr, menu_items: item.menu_items })
    setEdit(item); setModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, event_date: new Date(form.event_date).toISOString() }
      edit ? await updateSpecialDinner(edit.id, payload) : await createSpecialDinner(payload)
      toast.show(edit ? 'Updated!' : 'Special dinner created!', 'success')
      setModal(false); load()
    } catch (err) {
      toast.show(err.response?.data?.message || 'Error', 'error')
    }
    setSaving(false)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this special dinner?')) return
    try { await deleteSpecialDinner(id); toast.show('Deleted.', 'success'); setItems(p => p.filter(i => i.id !== id)) }
    catch { toast.show('Error', 'error') }
  }

  const now = new Date()

  return (
    <Layout title="Special Dinners" subtitle="Plan and manage special dining events" actions={<Btn onClick={openAdd}>+ New Special Dinner</Btn>}>
      {loading ? <Spinner size={32} /> : items.length === 0 ? (
        <EmptyState icon="🎉" title="No special dinners yet" sub="Plan your first special dining event." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {items.map(d => {
            const isPast = new Date(d.event_date) < now
            const menuItems = d.menu_items?.split(',').map(s => s.trim()).filter(Boolean) || []
            return (
              <Card key={d.id}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 28 }}>🎉</span>
                  <Badge color={isPast ? 'grey' : 'green'}>{isPast ? 'Past' : 'Upcoming'}</Badge>
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 600, marginBottom: 6 }}>{d.title}</div>
                <div style={{ fontSize: 13, color: 'var(--ink3)', marginBottom: 10 }}>
                  📅 {new Date(d.event_date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
                {d.description && <div style={{ fontSize: 13, color: 'var(--ink2)', marginBottom: 12 }}>{d.description}</div>}
                {menuItems.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                    {menuItems.map((item, i) => (
                      <span key={i} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 20, padding: '3px 10px', fontSize: 12 }}>{item}</span>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8 }}>
                  <Btn small variant="outline" onClick={() => openEdit(d)}>✏️ Edit</Btn>
                  <Btn small variant="danger" onClick={() => handleDelete(d.id)}>🗑️</Btn>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {modal && (
        <Modal title={edit ? 'Edit Special Dinner' : 'New Special Dinner'} onClose={() => setModal(false)}>
          <form onSubmit={handleSave}>
            <Field label="Event Title">
              <input type="text" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Saturday Special Biryani Night" style={inputStyle} required />
            </Field>
            <Field label="Date">
              <input type="date" value={form.event_date} onChange={e => setForm(p => ({ ...p, event_date: e.target.value }))} style={inputStyle} required />
            </Field>
            <Field label="Description (optional)">
              <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                rows={3} placeholder="What's special about this dinner?" style={{ ...inputStyle, resize: 'vertical' }} />
            </Field>
            <Field label="Menu Items (comma-separated)">
              <input type="text" value={form.menu_items} onChange={e => setForm(p => ({ ...p, menu_items: e.target.value }))}
                placeholder="Biryani, Raita, Kebab, Gulab Jamun" style={inputStyle} required />
            </Field>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <Btn type="button" variant="outline" onClick={() => setModal(false)}>Cancel</Btn>
              <Btn type="submit" disabled={saving}>{saving ? 'Saving...' : edit ? 'Update' : 'Create'}</Btn>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}
