import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, Spinner, EmptyState, Btn, Badge, StarRating } from '../components/ui'
import { getMyHostelMenus, getMenuFeedback, getMenuRatings } from '../api/api'
import useIsMobile from '../hooks/useIsMobile'

const MEAL_TYPES = ['ALL','BREAKFAST','LUNCH','SNACKS','DINNER']
const MEAL_ICON  = { BREAKFAST:'☀️', LUNCH:'🍱', SNACKS:'🍪', DINNER:'🌙' }

export default function SecretaryFeedbackPage() {
  const isMobile   = useIsMobile()
  const [menus,    setMenus]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [selected, setSelected] = useState(null)
  const [feedbacks,setFeedbacks]= useState([])
  const [ratingInfo,setRatingInfo]=useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [filter,   setFilter]   = useState('ALL')

  useEffect(() => {
    getMyHostelMenus()
      .then(r => setMenus(r.data.menus || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const selectItem = async (item) => {
    setSelected(item)
    setFeedbacks([])
    setRatingInfo(null)
    setDetailLoading(true)
    try {
      const [fbRes, rtRes] = await Promise.all([
        getMenuFeedback(item.id),
        getMenuRatings(item.id),
      ])
      const fbs      = fbRes.data.feedbacks || []
      const ratings  = rtRes.data.ratings   || []
      const avg      = ratings.length ? (ratings.reduce((s,r) => s+r.rating, 0) / ratings.length) : 0
      const dist     = [0,0,0,0,0]
      ratings.forEach(r => { if (r.rating>=1 && r.rating<=5) dist[r.rating-1]++ })
      setFeedbacks(fbs)
      setRatingInfo({ avg: avg.toFixed(1), count: ratings.length, dist })
    } catch {}
    setDetailLoading(false)
  }

  const filteredMenus = filter === 'ALL' ? menus : menus.filter(m => m.meal_type === filter)

  // On mobile, show panel as full page when selected
  const showList   = !isMobile || !selected
  const showDetail = !isMobile || selected

  if (loading) return <Layout title="Feedback Overview"><Spinner/></Layout>

  return (
    <Layout
      title={isMobile && selected ? selected.dish_name : 'Feedback Overview'}
      subtitle={isMobile && selected ? `${selected.day} · ${selected.meal_type}` : 'View student ratings and comments'}
      actions={isMobile && selected ? (
        <Btn small variant="outline" onClick={() => setSelected(null)}>← Back</Btn>
      ) : null}
    >
      <div style={{ display: isMobile ? 'block' : 'grid', gridTemplateColumns:'1fr 1.5fr', gap:20 }}>

        {/* ── Left: Menu item list ── */}
        {showList && (
          <div>
            {/* Meal filter */}
            <div style={{ display:'flex', gap:6, overflowX:'auto', marginBottom:16, paddingBottom:2 }}>
              {MEAL_TYPES.map(m => (
                <button key={m} onClick={() => setFilter(m)} style={{
                  flexShrink:0, padding:'6px 12px', borderRadius:20, fontSize:12, fontWeight:600,
                  border:'1.5px solid '+(filter===m?'var(--accent)':'var(--border)'),
                  background: filter===m ? 'var(--accent)' : '#fff',
                  color: filter===m ? '#fff' : 'var(--ink2)', cursor:'pointer',
                }}>
                  {m==='ALL' ? 'All Meals' : `${MEAL_ICON[m]} ${m.slice(0,1)+m.slice(1).toLowerCase()}`}
                </button>
              ))}
            </div>

            {filteredMenus.length === 0 ? (
              <EmptyState icon="🥗" title="No items found" sub="No menu items match the filter." />
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {filteredMenus.map(m => (
                  <div key={m.id} onClick={() => selectItem(m)}
                    style={{
                      background: selected?.id===m.id ? 'var(--accent-light)' : '#fff',
                      border:`1.5px solid ${selected?.id===m.id ? 'var(--accent)' : 'var(--border)'}`,
                      borderRadius:12, padding:'14px 16px', cursor:'pointer', transition:'all .15s',
                    }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <span style={{ fontSize:20 }}>{MEAL_ICON[m.meal_type]}</span>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:14, fontWeight:600, marginBottom:2 }}>{m.dish_name}</div>
                        <div style={{ fontSize:11, color:'var(--ink3)' }}>{m.day} · {m.meal_type}</div>
                      </div>
                      <span style={{ fontSize:18, color:'var(--ink3)' }}>›</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Right: Detail panel ── */}
        {showDetail && (
          <div>
            {!selected ? (
              <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:48, textAlign:'center' }}>
                <div style={{ fontSize:36, marginBottom:12 }}>👈</div>
                <div style={{ fontSize:15, fontWeight:600, color:'var(--ink2)', marginBottom:6 }}>Select a dish</div>
                <div style={{ fontSize:13, color:'var(--ink3)' }}>Click any menu item to see its ratings and feedback.</div>
              </div>
            ) : detailLoading ? (
              <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:24 }}>
                <Spinner/>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>

                {/* Rating summary card */}
                <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'20px' }}>
                  <div style={{ fontSize:11, fontWeight:600, color:'var(--ink3)', textTransform:'uppercase', letterSpacing:'1px', marginBottom:16 }}>Rating Summary</div>

                  {ratingInfo && ratingInfo.count > 0 ? (
                    <div style={{ display:'flex', gap:20, alignItems:'flex-start', flexWrap:'wrap' }}>
                      {/* Big average */}
                      <div style={{ textAlign:'center', minWidth:80 }}>
                        <div style={{ fontFamily:'var(--font-serif)', fontSize:44, fontWeight:600, color:'var(--accent)', lineHeight:1 }}>{ratingInfo.avg}</div>
                        <StarRating value={Math.round(parseFloat(ratingInfo.avg))} size={16} />
                        <div style={{ fontSize:12, color:'var(--ink3)', marginTop:4 }}>{ratingInfo.count} rating{ratingInfo.count!==1?'s':''}</div>
                      </div>
                      {/* Distribution bars */}
                      <div style={{ flex:1, minWidth:160, display:'flex', flexDirection:'column', gap:6 }}>
                        {[5,4,3,2,1].map(star => {
                          const cnt = ratingInfo.dist[star-1] || 0
                          const pct = ratingInfo.count ? Math.round((cnt/ratingInfo.count)*100) : 0
                          return (
                            <div key={star} style={{ display:'flex', alignItems:'center', gap:8 }}>
                              <span style={{ fontSize:12, color:'var(--ink2)', width:16, textAlign:'right', flexShrink:0 }}>{star}</span>
                              <div style={{ flex:1, height:8, background:'var(--bg)', borderRadius:4, overflow:'hidden' }}>
                                <div style={{ height:'100%', width:pct+'%', background: pct>0 ? 'var(--accent)' : 'transparent', borderRadius:4, transition:'width .6s ease' }} />
                              </div>
                              <span style={{ fontSize:12, color:'var(--ink3)', width:28, flexShrink:0 }}>{cnt}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign:'center', padding:'16px 0', color:'var(--ink3)', fontSize:14 }}>
                      No ratings yet for this dish.
                    </div>
                  )}
                </div>

                {/* Comments card */}
                <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)', overflow:'hidden' }}>
                  <div style={{ padding:'16px 20px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                    <div style={{ fontSize:11, fontWeight:600, color:'var(--ink3)', textTransform:'uppercase', letterSpacing:'1px' }}>Student Comments</div>
                    {feedbacks.length > 0 && <Badge color="green">{feedbacks.length} comment{feedbacks.length!==1?'s':''}</Badge>}
                  </div>

                  {feedbacks.length === 0 ? (
                    <EmptyState icon="💬" title="No comments yet" sub="Students haven't written feedback for this dish." />
                  ) : (
                    <div>
                      {feedbacks.map((fb, i) => (
                        <div key={fb.id || i} style={{ padding:'14px 20px', borderBottom: i<feedbacks.length-1 ? '1px solid var(--bg)' : 'none' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                            <div style={{ width:28, height:28, borderRadius:'50%', background:'var(--accent-light)', color:'var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, flexShrink:0 }}>
                              {(fb.user?.name || 'S').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}
                            </div>
                            <div style={{ flex:1 }}>
                              <span style={{ fontSize:13, fontWeight:600 }}>{fb.user?.name || `Student #${fb.user_id}`}</span>
                            </div>
                            <span style={{ fontSize:11, color:'var(--ink3)' }}>{new Date(fb.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</span>
                          </div>
                          <div style={{ fontSize:13, color:'var(--ink2)', lineHeight:1.6, fontStyle:'italic', paddingLeft:38 }}>
                            "{fb.comment}"
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  )
}
