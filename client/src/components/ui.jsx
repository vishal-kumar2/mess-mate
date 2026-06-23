import { useState, useEffect } from 'react'

// ── Toast ──────────────────────────────────────────────
let _show = null
export function useToast() { return { show: (msg, type) => _show?.(msg, type) } }
export function ToastProvider() {
  const [toast, setToast] = useState(null)
  useEffect(() => {
    _show = (msg, type='default') => {
      setToast({ msg, type })
      setTimeout(() => setToast(null), 3000)
    }
  }, [])
  if (!toast) return null
  return <div className={`toast ${toast.type}`}>{toast.msg}</div>
}

// ── Spinner ────────────────────────────────────────────
export function Spinner({ size=24 }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:32 }}>
      <div style={{ width:size, height:size, border:`2.5px solid var(--border)`, borderTopColor:'var(--accent)', borderRadius:'50%', animation:'spin .7s linear infinite' }} />
    </div>
  )
}

// ── Modal ──────────────────────────────────────────────
export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const h = e => { if (e.key==='Escape') onClose() }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', h)
    return () => { document.body.style.overflow=''; window.removeEventListener('keydown', h) }
  }, [onClose])
  return (
    <div className="modal-overlay" onClick={e => { if (e.target===e.currentTarget) onClose() }}>
      <div className="modal-box">
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
          <h2 style={{ fontFamily:'var(--font-serif)', fontSize:20, fontWeight:600 }}>{title}</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', fontSize:24, cursor:'pointer', color:'var(--ink3)', lineHeight:1, padding:'0 4px' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ── Field + Input style ────────────────────────────────
export function Field({ label, hint, children }) {
  return (
    <div style={{ marginBottom:16 }}>
      <label style={{ display:'block', fontSize:13, fontWeight:600, color:'var(--ink2)', marginBottom:6 }}>{label}</label>
      {children}
      {hint && <div style={{ fontSize:12, color:'var(--ink3)', marginTop:5 }}>{hint}</div>}
    </div>
  )
}
export const inputStyle = { width:'100%', padding:'11px 14px', border:'1.5px solid var(--border)', borderRadius:10, fontSize:14, color:'var(--ink)', background:'#fff', transition:'border-color .2s', lineHeight:1.4 }

// ── Btn ────────────────────────────────────────────────
export function Btn({ children, onClick, variant='primary', disabled, style:sx, type='button', small, full }) {
  const base = { display:'inline-flex', alignItems:'center', justifyContent:'center', gap:6, padding: small?'7px 14px':'11px 20px', borderRadius:10, fontFamily:'var(--font-sans)', fontSize: small?12:14, fontWeight:500, cursor:disabled?'not-allowed':'pointer', border:'1.5px solid transparent', opacity:disabled?.55:1, transition:'all .15s', width:full?'100%':undefined, ...sx }
  const v = { primary:{ background:'var(--accent)', color:'#fff', borderColor:'var(--accent)' }, outline:{ background:'#fff', color:'var(--ink2)', borderColor:'var(--border)' }, danger:{ background:'var(--red)', color:'#fff', borderColor:'var(--red)' }, ghost:{ background:'transparent', color:'var(--accent)', borderColor:'transparent' } }
  return <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, ...v[variant] }}>{children}</button>
}

// ── Badge ──────────────────────────────────────────────
export function Badge({ children, color='green' }) {
  const c = { green:{ bg:'var(--accent-light)', text:'var(--accent)' }, orange:{ bg:'var(--accent2-light)', text:'var(--accent2)' }, red:{ bg:'var(--red-light)', text:'var(--red)' }, purple:{ bg:'var(--purple-light)', text:'var(--purple)' }, grey:{ bg:'#F0EEE9', text:'var(--ink3)' } }
  const t = c[color]||c.grey
  return <span style={{ background:t.bg, color:t.text, fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20, whiteSpace:'nowrap' }}>{children}</span>
}

// ── Card ───────────────────────────────────────────────
export function Card({ children, style:sx, onClick }) {
  return (
    <div onClick={onClick} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:20, cursor:onClick?'pointer':'default', ...sx }}>
      {children}
    </div>
  )
}
export function CardTitle({ children }) {
  return <div style={{ fontSize:11, fontWeight:600, color:'var(--ink3)', textTransform:'uppercase', letterSpacing:'1px', marginBottom:14 }}>{children}</div>
}

// ── Empty State ────────────────────────────────────────
export function EmptyState({ icon='📭', title, sub }) {
  return (
    <div style={{ textAlign:'center', padding:'48px 24px' }}>
      <div style={{ fontSize:40, marginBottom:12 }}>{icon}</div>
      <div style={{ fontSize:15, fontWeight:600, color:'var(--ink2)', marginBottom:6 }}>{title}</div>
      {sub && <div style={{ fontSize:13, color:'var(--ink3)', lineHeight:1.5 }}>{sub}</div>}
    </div>
  )
}

// ── Section Header ─────────────────────────────────────
export function SectionHeader({ title, action, onAction }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
      <h2 style={{ fontFamily:'var(--font-serif)', fontSize:18, fontWeight:600, color:'var(--ink)' }}>{title}</h2>
      {action && <button onClick={onAction} style={{ background:'none', border:'none', color:'var(--accent)', fontSize:13, fontWeight:500, cursor:'pointer' }}>{action} →</button>}
    </div>
  )
}

// ── Star Rating ────────────────────────────────────────
export function StarRating({ value, onChange, size=28 }) {
  const [hover, setHover] = useState(0)
  return (
    <div style={{ display:'flex', gap:4 }}>
      {[1,2,3,4,5].map(i => (
        <span key={i}
          onMouseEnter={()=>setHover(i)} onMouseLeave={()=>setHover(0)}
          onClick={()=>onChange?.(i)}
          style={{ fontSize:size, cursor:onChange?'pointer':'default', color:'#F4A261', opacity: i<=(hover||value)?1:.2, transition:'opacity .1s', lineHeight:1 }}>
          ★
        </span>
      ))}
    </div>
  )
}
