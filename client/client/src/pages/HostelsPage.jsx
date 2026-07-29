import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, Spinner, EmptyState, Btn, Badge, Modal, Field, inputStyle } from '../components/ui'
import { getAllHostels, createHostel, updateHostel, deleteHostel, assignSecretary, getActiveSecretary } from '../api/api'
import { useToast } from '../components/ui'

const BLANK_FORM = { name: '', capacity: '' }
const BLANK_SEC  = { user_id: '', hostel_id: '' }

export default function HostelsPage() {
  const toast = useToast()

  const [hostels,     setHostels]     = useState([])
  const [secretaries, setSecretaries] = useState({})
  const [loading,     setLoading]     = useState(true)
  const [apiError,    setApiError]    = useState('')
  const [modal,       setModal]       = useState(null)   // 'hostel' | 'secretary' | null
  const [edit,        setEdit]        = useState(null)
  const [form,        setForm]        = useState(BLANK_FORM)
  const [secForm,     setSecForm]     = useState(BLANK_SEC)
  const [saving,      setSaving]      = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    setApiError('')
    try {
      const res  = await getAllHostels()
      const list = Array.isArray(res.data?.hostels) ? res.data.hostels : []
      setHostels(list)

      // Fetch each hostel's active secretary — failures are silent (404 = no secretary)
      const secMap = {}
      await Promise.allSettled(
        list.map(h =>
          getActiveSecretary(h.id)
            .then(r  => { secMap[h.id] = r.data?.secretary ?? null })
            .catch(() => { secMap[h.id] = null })
        )
      )
      setSecretaries(secMap)
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to load hostels'
      setApiError(msg)
      console.error('HostelsPage load error:', err)
    } finally {
      setLoading(false)
    }
  }

  /* ── Modals ───────────────────────────────────────────── */
  const openAdd  = () => { setForm(BLANK_FORM);                               setEdit(null);  setModal('hostel') }
  const openEdit = (h) => { setForm({ name: h.name, capacity: String(h.capacity) }); setEdit(h); setModal('hostel') }
  const openSec  = (h) => { setSecForm({ user_id: '', hostel_id: h.id });             setModal('secretary') }
  const closeModal = () => { setModal(null); setEdit(null) }

  /* ── CRUD ─────────────────────────────────────────────── */
  const handleSaveHostel = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.capacity) return
    setSaving(true)
    try {
      const payload = { name: form.name.trim(), capacity: parseInt(form.capacity, 10) }
      if (edit) {
        await updateHostel(edit.id, payload)
        toast.show('Hostel updated!', 'success')
      } else {
        await createHostel(payload)
        toast.show('Hostel created!', 'success')
      }
      closeModal()
      load()
    } catch (err) {
      toast.show(err.response?.data?.message || 'Error saving hostel', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this hostel? All associated menus and data will be removed.')) return
    try {
      await deleteHostel(id)
      toast.show('Hostel deleted.', 'success')
      load()
    } catch (err) {
      toast.show(err.response?.data?.message || 'Error deleting hostel', 'error')
    }
  }

  const handleAssignSecretary = async (e) => {
    e.preventDefault()
    const uid = parseInt(secForm.user_id, 10)
    if (!uid || !secForm.hostel_id) return
    setSaving(true)
    try {
      await assignSecretary({ user_id: uid, hostel_id: secForm.hostel_id })
      toast.show('Secretary assigned successfully!', 'success')
      closeModal()
      load()
    } catch (err) {
      toast.show(err.response?.data?.message || 'Error assigning secretary', 'error')
    } finally {
      setSaving(false)
    }
  }

  /* ── Render ───────────────────────────────────────────── */
  if (loading) {
    return (
      <Layout title="Hostel Management" subtitle="Manage hostels and assign secretaries">
        <Spinner size={32} />
      </Layout>
    )
  }

  return (
    <Layout
      title="Hostel Management"
      subtitle={`${hostels.length} hostel${hostels.length !== 1 ? 's' : ''} registered`}
      actions={<Btn onClick={openAdd}>+ New Hostel</Btn>}
    >
      {/* API error banner */}
      {apiError && (
        <div style={{ background: 'var(--red-light)', border: '1px solid var(--red)', borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: 'var(--red)', display: 'flex', gap: 10, alignItems: 'center' }}>
          <span>⚠️</span>
          <div style={{ flex: 1 }}>{apiError}</div>
          <Btn small variant="outline" onClick={load}>Retry</Btn>
        </div>
      )}

      {/* Hostel cards */}
      {hostels.length === 0 && !apiError ? (
        <EmptyState icon="🏢" title="No hostels yet" sub="Create your first hostel to get started." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
          {hostels.map(h => {
            const sec = secretaries[h.id]
            return (
              <Card key={h.id}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <div style={{ width: 42, height: 42, background: 'var(--accent-light)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🏢</div>
                  <Badge color="green">ID #{h.id}</Badge>
                </div>

                {/* Hostel info */}
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 19, fontWeight: 600, marginBottom: 4 }}>{h.name}</div>
                <div style={{ fontSize: 13, color: 'var(--ink3)', marginBottom: 16 }}>
                  Capacity: <strong style={{ color: 'var(--ink2)' }}>{h.capacity}</strong> students
                </div>

                {/* Secretary box */}
                <div style={{ background: 'var(--bg)', borderRadius: 9, padding: '12px 14px', marginBottom: 16 }}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: 8 }}>Active Secretary</div>
                  {sec ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--accent2-light)', color: 'var(--accent2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600 }}>
                        {(sec.user?.name || 'S').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{sec.user?.name ?? 'Assigned'}</div>
                        <div style={{ fontSize: 11, color: 'var(--ink3)' }}>{sec.user?.email ?? `User #${sec.user_id}`}</div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: 13, color: 'var(--ink3)', fontStyle: 'italic' }}>No secretary assigned</div>
                  )}
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Btn small onClick={() => openSec(h)}>👤 Assign Secretary</Btn>
                  <Btn small variant="outline" onClick={() => openEdit(h)}>✏️ Edit</Btn>
                  <Btn small variant="danger" onClick={() => handleDelete(h.id)}>🗑️</Btn>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* ── Create / Edit Hostel Modal ── */}
      {modal === 'hostel' && (
        <Modal title={edit ? `Edit: ${edit.name}` : 'New Hostel'} onClose={closeModal}>
          <form onSubmit={handleSaveHostel}>
            <Field label="Hostel Name">
              <input
                type="text"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Block A — North Hostel"
                style={inputStyle}
                required
                autoFocus
              />
            </Field>
            <Field label="Capacity (number of students)">
              <input
                type="number"
                value={form.capacity}
                onChange={e => setForm(p => ({ ...p, capacity: e.target.value }))}
                placeholder="e.g. 450"
                min={1}
                style={inputStyle}
                required
              />
            </Field>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <Btn type="button" variant="outline" onClick={closeModal}>Cancel</Btn>
              <Btn type="submit" disabled={saving || !form.name.trim() || !form.capacity}>
                {saving ? 'Saving...' : edit ? 'Update Hostel' : 'Create Hostel'}
              </Btn>
            </div>
          </form>
        </Modal>
      )}

      {/* ── Assign Secretary Modal ── */}
      {modal === 'secretary' && (
        <Modal title="Assign Secretary" onClose={closeModal}>
          <div style={{ background: 'var(--accent-light)', borderRadius: 9, padding: '12px 14px', marginBottom: 20, fontSize: 13, color: 'var(--ink2)', lineHeight: 1.6 }}>
            <strong>How to assign:</strong> Enter the <em>User ID</em> of the person you want as secretary.
            You can find a user's ID by checking your database or having them share it.
            The user will automatically get the <strong>SECRETARY</strong> role and their hostel will be set to this one.
          </div>
          <form onSubmit={handleAssignSecretary}>
            <Field label={`User ID (for Hostel #${secForm.hostel_id})`}>
              <input
                type="number"
                value={secForm.user_id}
                onChange={e => setSecForm(p => ({ ...p, user_id: e.target.value }))}
                placeholder="e.g. 5"
                min={1}
                style={inputStyle}
                required
                autoFocus
              />
            </Field>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <Btn type="button" variant="outline" onClick={closeModal}>Cancel</Btn>
              <Btn type="submit" disabled={saving || !secForm.user_id}>
                {saving ? 'Assigning...' : 'Assign as Secretary'}
              </Btn>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}
