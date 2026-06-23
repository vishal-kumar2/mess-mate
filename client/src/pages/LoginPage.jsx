import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { login as apiLogin, register as apiRegister, updateHostel } from '../api/auth'
import { getAllHostels } from '../api/api'
import { useAuthStore } from '../store/useAuthStore'

export default function LoginPage() {
  const [tab,      setTab]      = useState('login')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [strength, setStrength] = useState(0)
  const [hostels,  setHostels]  = useState([])
  const [hostelId, setHostelId] = useState('')
  const navigate = useNavigate()
  const { setAuth, isLoggedIn, user } = useAuthStore()

  // Redirect if already logged in
  useEffect(() => {
    if (isLoggedIn && user) {
      navigate(roleHome(user.role), { replace: true })
    }
  }, [])

  // Load hostels when sign-up tab is opened (GET /hostels is now public)
  useEffect(() => {
    if (tab === 'register' && hostels.length === 0) {
      getAllHostels()
        .then(r => setHostels(r.data.hostels || []))
        .catch(() => setHostels([]))
    }
  }, [tab])

  const roleHome = (role) =>
    role === 'ADMIN' ? '/admin' : role === 'SECRETARY' ? '/secretary' : '/dashboard'

  const handleLogin = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const fd  = new FormData(e.target)
      const res = await apiLogin({ email: fd.get('email'), password: fd.get('password') })
      const { token, user } = res.data
      setAuth({ user, token })
      navigate(roleHome(user.role), { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.')
    }
    setLoading(false)
  }

  const handleRegister = async (e) => {
  e.preventDefault();
  setError('');
  setLoading(true);

  try {
    const fd = new FormData(e.target);

    const name = fd.get('name');
    const email = fd.get('email');
    const password = fd.get('password');

    if (!hostelId) {
      setError("Please select a hostel");
      setLoading(false);
      return;
    }

    await apiRegister({
      name,
      email,
      password,
      hostel_id: Number(hostelId),
    });

    const res = await apiLogin({ email, password });

    const { token, user } = res.data;

    setAuth({ user, token });

    navigate('/dashboard', { replace: true });

  } catch (err) {
    setError(
      err.response?.data?.message ||
      'Registration failed. Please try again.'
    );
  }

  setLoading(false);
};

  const calcStrength = v => {
    const l = v.length
    setStrength(l === 0 ? 0 : l < 5 ? 25 : l < 8 ? 55 : l < 12 ? 80 : 100)
  }
  const sc = strength < 40 ? 'var(--red)' : strength < 70 ? 'var(--accent2)' : 'var(--accent)'
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][Math.ceil(strength / 25)] || ''

  return (
    <div style={s.root}>

      {/* ── LEFT panel (desktop only) ── */}
      <div style={s.left} data-left-panel="true">
        <div style={s.logo}>
          <div style={s.logoIcon}>🍽️</div>
          <span style={s.logoText}>MessMate</span>
        </div>
        <div>
          <span style={s.tag}>College Dining Platform</span>
          <h1 style={s.title}>
            Eat better,<br />
            <em style={{ color: '#B7E4C7', fontStyle: 'italic' }}>waste less.</em>
          </h1>
          <p style={s.subtitle}>
            Rate meals, track attendance, and help your college serve food you actually love.
          </p>
        </div>
        <div style={s.features}>
          {[['🍽️', 'Mess Management'], ['⭐', 'Ratings & Feedback'], ['📢', 'Announcements']].map(([icon, label]) => (
            <div key={label} style={s.feature}>
              <div style={{ fontSize: 22, marginBottom: 6 }}>{icon}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,.65)', lineHeight: 1.4 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT panel ── */}
      <div style={s.right}>
        <div style={s.formWrap}>

          {/* Mobile-only logo */}
          <div style={s.mobileLogo} data-mobile-logo="true">
            <div style={{ ...s.logoIcon, background: 'var(--accent)' }}>🍽️</div>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, color: 'var(--ink)' }}>MessMate</span>
          </div>

          {/* Tabs */}
          <div style={s.tabs}>
            {[['login', 'Sign in'], ['register', 'Sign up']].map(([t, label]) => (
              <button key={t} onClick={() => { setTab(t); setError('') }}
                style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }}>
                {label}
              </button>
            ))}
          </div>

          {error && <div style={s.errBox}>⚠️ {error}</div>}

          {/* ── LOGIN ── */}
          {tab === 'login' && (
            <form onSubmit={handleLogin}>
              <h2 style={s.formTitle}>Welcome back 👋</h2>
              <p style={s.formSub}>Sign in to your mess account</p>

              <FField label="Email">
                <input name="email" type="email" placeholder="you@college.edu"
                  style={s.inp} required autoComplete="email" />
              </FField>
              <FField label="Password">
                <input name="password" type="password" placeholder="••••••••"
                  style={s.inp} required autoComplete="current-password" />
              </FField>

              <SubmitBtn loading={loading}>Sign in →</SubmitBtn>
              <p style={s.switchTxt}>
                New here?{' '}
                <a style={s.link} href="#" onClick={e => { e.preventDefault(); setTab('register') }}>
                  Create account
                </a>
              </p>
            </form>
          )}

          {/* ── REGISTER ── */}
          {tab === 'register' && (
            <form onSubmit={handleRegister}>
              <h2 style={s.formTitle}>Join MessMate ✨</h2>
              <p style={s.formSub}>Create your account to get started.</p>

              <FField label="Full name">
                <input name="name" type="text" placeholder="Aarav Sharma"
                  style={s.inp} required autoComplete="name" />
              </FField>

              <FField label="College email">
                <input name="email" type="email" placeholder="you@college.edu"
                  style={s.inp} required autoComplete="email" />
              </FField>

              <FField label="Password">
                <input name="password" type="password" placeholder="Min. 6 characters"
                  style={s.inp} required autoComplete="new-password"
                  onChange={e => calcStrength(e.target.value)} />
                {strength > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    <div style={{ flex: 1, height: 3, borderRadius: 2, background: 'var(--border)' }}>
                      <div style={{ height: '100%', width: strength + '%', borderRadius: 2, background: sc, transition: 'width .3s, background .3s' }} />
                    </div>
                    <span style={{ fontSize: 11, color: sc, fontWeight: 600, minWidth: 36 }}>{strengthLabel}</span>
                  </div>
                )}
              </FField>

              {/* Hostel selector */}
              <FField label="Your Hostel">
                {hostels.length === 0 ? (
                  <div style={{ ...s.inp, color: 'var(--ink3)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 14 }}>⏳</span> Loading hostels...
                  </div>
                ) : (
                  <div style={{ position: 'relative' }}>
                    <select
                      value={hostelId}
                      onChange={e => setHostelId(e.target.value)}
                      style={{ ...s.inp, appearance: 'none', paddingRight: 36, cursor: 'pointer', color: hostelId ? 'var(--ink)' : 'var(--ink3)' }}
                    >
                      <option value="">— Select your hostel  —</option>
                      {hostels.map(h => (
                        <option key={h.id} value={h.id}>
                          {h.name}
                        </option>
                      ))}
                    </select>
                    <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--ink3)', fontSize: 12 }}>▾</span>
                  </div>
                )}
                <div style={{ fontSize: 11, color: 'var(--ink3)', marginTop: 5 }}>
                  You can also set or change this later from your profile.
                </div>
              </FField>

              <SubmitBtn loading={loading}>Create account →</SubmitBtn>
              <p style={s.switchTxt}>
                Already registered?{' '}
                <a style={s.link} href="#" onClick={e => { e.preventDefault(); setTab('login') }}>
                  Sign in
                </a>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── Sub-components ── */
function FField({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ink2)', marginBottom: 6 }}>
        {label}
      </label>
      {children}
    </div>
  )
}

function SubmitBtn({ loading, children }) {
  return (
    <button type="submit" disabled={loading} style={{
      width: '100%', padding: 13, marginTop: 4,
      background: 'var(--accent)', color: '#fff',
      border: 'none', borderRadius: 10,
      fontSize: 15, fontWeight: 600,
      cursor: loading ? 'wait' : 'pointer',
      opacity: loading ? .7 : 1,
      fontFamily: 'var(--font-sans)',
      transition: 'opacity .15s',
    }}>
      {loading ? 'Please wait...' : children}
    </button>
  )
}

/* ── Styles ── */
const s = {
  root:       { display: 'flex', minHeight: '100vh' },
  left:       { flex: '0 0 48%', background: 'var(--accent-dark)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '48px 52px' },
  logo:       { display: 'flex', alignItems: 'center', gap: 10 },
  logoIcon:   { width: 38, height: 38, background: 'rgba(255,255,255,.15)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 },
  logoText:   { fontFamily: 'var(--font-serif)', fontSize: 22, color: '#fff', fontWeight: 600 },
  tag:        { display: 'inline-block', background: 'rgba(255,255,255,.12)', color: 'rgba(255,255,255,.85)', fontSize: 11, letterSpacing: '1.2px', textTransform: 'uppercase', padding: '5px 12px', borderRadius: 20, marginBottom: 22 },
  title:      { fontFamily: 'var(--font-serif)', fontSize: 48, lineHeight: 1.1, color: '#fff', fontWeight: 300, marginBottom: 18 },
  subtitle:   { color: 'rgba(255,255,255,.7)', fontSize: 15, lineHeight: 1.7, maxWidth: 320 },
  features:   { display: 'flex', gap: 28 },
  feature:    { borderTop: '1px solid rgba(255,255,255,.15)', paddingTop: 16 },
  right:      { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 20px', background: 'var(--bg)', minHeight: '100vh', overflowY: 'auto' },
  formWrap:   { width: '100%', maxWidth: 400, padding: '8px 0' },
  mobileLogo: { display: 'none', alignItems: 'center', gap: 10, marginBottom: 28, justifyContent: 'center' },
  tabs:       { display: 'flex', background: 'var(--border)', borderRadius: 10, padding: 3, marginBottom: 28 },
  tab:        { flex: 1, textAlign: 'center', padding: 9, fontSize: 14, fontWeight: 500, color: 'var(--ink2)', cursor: 'pointer', borderRadius: 8, border: 'none', background: 'transparent', fontFamily: 'var(--font-sans)', transition: 'all .2s' },
  tabActive:  { background: '#fff', color: 'var(--ink)', boxShadow: '0 1px 4px rgba(0,0,0,.08)' },
  formTitle:  { fontFamily: 'var(--font-serif)', fontSize: 24, color: 'var(--ink)', fontWeight: 600, marginBottom: 6 },
  formSub:    { fontSize: 13, color: 'var(--ink3)', marginBottom: 22, lineHeight: 1.5 },
  inp:        { width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontSize: 14, color: 'var(--ink)', background: '#fff', transition: 'border-color .2s', fontFamily: 'var(--font-sans)' },
  errBox:     { background: 'var(--red-light)', color: 'var(--red)', padding: '10px 14px', borderRadius: 10, fontSize: 13, marginBottom: 16, border: '1px solid var(--red)' },
  switchTxt:  { textAlign: 'center', fontSize: 13, color: 'var(--ink3)', marginTop: 16 },
  link:       { color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 },
}
