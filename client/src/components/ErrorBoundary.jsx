import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 48, fontFamily: 'var(--font-sans)' }}>
          <div style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>💥</div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, marginBottom: 8 }}>Something went wrong</h2>
            <div style={{ background: '#f5f5f5', borderRadius: 9, padding: '12px 16px', fontFamily: 'monospace', fontSize: 12, color: '#c00', textAlign: 'left', marginBottom: 20, wordBreak: 'break-all' }}>
              {this.state.error?.message || String(this.state.error)}
            </div>
            <button onClick={() => window.location.reload()}
              style={{ padding: '10px 24px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 9, cursor: 'pointer', fontSize: 14 }}>
              Reload page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
