import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { getAllHostels } from '../api/api'
import { useAuthStore } from '../store/useAuthStore'

export default function LoginPage() {
  const [tab,       setTab]       = useState('login')
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState('')
  const [strength,  setStrength]  = useState(0)
  const [hostels,   setHostels]   = useState([])
  const [hostelId,  setHostelId]  = useState('')
  const [checkEmail, setCheckEmail] = useState(false) // shown after successful signup
  const navigate = useNavigate()
  const { isLoggedIn, isHydrating, user } = useAuthStore()

  const roleHome = (role) =>
    role === 'ADMIN' ? '/admin' : role === 'SECRETARY' ? '/secretary' : '/dashboard'

  // Redirect if already logged in
  useEffect(() => {
    if (!isHydrating && isLoggedIn && user) {
      navigate(roleHome(user.role), { replace: true })
    }
  }, [isHydrating, isLoggedIn, user])

  // Load hostels when sign-up tab is opened (GET /hostels is public)
  useEffect(() => {
    if (tab === 'register' && hostels.length === 0) {
      getAllHostels()
        .then(r => setHostels(r.data.hostels || []))
        .catch(() => setHostels([]))
    }
  }, [tab])

  const handleLogin = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const fd = new FormData(e.target)
      const { data, error: supErr } = await supabase.auth.signInWithPassword({
        email: fd.get('email'),
        password: fd.get('password'),
      })
      if (supErr) throw supErr
      // AuthProvider's onAuthStateChange listener picks this up, fetches
      // the profile from our backend, and updates the store — the
      // useEffect above then redirects once `user` is populated.
      if (!data?.session) {
        setError('Login failed. Please try again.')
        setLoading(false)
      }
    } catch (err) {
      setError(
        err.message?.includes('Email not confirmed')
          ? 'Please verify your email before logging in — check your inbox.'
          : err.message || 'Login failed. Check your credentials.'
      )
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setError('')
    const { error: supErr } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/' },
    })
    if (supErr) setError(supErr.message || 'Google sign-in failed.')
    // On success, the browser redirects to Google then back — no further
    // code runs here; AuthProvider picks up the session on return.
  }

  const handleRegister = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const fd = new FormData(e.target)
      const name = fd.get('name')
      const email = fd.get('email')
      const password = fd.get('password')

      if (!hostelId) {
        setError('Please select a hostel')
        setLoading(false)
        return
      }

      const { error: supErr } = await supabase.auth.signUp({
        email,
        password,
        options: {
          // Read by our backend's authMiddleware on first login to
          // auto-fill name + hostel_id in the Neon User row.
          data: { name, hostel_id: Number(hostelId) },
        },
      })
      if (supErr) throw supErr

      // Supabase requires email confirmation before a session is issued —
      // there's no token to log in with yet, so show a "check your inbox"
      // state instead of trying to redirect into the app.
      setCheckEmail(true)
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    }
    setLoading(false)
  }

  const calcStrength = v => {
    const l = v.length
    setStrength(l === 0 ? 0 : l < 5 ? 25 : l < 8 ? 55 : l < 12 ? 80 : 100)
  }
  const sc = strength < 40 ? 'var(--red)' : strength < 70 ? 'var(--accent2)' : 'var(--accent)'
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][Math.ceil(strength / 25)] || ''

  return (
    <div style={s.root}>

      {/* LEFT panel (desktop only) */}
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

      {/* RIGHT panel */}
      <div style={s.right}>
        <div style={s.formWrap}>

          {/* Mobile-only logo */}
          <div style={s.mobileLogo} data-mobile-logo="true">
            <div style={{ ...s.logoIcon, background: 'var(--accent)' }}>🍽️</div>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, color: 'var(--ink)' }}>MessMate</span>
          </div>

          {checkEmail ? (
            <div>
              <h2 style={s.formTitle}>Check your inbox 📬</h2>
              <p style={s.formSub}>
                We sent a verification link to your email. Click it, then come back here and sign in.
              </p>
              <SubmitBtn loading={false} onClick={() => { setCheckEmail(false); setTab('login') }} type="button">
                Back to sign in
              </SubmitBtn>
            </div>
          ) : (
            <>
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

              {/* LOGIN */}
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

                  <Divider />
                  <GoogleBtn onClick={handleGoogleLogin} />

                  <p style={s.switchTxt}>
                    New here?{' '}
                    <a style={s.link} href="#" onClick={e => { e.preventDefault(); setTab('register') }}>
                      Create account
                    </a>
                  </p>
                </form>
              )}

              {/* REGISTER */}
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
                      style={s.inp} required autoComplete="new-password" minLength={6}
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

                  <Divider />
                  <GoogleBtn onClick={handleGoogleLogin} />

                  <p style={s.switchTxt}>
                    Already registered?{' '}
                    <a style={s.link} href="#" onClick={e => { e.preventDefault(); setTab('login') }}>
                      Sign in
                    </a>
                  </p>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/* Sub-components */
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

function SubmitBtn({ loading, children, onClick, type = 'submit' }) {
  return (
    <button type={type} onClick={onClick} disabled={loading} style={{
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

function Divider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '18px 0' }}>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      <span style={{ fontSize: 11, color: 'var(--ink3)' }}>OR</span>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </div>
  )
}

function GoogleBtn({ onClick }) {
  return (
    <button type="button" onClick={onClick} style={{
      width: '100%', padding: 12, display: 'flex', alignItems: 'center',
      justifyContent: 'center', gap: 10,
      background: '#fff', color: 'var(--ink)',
      border: '1.5px solid var(--border)', borderRadius: 10,
      fontSize: 14, fontWeight: 600, cursor: 'pointer',
      fontFamily: 'var(--font-sans)',
    }}>
      <svg width="18" height="18" viewBox="0 0 18 18">
        <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z" />
        <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z" />
        <path fill="#FBBC05" d="M3.97 10.72A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.18.29-1.72V4.95H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.05l3.01-2.33z" />
        <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.59-2.59C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z" />
      </svg>
      Continue with Google
    </button>
  )
}

/* Styles */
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
