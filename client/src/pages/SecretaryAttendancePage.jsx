import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Spinner, EmptyState, SectionHeader } from '../components/ui'
import client from '../api/client'
import useIsMobile from '../hooks/useIsMobile'

const MEAL_ORDER = ['BREAKFAST','LUNCH','SNACKS','DINNER']
const MEAL_ICON  = { BREAKFAST:'☀️', LUNCH:'🍱', SNACKS:'🍪', DINNER:'🌙' }
const MEAL_TIME  = { BREAKFAST:'7:30–9:30 AM', LUNCH:'12:30–2:30 PM', SNACKS:'5:00–6:00 PM', DINNER:'7:30–9:30 PM' }

const getToday  = ()  => client.get('/attendance/today')
const getStats  = ()  => client.get('/attendance/stats')

export default function SecretaryAttendancePage() {
  const isMobile = useIsMobile()
  const [today,   setToday]   = useState(null)
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab,     setTab]     = useState('today')

  useEffect(() => {
    Promise.all([getToday(), getStats()])
      .then(([t, s]) => { setToday(t.data); setStats(s.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']

  if (loading) return <Layout title="Meal Attendance"><Spinner/></Layout>

  const todayHeadcount = today?.headcount || []
  const totalToday     = todayHeadcount.reduce((s, m) => s + m.attending, 0)
  const studentCount   = today?.student_count || 0
  const dayName        = today?.day || ''

  return (
    <Layout title="Meal Attendance" subtitle="See how many students will attend each meal today">

      {/* Tab switcher */}
      <div style={{ display:'flex', background:'var(--border)', borderRadius:10, padding:3, marginBottom:20, width:'fit-content' }}>
        {[['today', "📅 Today's Count"], ['week', '📊 Week Overview']].map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:'8px 18px', borderRadius:8, border:'none', fontSize:13, fontWeight:600,
            background: tab===t ? '#fff' : 'transparent',
            color: tab===t ? 'var(--ink)' : 'var(--ink3)',
            cursor:'pointer', boxShadow: tab===t ? '0 1px 4px rgba(0,0,0,.08)' : 'none',
            fontFamily:'var(--font-sans)',
          }}>{label}</button>
        ))}
      </div>

      {/* ── TODAY TAB ── */}
      {tab === 'today' && (
        <>
          {/* Banner */}
          <div style={{ background:'linear-gradient(135deg, var(--accent-dark), var(--accent))', borderRadius:14, padding:'18px 22px', marginBottom:20, color:'#fff', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
            <div>
              <div style={{ fontSize:11, opacity:.7, textTransform:'uppercase', letterSpacing:'1px', marginBottom:4 }}>Today</div>
              <div style={{ fontFamily:'var(--font-serif)', fontSize:20, fontWeight:600 }}>{dayName}</div>
              <div style={{ fontSize:12, opacity:.8, marginTop:3 }}>
                {studentCount} registered students in your hostel
              </div>
            </div>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontFamily:'var(--font-serif)', fontSize:36, fontWeight:700, lineHeight:1 }}>{totalToday}</div>
              <div style={{ fontSize:11, opacity:.75 }}>total responses received</div>
            </div>
          </div>

          {todayHeadcount.length === 0 ? (
            <EmptyState icon="📋" title="No menu set for today" sub="Add today's menu first, then students can mark attendance." />
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              {MEAL_ORDER.filter(mt => todayHeadcount.find(m => m.meal_type === mt)).map(mt => {
                const meal = todayHeadcount.find(m => m.meal_type === mt)
                if (!meal) return null

                const total    = meal.total_students
                const attPct   = total > 0 ? Math.round(meal.attending / total * 100) : 0
                const skipPct  = total > 0 ? Math.round(meal.skipping / total * 100) : 0
                const nrPct    = total > 0 ? Math.round(meal.not_responded / total * 100) : 0

                // Urgency color based on attendance %
                const urgency  = attPct < 30 ? 'var(--red)' : attPct < 60 ? 'var(--accent2)' : 'var(--accent)'

                return (
                  <div key={mt} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden' }}>
                    {/* Meal header */}
                    <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:12, background:'var(--bg)' }}>
                      <span style={{ fontSize:22 }}>{MEAL_ICON[mt]}</span>
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:700, fontSize:15 }}>{mt.slice(0,1)+mt.slice(1).toLowerCase()}</div>
                        <div style={{ fontSize:11, color:'var(--ink3)' }}>{MEAL_TIME[mt]}</div>
                      </div>
                      {/* Big count */}
                      <div style={{ textAlign:'right' }}>
                        <div style={{ fontFamily:'var(--font-serif)', fontSize:32, fontWeight:700, color:urgency, lineHeight:1 }}>{meal.attending}</div>
                        <div style={{ fontSize:11, color:'var(--ink3)' }}>confirmed</div>
                      </div>
                    </div>

                    <div style={{ padding:'16px 18px' }}>
                      {/* Dishes for this meal */}
                      {meal.dishes.length > 0 && (
                        <div style={{ marginBottom:14, display:'flex', flexWrap:'wrap', gap:6 }}>
                          {meal.dishes.map((d, i) => (
                            <span key={i} style={{ background:'var(--bg)', border:'1px solid var(--border)', borderRadius:20, padding:'4px 12px', fontSize:12, color:'var(--ink2)' }}>
                              🍽️ {d}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Visual breakdown bar */}
                      <div style={{ marginBottom:14 }}>
                        <div style={{ height:12, borderRadius:6, overflow:'hidden', display:'flex', background:'var(--bg)', gap:2 }}>
                          <div style={{ width:attPct+'%', background:'var(--accent)', borderRadius:6, transition:'width .6s' }}/>
                          <div style={{ width:skipPct+'%', background:'var(--red-light)', transition:'width .6s' }}/>
                        </div>
                        <div style={{ display:'flex', gap:16, marginTop:8, flexWrap:'wrap' }}>
                          {[
                            { label:'Attending', count:meal.attending, color:'var(--accent)' },
                            { label:'Skipping',  count:meal.skipping,  color:'var(--red)' },
                            { label:'No response', count:meal.not_responded, color:'var(--ink3)' },
                          ].map(s => (
                            <div key={s.label} style={{ display:'flex', alignItems:'center', gap:6 }}>
                              <div style={{ width:10, height:10, borderRadius:'50%', background:s.color, flexShrink:0 }}/>
                              <span style={{ fontSize:12, color:'var(--ink2)' }}><strong style={{ color:s.color }}>{s.count}</strong> {s.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Cooking suggestion */}
                      <div style={{ background: attPct < 40 ? 'var(--red-light)' : 'var(--accent-light)', borderRadius:9, padding:'10px 14px', fontSize:13 }}>
                        <span style={{ fontWeight:600, color: attPct < 40 ? 'var(--red)' : 'var(--accent)' }}>
                          {attPct < 30 ? '⚠️ Very low turnout —' : attPct < 60 ? '📉 Below average —' : '✅ Good turnout —'}
                        </span>
                        <span style={{ color:'var(--ink2)', marginLeft:4 }}>
                          {attPct < 30
                            ? `Only ${meal.attending} students confirmed. Consider reducing cooking quantity significantly.`
                            : attPct < 60
                            ? `${meal.attending} confirmed, ${meal.not_responded} haven't responded yet. Plan for ~${Math.round(meal.attending * 1.2)} portions.`
                            : `${meal.attending} confirmed. Prepare ~${Math.round(meal.attending * 1.1)} portions for buffer.`
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* ── WEEK OVERVIEW TAB ── */}
      {tab === 'week' && (
        <>
          {!stats?.stats?.length ? (
            <EmptyState icon="📊" title="No attendance data yet" sub="Students haven't marked attendance for this week." />
          ) : (
            <>
              {/* Summary grid */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10, marginBottom:20 }}>
                {[
                  { label:'Total "Attending" responses', val: stats.stats.reduce((s,x)=>s+x.attending,0), color:'var(--accent)', icon:'✅' },
                  { label:'Total "Skip" responses',     val: stats.stats.reduce((s,x)=>s+x.skipping,0),  color:'var(--red)',    icon:'❌' },
                  { label:'Avg attendance rate',        val: (() => { const t=stats.stats.filter(s=>s.total_responses>0); return t.length?Math.round(t.reduce((s,x)=>s+(x.attendance_pct||0),0)/t.length)+'%':'—' })(), color:'var(--purple)', icon:'📊' },
                  { label:'Meals with data',            val: stats.stats.filter(s=>s.total_responses>0).length, color:'var(--accent2)', icon:'🍽️' },
                ].map(k => (
                  <div key={k.label} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:10, padding:'14px 16px' }}>
                    <div style={{ fontSize:20, marginBottom:6 }}>{k.icon}</div>
                    <div style={{ fontFamily:'var(--font-serif)', fontSize:24, fontWeight:700, color:k.color }}>{k.val}</div>
                    <div style={{ fontSize:11, color:'var(--ink3)', marginTop:2, lineHeight:1.4 }}>{k.label}</div>
                  </div>
                ))}
              </div>

              {/* Per-day breakdown */}
              {DAYS.map(day => {
                const dayStats = (stats.stats || []).filter(s => s.day === day && s.total_responses > 0)
                if (!dayStats.length) return null
                return (
                  <div key={day} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:12, marginBottom:12, overflow:'hidden' }}>
                    <div style={{ padding:'12px 18px', background:'var(--bg)', borderBottom:'1px solid var(--border)', fontWeight:700, fontSize:14 }}>{day}</div>
                    <div style={{ padding:'12px 16px', display:'grid', gridTemplateColumns: isMobile ? 'repeat(2,1fr)' : 'repeat(4,1fr)', gap:10 }}>
                      {MEAL_ORDER.map(mt => {
                        const ms = dayStats.find(s => s.meal_type === mt)
                        if (!ms) return null
                        return (
                          <div key={mt} style={{ background:'var(--bg)', borderRadius:9, padding:'10px 12px', textAlign:'center' }}>
                            <div style={{ fontSize:16, marginBottom:4 }}>{MEAL_ICON[mt]}</div>
                            <div style={{ fontSize:11, color:'var(--ink3)', marginBottom:4 }}>{mt.slice(0,1)+mt.slice(1).toLowerCase()}</div>
                            <div style={{ fontFamily:'var(--font-serif)', fontSize:20, fontWeight:700, color:'var(--accent)' }}>{ms.attending}</div>
                            <div style={{ fontSize:10, color:'var(--ink3)' }}>attending</div>
                            <div style={{ fontSize:10, color:'var(--red)', marginTop:2 }}>{ms.skipping} skip</div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </>
      )}
    </Layout>
  )
}
