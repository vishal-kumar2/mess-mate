import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Card, CardTitle, Spinner, EmptyState } from '../components/ui'
import { getAllHostels, getHostelAttendance } from '../api/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'
import useIsMobile from '../hooks/useIsMobile'

const DAYS  = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']
const MEALS = ['BREAKFAST','LUNCH','SNACKS','DINNER']
const MEAL_COLORS = { BREAKFAST:'#F4A261', LUNCH:'#457B9D', SNACKS:'#2D6A4F', DINNER:'#6B48FF' }

export default function AttendanceChartPage() {
  const isMobile   = useIsMobile()
  const [hostels,  setHostels]  = useState([])
  const [selH,     setSelH]     = useState('')
  const [stats,    setStats]    = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [viewMode, setViewMode] = useState('day')  // 'day' | 'meal'

  useEffect(() => {
    getAllHostels().then(r => { const list = r.data.hostels||[]; setHostels(list); if(list[0]) setSelH(String(list[0].id)) }).catch(()=>{})
  }, [])

  useEffect(() => {
    if (!selH) return
    setLoading(true)
    getHostelAttendance(Number(selH))
      .then(r => setStats(r.data))
      .catch(()=>setStats(null))
      .finally(()=>setLoading(false))
  }, [selH])

  const buildDayChart = () => {
    if (!stats?.stats) return []
    return DAYS.map(day => {
      const dayStats = stats.stats.filter(s => s.day === day)
      const total    = dayStats.reduce((s, x) => s + x.attending + x.skipping, 0)
      const attending = dayStats.reduce((s, x) => s + x.attending, 0)
      const pct = total > 0 ? Math.round(attending / total * 100) : 0
      return { day: day.slice(0,3), attending, skipping: dayStats.reduce((s,x)=>s+x.skipping,0), pct, total }
    }).filter(d => d.total > 0)
  }

  const buildMealChart = () => {
    if (!stats?.stats) return []
    return MEALS.map(mt => {
      const mealStats = stats.stats.filter(s => s.meal_type === mt)
      const attending = mealStats.reduce((s,x)=>s+x.attending,0)
      const skipping  = mealStats.reduce((s,x)=>s+x.skipping,0)
      const total     = attending + skipping
      const pct = total > 0 ? Math.round(attending/total*100) : 0
      return { meal: mt.slice(0,1)+mt.slice(1).toLowerCase(), attending, skipping, pct }
    }).filter(d => d.attending + d.skipping > 0)
  }

  const chartData  = viewMode === 'day' ? buildDayChart() : buildMealChart()
  const labelKey   = viewMode === 'day' ? 'day' : 'meal'

  const totalAttending = stats?.stats?.reduce((s,x)=>s+x.attending,0) || 0
  const totalSkipping  = stats?.stats?.reduce((s,x)=>s+x.skipping,0) || 0
  const totalResponses = totalAttending + totalSkipping
  const overallPct     = totalResponses > 0 ? Math.round(totalAttending/totalResponses*100) : 0

  const wasteReduced = totalSkipping  // meals where someone said they'd skip

  return (
    <Layout title="Food Wastage Reduction" subtitle="Meal attendance RSVP data by hostel">
      {/* Hostel selector */}
      <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:12, padding:'16px 20px', marginBottom:20 }}>
        <div style={{ fontSize:13, fontWeight:600, color:'var(--ink2)', marginBottom:10 }}>Select Hostel</div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          {hostels.map(h => (
            <button key={h.id} onClick={()=>setSelH(String(h.id))} style={{
              padding:'8px 16px', borderRadius:20, fontSize:13, fontWeight:600,
              border:'1.5px solid '+(selH===String(h.id)?'var(--accent)':'var(--border)'),
              background:selH===String(h.id)?'var(--accent)':'#fff',
              color:selH===String(h.id)?'#fff':'var(--ink2)', cursor:'pointer',
            }}>{h.name}</button>
          ))}
        </div>
      </div>

      {loading ? <Spinner/> : !stats ? (
        <EmptyState icon="📊" title="No data yet" sub="Students haven't marked attendance for this hostel." />
      ) : (
        <>
          {/* KPI cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12, marginBottom:20 }}>
            {[
              { label:'Attendance Rate', val:`${overallPct}%`, icon:'✅', color:'var(--accent)', sub:'of responses' },
              { label:'Meals Saved', val:totalSkipping, icon:'🌿', color:'var(--accent2)', sub:'skip responses' },
              { label:'Total Responses', val:totalResponses, icon:'📊', color:'var(--purple)', sub:'across all days' },
              { label:'Students', val:stats.student_count, icon:'👥', color:'var(--ink2)', sub:`of ${stats.hostel_capacity} capacity` },
            ].map(k => (
              <div key={k.label} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'14px 16px' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                  <span style={{ fontSize:10, color:'var(--ink3)', fontWeight:500, textTransform:'uppercase', letterSpacing:'.6px' }}>{k.label}</span>
                  <span style={{ fontSize:18 }}>{k.icon}</span>
                </div>
                <div style={{ fontFamily:'var(--font-serif)', fontSize:26, fontWeight:700, color:k.color }}>{k.val}</div>
                <div style={{ fontSize:11, color:'var(--ink3)', marginTop:2 }}>{k.sub}</div>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'20px', marginBottom:20 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, flexWrap:'wrap', gap:10 }}>
              <div style={{ fontFamily:'var(--font-serif)', fontSize:18, fontWeight:600 }}>Attendance Breakdown</div>
              <div style={{ display:'flex', gap:6 }}>
                {['day','meal'].map(m => (
                  <button key={m} onClick={()=>setViewMode(m)} style={{
                    padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:600, cursor:'pointer',
                    border:'1.5px solid '+(viewMode===m?'var(--accent)':'var(--border)'),
                    background:viewMode===m?'var(--accent)':'#fff',
                    color:viewMode===m?'#fff':'var(--ink2)',
                  }}>By {m==='day'?'Day':'Meal'}</button>
                ))}
              </div>
            </div>

            {chartData.length === 0 ? (
              <EmptyState icon="📊" title="No RSVP data" sub="Students haven't marked this view yet." />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} margin={{ top:5, right:10, left:-20, bottom:5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,.04)" />
                  <XAxis dataKey={labelKey} tick={{ fontSize:11, fill:'#9A9A94' }} tickLine={false} />
                  <YAxis tick={{ fontSize:11, fill:'#9A9A94' }} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius:10, border:'1px solid var(--border)', fontSize:12 }} />
                  <Legend wrapperStyle={{ fontSize:12 }} />
                  <Bar dataKey="attending" name="Attending" fill="var(--accent)" radius={[4,4,0,0]} />
                  <Bar dataKey="skipping"  name="Skipping"  fill="var(--red)"    radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Detailed table */}
          <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)', overflow:'hidden' }}>
            <div style={{ padding:'14px 20px', borderBottom:'1px solid var(--border)', fontSize:13, fontWeight:600, color:'var(--ink2)' }}>Detailed Breakdown</div>
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                <thead>
                  <tr>
                    {['Day','Meal','Attending','Skipping','Response %'].map(h => (
                      <th key={h} style={{ padding:'10px 16px', textAlign:'left', fontSize:11, fontWeight:600, color:'var(--ink3)', textTransform:'uppercase', letterSpacing:'.6px', borderBottom:'1px solid var(--border)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(stats.stats||[]).filter(s=>s.attending+s.skipping>0).map((s,i) => (
                    <tr key={i}>
                      <td style={{ padding:'11px 16px', borderBottom:'1px solid var(--bg)' }}>{s.day}</td>
                      <td style={{ padding:'11px 16px', borderBottom:'1px solid var(--bg)' }}>{s.meal_type}</td>
                      <td style={{ padding:'11px 16px', borderBottom:'1px solid var(--bg)', color:'var(--accent)', fontWeight:600 }}>{s.attending}</td>
                      <td style={{ padding:'11px 16px', borderBottom:'1px solid var(--bg)', color:'var(--red)', fontWeight:600 }}>{s.skipping}</td>
                      <td style={{ padding:'11px 16px', borderBottom:'1px solid var(--bg)' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ flex:1, height:6, background:'var(--bg)', borderRadius:3, overflow:'hidden', maxWidth:80 }}>
                            <div style={{ height:'100%', width:(s.attendance_pct||0)+'%', background:'var(--accent)', borderRadius:3 }}/>
                          </div>
                          <span style={{ fontSize:12, fontWeight:600, color:'var(--accent)' }}>{s.attendance_pct||0}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}
