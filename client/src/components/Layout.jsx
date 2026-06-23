import Sidebar from './Sidebar'
import useIsMobile from '../hooks/useIsMobile'

export default function Layout({ children, title, subtitle, actions }) {
  const isMobile = useIsMobile()
  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar />
      <main style={{
        marginLeft: isMobile ? 0 : 'var(--sidebar)',
        flex: 1,
        padding: isMobile ? '72px 16px 88px' : '32px 36px 40px',
        maxWidth: isMobile ? '100%' : 'calc(100vw - var(--sidebar))',
        minWidth: 0,
      }}>
        {(title || actions) && (
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12, marginBottom: isMobile ? 20 : 28, flexWrap:'wrap' }}>
            <div style={{ minWidth:0 }}>
              {title    && <h1 style={{ fontFamily:'var(--font-serif)', fontSize: isMobile ? 22 : 28, fontWeight:600, color:'var(--ink)', lineHeight:1.2 }}>{title}</h1>}
              {subtitle && <p  style={{ fontSize: isMobile ? 12 : 14, color:'var(--ink3)', marginTop:4, lineHeight:1.4 }}>{subtitle}</p>}
            </div>
            {actions && <div style={{ display:'flex', gap:8, flexShrink:0, flexWrap:'wrap' }}>{actions}</div>}
          </div>
        )}
        {children}
      </main>
    </div>
  )
}
