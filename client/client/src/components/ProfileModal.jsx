import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal, Field, inputStyle, Btn } from './ui'
import { getAllHostels } from '../api/api'
import { updateProfile, updateHostel as updateHostelApi, getProfile, logoutUser } from '../api/auth'
import { useAuthStore } from '../store/useAuthStore'
import { useToast } from './ui'

export default function ProfileModal({ onClose }) {
  const { user, updateUser, clear } = useAuthStore()
  const navigate = useNavigate()
  const toast = useToast()

  const [hostels, setHostels]   = useState([])
  const [tab, setTab]           = useState('profile')
  const [name, setName]         = useState(user?.name || '')
  const [hostelId, setHostelId] = useState(user?.hostel_id || '')
  const [saving, setSaving]     = useState(false)

  useEffect(() => {
    getAllHostels().then(r => setHostels(r.data.hostels || [])).catch(() => {})
  }, [])

  const handleProfileSave = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    try {
      const res = await updateProfile({ name })
      const updated = res.data.user
      updateUser({ ...user, name: updated.name })
      toast.show('Profile updated!', 'success')
      onClose()
    } catch (err) {
      toast.show(err.response?.data?.message || 'Error updating profile', 'error')
    }
    setSaving(false)
  }

  const handleHostelSave = async (e) => {
    e.preventDefault()
    if (!hostelId) return
    setSaving(true)
    try {
      const res = await updateHostelApi(parseInt(hostelId))
      const updated = res.data.user
      updateUser({ ...user, hostel_id: updated.hostel_id, hostel: updated.hostel })
      toast.show('Hostel updated!', 'success')
      onClose()
    } catch (err) {
      toast.show(err.response?.data?.message || 'Error updating hostel', 'error')
    }
    setSaving(false)
  }

  const handleLogout = async () => {
    try {
      await logoutUser() // best-effort — backend logout is a no-op today
    } catch {
      // ignore — we clear local session regardless
    }
    clear()
    onClose()
    navigate('/login')
  }

  const ROLE_COLOR = { ADMIN: 'var(--purple)', SECRETARY: 'var(--accent2)', STUDENT: 'var(--accent)' }
  const ROLE_LABEL = { ADMIN: 'Administrator', SECRETARY: 'Mess Secretary', STUDENT: 'Student' }
  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U'
  const roleColor = ROLE_COLOR[user?.role] || 'var(--accent)'

  return (
    <Modal title="My Profile" onClose={onClose}>
      {/* Avatar section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 0 20px', borderBottom: '1px solid var(--border)', marginBottom: 20 }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: roleColor + '22', color: roleColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 600 }}>
          {initials}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 600 }}>{user?.name}</div>
          <div style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 2 }}>{user?.email}</div>
          <span style={{ display: 'inline-block', marginTop: 6, background: roleColor + '22', color: roleColor, fontSize: 11, fontWeight: 500, padding: '2px 10px', borderRadius: 10 }}>
            {ROLE_LABEL[user?.role]}
          </span>
        </div>
        <Btn variant="outline" small onClick={handleLogout} style={{ flexShrink: 0 }}>⏻ Logout</Btn>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', background: 'var(--bg)', borderRadius: 9, padding: 3, marginBottom: 20 }}>
        {[['profile', '👤 Edit Name'], ['hostel', '🏢 Change Hostel']].map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: '8px', border: 'none', borderRadius: 7, fontFamily: 'var(--font-sans)',
            fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all .15s',
            background: tab === t ? '#fff' : 'transparent',
            color: tab === t ? 'var(--ink)' : 'var(--ink3)',
            boxShadow: tab === t ? '0 1px 4px rgba(0,0,0,.08)' : 'none',
          }}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'profile' ? (
        <form onSubmit={handleProfileSave}>
          <Field label="Full Name">
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="Your full name" style={inputStyle} required />
          </Field>
          <Field label="Email">
            <input type="email" value={user?.email || ''} disabled
              style={{ ...inputStyle, background: 'var(--bg)', color: 'var(--ink3)', cursor: 'not-allowed' }} />
          </Field>
          <p style={{ fontSize: 12, color: 'var(--ink3)', marginBottom: 16 }}>Email cannot be changed.</p>
          <div style={{ display: 'flex', gap: 10 }}>
            <Btn type="button" variant="outline" onClick={onClose}>Cancel</Btn>
            <Btn type="submit" disabled={saving || !name.trim() || name === user?.name}>
              {saving ? 'Saving...' : 'Update Name'}
            </Btn>
          </div>
        </form>
      ) : (
        <form onSubmit={handleHostelSave}>
          <div style={{ background: 'var(--accent-light)', borderRadius: 9, padding: '12px 14px', marginBottom: 16, fontSize: 13, color: 'var(--ink2)' }}>
            <strong>Current hostel:</strong> {user?.hostel?.name || (user?.hostel_id ? `Hostel #${user.hostel_id}` : 'None assigned')}
          </div>
          <Field label="Select New Hostel">
            <select value={hostelId} onChange={e => setHostelId(e.target.value)} style={inputStyle} required>
              <option value="">— Select a hostel —</option>
              {hostels.map(h => (
                <option key={h.id} value={h.id}>{h.name} (capacity: {h.capacity})</option>
              ))}
            </select>
          </Field>
          <p style={{ fontSize: 12, color: 'var(--ink3)', marginBottom: 16 }}>
            You can change your hostel each semester. This affects which mess menu you see.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <Btn type="button" variant="outline" onClick={onClose}>Cancel</Btn>
            <Btn type="submit" disabled={saving || !hostelId || parseInt(hostelId) === user?.hostel_id}>
              {saving ? 'Saving...' : 'Update Hostel'}
            </Btn>
          </div>
        </form>
      )}
    </Modal>
  )
}
