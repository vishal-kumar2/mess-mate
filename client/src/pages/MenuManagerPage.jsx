import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import { Spinner, EmptyState, Btn, Badge, Modal, Field, inputStyle } from '../components/ui'
import { getMyHostelMenus, createMenu, updateMenu, deleteMenu } from '../api/api'
import { useToast } from '../components/ui'
import useIsMobile from '../hooks/useIsMobile'

const DAYS       = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']
const MEAL_TYPES = ['BREAKFAST','LUNCH','SNACKS','DINNER']
const MEAL_ICON  = { BREAKFAST:'☀️', LUNCH:'🍱', SNACKS:'🍪', DINNER:'🌙' }
const MEAL_COLOR = { BREAKFAST:'orange', LUNCH:'purple', SNACKS:'green', DINNER:'grey' }

export default function MenuManagerPage() {
  const toast    = useToast()
  const isMobile = useIsMobile()
  const [menus,     setMenus]   = useState([])
  const [loading,   setLoading] = useState(true)
  const [modal,     setModal]   = useState(false)
  const [edit,      setEdit]    = useState(null)
  const [form,      setForm]    = useState({ day:'MONDAY', meal_type:'BREAKFAST', dish_name:'' })
  const [saving,    setSaving]  = useState(false)
  const [filterDay, setFD]      = useState('ALL')

  const load = () => {
    setLoading(true)
    getMyHostelMenus().then(r => setMenus(r.data.menus||[])).catch(()=>{}).finally(()=>setLoading(false))
  }
  useEffect(load, [])

  const openAdd  = () => { setForm({ day:'MONDAY', meal_type:'BREAKFAST', dish_name:'' }); setEdit(null); setModal(true) }
  const openEdit = (item) => { setForm({ day:item.day, meal_type:item.meal_type, dish_name:item.dish_name }); setEdit(item); setModal(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      edit ? await updateMenu(edit.id, form) : await createMenu(form)
      toast.show(edit ? 'Updated!' : 'Item added!', 'success')
      setModal(false); load()
    } catch (err) { toast.show(err.response?.data?.message||'Error saving','error') }
    setSaving(false)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return
    try { await deleteMenu(id); toast.show('Deleted.','success'); setMenus(p=>p.filter(m=>m.id!==id)) }
    catch { toast.show('Error deleting','error') }
  }

  const displayed = filterDay==='ALL' ? menus : menus.filter(m=>m.day===filterDay)

  return (
    <Layout title="Menu Manager" subtitle="Add and manage your hostel's weekly menu"
      actions={<Btn onClick={openAdd}>+ Add Item</Btn>}>

      {/* Day filter */}
      <div style={{ display:'flex', gap:6, overflowX:'auto', marginBottom:20, paddingBottom:2 }}>
        <button onClick={()=>setFD('ALL')} style={filterStyle('ALL',filterDay)}>All</button>
        {DAYS.map(d => (
          <button key={d} onClick={()=>setFD(d)} style={filterStyle(d,filterDay)}>
            {d.slice(0,3)} <span style={{opacity:.6,fontSize:10}}>({menus.filter(m=>m.day===d).length})</span>
          </button>
        ))}
      </div>

      {loading ? <Spinner/> : displayed.length===0 ? (
        <EmptyState icon="🥗" title="No menu items" sub="Click '+ Add Item' to get started." />
      ) : (
        DAYS.filter(d=>filterDay==='ALL'||d===filterDay).map(day => {
          const items = displayed.filter(m=>m.day===day)
          if (!items.length) return null
          return (
            <div key={day} style={{ marginBottom:20 }}>
              <div style={{ fontSize:12, fontWeight:700, color:'var(--ink2)', textTransform:'uppercase', letterSpacing:'.8px', marginBottom:10, display:'flex', gap:8, alignItems:'center' }}>
                {day}
                <span style={{ fontSize:11, background:'var(--bg)', padding:'2px 8px', borderRadius:20, color:'var(--ink3)', textTransform:'none', letterSpacing:0 }}>{items.length} items</span>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {MEAL_TYPES.flatMap(mt=>items.filter(m=>m.meal_type===mt)).map(item => (
                  <div key={item.id} style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:10, padding:'12px 14px', display:'flex', alignItems:'center', gap:12 }}>
                    <span style={{ fontSize:20, width:32, height:32, background:'var(--bg)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{MEAL_ICON[item.meal_type]}</span>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:14, fontWeight:500, marginBottom:3 }}>{item.dish_name}</div>
                      <Badge color={MEAL_COLOR[item.meal_type]}>{item.meal_type}</Badge>
                    </div>
                    <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                      <button onClick={()=>openEdit(item)} style={iconBtn}>✏️</button>
                      <button onClick={()=>handleDelete(item.id)} style={{...iconBtn,borderColor:'var(--red-light)',color:'var(--red)'}}>🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })
      )}

      {modal && (
        <Modal title={edit?'Edit Item':'Add Menu Item'} onClose={()=>setModal(false)}>
          <form onSubmit={handleSave}>
            <Field label="Day">
              <select value={form.day} onChange={e=>setForm(p=>({...p,day:e.target.value}))} style={inputStyle}>
                {DAYS.map(d=><option key={d} value={d}>{d}</option>)}
              </select>
            </Field>
            <Field label="Meal Type">
              <select value={form.meal_type} onChange={e=>setForm(p=>({...p,meal_type:e.target.value}))} style={inputStyle}>
                {MEAL_TYPES.map(m=><option key={m} value={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="Dish Name">
              <input type="text" value={form.dish_name} onChange={e=>setForm(p=>({...p,dish_name:e.target.value}))}
                placeholder="e.g. Dal Tadka with Rice" style={inputStyle} required autoFocus/>
            </Field>
            <div style={{ display:'flex', gap:10 }}>
              <Btn type="button" variant="outline" onClick={()=>setModal(false)} full>Cancel</Btn>
              <Btn type="submit" disabled={saving||!form.dish_name.trim()} full>{saving?'Saving...':edit?'Update':'Add'}</Btn>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}

const filterStyle = (val,curr) => ({
  flexShrink:0, padding:'7px 12px', borderRadius:20, fontSize:12, fontWeight:600,
  border:'1.5px solid '+(curr===val?'var(--accent)':'var(--border)'),
  background: curr===val?'var(--accent)':'#fff',
  color: curr===val?'#fff':'var(--ink2)', cursor:'pointer', fontFamily:'var(--font-sans)',
})
const iconBtn = { width:32, height:32, border:'1px solid var(--border)', borderRadius:7, background:'#fff', cursor:'pointer', fontSize:14, display:'flex', alignItems:'center', justifyContent:'center' }
