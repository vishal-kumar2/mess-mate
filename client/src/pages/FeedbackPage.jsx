import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, Spinner, EmptyState, Btn, Modal, Field, inputStyle, StarRating, SectionHeader, Badge } from '../components/ui'
import { getMyHostelMenus, createRating, createFeedback } from '../api/api'
import { useToast } from '../components/ui'
import useIsMobile from '../hooks/useIsMobile'

const MEAL_TYPES = ['BREAKFAST','LUNCH','SNACKS','DINNER']
const MEAL_ICON  = { BREAKFAST:'☀️', LUNCH:'🍱', SNACKS:'🍪', DINNER:'🌙' }
const TODAY_KEY  = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'][new Date().getDay()]

const QUICK_TAGS = ['Too salty','Perfect spice','Good portion','Small portion','Freshly cooked','Cold food','Loved it!','Needs variety']

export default function FeedbackPage() {
  const toast    = useToast()
  const isMobile = useIsMobile()
  const [menus,      setMenus]      = useState([])
  const [loading,    setLoading]    = useState(true)
  const [activeMeal, setActiveMeal] = useState('BREAKFAST')
  // Per-item state
  const [ratings,    setRatings]    = useState({})    // id → 1-5
  const [tags,       setTags]       = useState({})    // id → string[]
  const [comments,   setComments]   = useState({})    // id → string
  const [submitted,  setSubmitted]  = useState({})    // id → bool
  const [submitting, setSubmitting] = useState({})
  // Feedback modal
  const [fbModal,    setFbModal]    = useState(null)  // menu item
  const [fbText,     setFbText]     = useState('')
  const [fbSaving,   setFbSaving]   = useState(false)

  useEffect(() => {
    getMyHostelMenus()
      .then(r => setMenus(r.data.menus || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const todayItems = menus.filter(m => m.day === TODAY_KEY && m.meal_type === activeMeal)

  const handleRate = async (item) => {
    const rating = ratings[item.id]
    if (!rating) { toast.show('Please select a star rating first', 'error'); return }
    setSubmitting(p => ({ ...p, [item.id]: true }))
    try {
      await createRating({ menu_id: item.id, rating })
      setSubmitted(p => ({ ...p, [item.id]: true }))
      toast.show('Rating submitted! ⭐', 'success')
    } catch (err) {
      toast.show(err.response?.data?.message || 'Failed to submit rating. Try again.', 'error')
    }
    setSubmitting(p => ({ ...p, [item.id]: false }))
  }

  const openFeedback = (item) => { setFbModal(item); setFbText('') }

  const submitFeedback = async () => {
    if (!fbText.trim()) { toast.show('Please write something first', 'error'); return }
    setFbSaving(true)
    try {
      await createFeedback({ menu_id: fbModal.id, comment: fbText.trim() })
      toast.show('Feedback sent! Thanks 🙏', 'success')
      setFbModal(null)
    } catch (err) {
      toast.show(err.response?.data?.message || 'Failed to submit feedback. Check your connection.', 'error')
    }
    setFbSaving(false)
  }

  const toggleTag = (id, tag) => {
    setTags(p => {
      const cur = p[id] || []
      return { ...p, [id]: cur.includes(tag) ? cur.filter(t => t!==tag) : [...cur, tag] }
    })
  }

  if (loading) return <Layout title="Rate & Feedback"><Spinner/></Layout>

  return (
    <Layout title="Rate & Feedback" subtitle="Share your thoughts on today's meals">

      {/* Meal selector */}
      <div style={{ display:'flex', gap:8, overflowX:'auto', marginBottom:20, paddingBottom:2 }}>
        {MEAL_TYPES.map(m => (
          <button key={m} onClick={() => setActiveMeal(m)} style={{
            flexShrink:0, padding:'9px 18px', borderRadius:20, fontSize:13, fontWeight:600,
            border:'1.5px solid '+(activeMeal===m?'var(--accent)':'var(--border)'),
            background: activeMeal===m ? 'var(--accent)' : '#fff',
            color: activeMeal===m ? '#fff' : 'var(--ink2)', cursor:'pointer',
          }}>
            {MEAL_ICON[m]} {m.slice(0,1)+m.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Today banner */}
      <div style={{ background:'linear-gradient(135deg,var(--accent-dark),var(--accent))', borderRadius:12, padding:'16px 20px', marginBottom:20, color:'#fff' }}>
        <div style={{ fontSize:11, opacity:.7, textTransform:'uppercase', letterSpacing:'1px', marginBottom:4 }}>Today · {TODAY_KEY}</div>
        <div style={{ fontFamily:'var(--font-serif)', fontSize:18, fontWeight:600 }}>Rate your {activeMeal.toLowerCase()}</div>
        <div style={{ fontSize:12, opacity:.75, marginTop:3 }}>Your ratings improve tomorrow's menu quality.</div>
      </div>

      {/* No hostel */}
      {menus.length === 0 && (
        <EmptyState icon="🥗" title="No menu items found" sub="Your hostel may not have a menu set up yet, or you haven't been assigned a hostel." />
      )}

      {/* Dish cards */}
      {todayItems.length === 0 && menus.length > 0 && (
        <EmptyState icon="🍽️" title={`No ${activeMeal.toLowerCase()} items today`} sub="Try another meal or check back later." />
      )}

      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        {todayItems.map(item => (
          <DishCard
            key={item.id}
            item={item}
            rating={ratings[item.id] || 0}
            tags={tags[item.id] || []}
            comment={comments[item.id] || ''}
            submitted={submitted[item.id]}
            submitting={submitting[item.id]}
            onRate={v => setRatings(p => ({ ...p, [item.id]: v }))}
            onTag={t => toggleTag(item.id, t)}
            onComment={v => setComments(p => ({ ...p, [item.id]: v }))}
            onSubmit={() => handleRate(item)}
            onFeedback={() => openFeedback(item)}
          />
        ))}
      </div>

      {/* Feedback text modal */}
      {fbModal && (
        <Modal title={`Feedback: ${fbModal.dish_name}`} onClose={() => setFbModal(null)}>
          <div style={{ fontSize:13, color:'var(--ink3)', marginBottom:16, lineHeight:1.5 }}>
            Tell us what you thought about this dish. Your feedback goes directly to the mess secretary.
          </div>
          <Field label="Your comment">
            <textarea
              value={fbText}
              onChange={e => setFbText(e.target.value)}
              rows={4}
              placeholder="e.g. The dal was a bit watery today, but the roti was fresh and soft..."
              style={{ ...inputStyle, resize:'vertical' }}
              autoFocus
            />
          </Field>
          <div style={{ display:'flex', gap:10, marginTop:4 }}>
            <Btn variant="outline" onClick={() => setFbModal(null)} full>Cancel</Btn>
            <Btn onClick={submitFeedback} disabled={fbSaving || !fbText.trim()} full>
              {fbSaving ? 'Sending...' : 'Send Feedback'}
            </Btn>
          </div>
        </Modal>
      )}
    </Layout>
  )
}

function DishCard({ item, rating, tags, comment, submitted, submitting, onRate, onTag, onComment, onSubmit, onFeedback }) {
  return (
    <div style={{
      background:'#fff', border:`1.5px solid ${submitted ? 'var(--accent)' : 'var(--border)'}`,
      borderRadius:14, overflow:'hidden', transition:'border-color .2s',
    }}>
      {/* Header */}
      <div style={{ padding:'14px 16px', display:'flex', alignItems:'center', gap:12, background: submitted ? 'var(--accent-light)' : '#fff' }}>
        <div style={{ width:44, height:44, background:'var(--bg)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:24, flexShrink:0 }}>🍽️</div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:15, fontWeight:600 }}>{item.dish_name}</div>
          <div style={{ fontSize:12, color:'var(--ink3)', marginTop:1 }}>{item.meal_type}</div>
        </div>
        <Badge color={submitted ? 'green' : 'grey'}>{submitted ? '✓ Rated' : 'Pending'}</Badge>
      </div>

      {submitted ? (
        <div style={{ padding:'12px 16px', fontSize:14, color:'var(--accent)', fontWeight:500 }}>
          ✓ Your rating was submitted. Thanks for the feedback!
        </div>
      ) : (
        <div style={{ padding:'16px' }}>
          {/* Stars */}
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:12, fontWeight:600, color:'var(--ink3)', marginBottom:8 }}>YOUR RATING</div>
            <StarRating value={rating} onChange={onRate} size={32} />
            {rating > 0 && <div style={{ fontSize:12, color:'var(--ink3)', marginTop:4 }}>{['','Poor','Below average','Average','Good','Excellent!'][rating]}</div>}
          </div>

          {/* Quick tags */}
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:12, fontWeight:600, color:'var(--ink3)', marginBottom:8 }}>QUICK TAGS (optional)</div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
              {QUICK_TAGS.map(tag => (
                <button key={tag} onClick={() => onTag(tag)} style={{
                  padding:'6px 12px', borderRadius:20, fontSize:12, fontWeight:500,
                  border:'1.5px solid '+(tags.includes(tag) ? 'var(--accent)' : 'var(--border)'),
                  background: tags.includes(tag) ? 'var(--accent)' : '#fff',
                  color: tags.includes(tag) ? '#fff' : 'var(--ink2)', cursor:'pointer',
                }}>{tag}</button>
              ))}
            </div>
          </div>

          {/* Optional comment */}
          <textarea
            placeholder="Add a note (optional)..."
            value={comment}
            onChange={e => onComment(e.target.value)}
            rows={2}
            style={{ ...inputStyle, resize:'none', marginBottom:12, fontSize:13 }}
          />

          {/* Actions */}
          <div style={{ display:'flex', gap:8 }}>
            <button onClick={onSubmit} disabled={!rating || submitting} style={{
              flex:1, padding:'12px', background: !rating ? 'var(--border)' : 'var(--accent)', color: !rating ? 'var(--ink3)' : '#fff',
              border:'none', borderRadius:10, fontSize:14, fontWeight:600, cursor: !rating ? 'not-allowed' : 'pointer', transition:'all .15s',
            }}>
              {submitting ? 'Submitting...' : !rating ? 'Select stars first' : '⭐ Submit Rating'}
            </button>
            <button onClick={onFeedback} style={{ padding:'12px 14px', background:'var(--bg)', border:'1.5px solid var(--border)', borderRadius:10, fontSize:14, cursor:'pointer', fontWeight:500, color:'var(--ink2)', whiteSpace:'nowrap' }}>
              💬 Comment
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
