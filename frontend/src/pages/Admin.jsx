import React, { useEffect, useRef, useState } from 'react'
import { LayoutDashboard, UtensilsCrossed, Tags, ClipboardList, Search, Plus, Pencil, Trash2, Upload, Moon, Sun, Menu, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useStore } from '../store'
import { Modal, Toast } from '../components/UI'

const money=n=>'₹'+Number(n||0).toLocaleString('en-IN')
export function Admin() {
  const [tab,setTab]=useState('dashboard'), [cats,setCats]=useState([]), [products,setProducts]=useState([]), [orders,setOrders]=useState([]), [stats,setStats]=useState({totalOrders:0,revenue:0,ordersByStatus:{},availableProducts:0}), [modal,setModal]=useState(null), [search,setSearch]=useState('')
  const [form,setForm]=useState({}), [busy,setBusy]=useState(false)
  const [sidebarOpen,setSidebarOpen]=useState(false)
  const [soundEnabled,setSoundEnabled]=useState(true)
  const audioContext=useRef(null)
  const playReadyAlert=()=>{
    if(!soundEnabled)return
    try {
      const AudioContext=window.AudioContext||window.webkitAudioContext
      if(!AudioContext)return
      const context=audioContext.current||new AudioContext()
      audioContext.current=context
      context.resume()
      for(let i=0;i<3;i++){
        const oscillator=context.createOscillator()
        const gain=context.createGain()
        oscillator.type='sine'
        oscillator.frequency.value=i===1?880:660
        const start=context.currentTime+i*0.22
        gain.gain.setValueAtTime(0.0001,start)
        gain.gain.exponentialRampToValueAtTime(1,start+0.03)
        gain.gain.exponentialRampToValueAtTime(0.0001,start+0.18)
        oscillator.connect(gain)
        gain.connect(context.destination)
        oscillator.start(start)
        oscillator.stop(start+0.19)
      }
    } catch {}
  }
  const {theme,setTheme,notify,socket}=useStore()
  useEffect(()=>{ load() },[])
  useEffect(()=>{
    if(!socket)return
    const onReady=o=>{
      setOrders(x=>[o,...x.filter(v=>v._id!==o._id)])
      if(o.status==='Ready') notify(`Order #${o._id.slice(-6)} is ready to serve`)
      if(o.status==='Ready') playReadyAlert()
    }
    const onUpdate=o=>{
      setOrders(x=>x.map(v=>v._id===o._id?o:v))
      if(o.status==='Ready') notify(`Order #${o._id.slice(-6)} is ready to serve`)
      if(o.status==='Ready') playReadyAlert()
    }
    socket.on('order:new',onReady)
    socket.on('order:updated',onUpdate)
    return()=>{socket.off('order:new',onReady);socket.off('order:updated',onUpdate)}
  },[socket,soundEnabled])
  useEffect(()=>{
    const unlock=()=>audioContext.current?.resume()
    window.addEventListener('pointerdown',unlock,{once:true})
    return()=>window.removeEventListener('pointerdown',unlock)
  },[])
  async function load(){
    const results=await Promise.allSettled([api('/dashboard/stats'),api('/categories'),api('/products'),api('/orders')])
    if(results[0].status==='fulfilled')setStats(results[0].value)
    if(results[1].status==='fulfilled')setCats(results[1].value)
    if(results[2].status==='fulfilled')setProducts(results[2].value)
    if(results[3].status==='fulfilled')setOrders(results[3].value)
  }
  const open=(type,data={})=>{setForm(type==='product' ? {...data, category: data.category?._id || data.category, available: data.isAvailable !== false} : data);setModal(type)}
  const save=async(e)=>{
    e.preventDefault(); setBusy(true)
    try {
      if(modal==='category'){ const data=await api(`/categories${form._id?'/'+form._id:''}`,{method:form._id?'PUT':'POST',body:JSON.stringify(form)}); setCats(x=>form._id?x.map(v=>v._id===form._id?data:v):[...x,data])}
      else {       const payload={...form, isAvailable: form.available !== false}; delete payload.available;
      const data=await api(`/products${form._id?'/'+form._id:''}`,{method:form._id?'PUT':'POST',body:JSON.stringify(payload)}); setProducts(x=>form._id?x.map(v=>v._id===form._id?data:v):[...x,data])}
      setModal(null);notify('Saved successfully')
    } catch(err){notify(err.message)} finally{setBusy(false)}
  }
  const remove=async(type,id)=>{if(!confirm('Delete this item?'))return;try{await api(`/${type==='category'?'categories':'products'}/${id}`,{method:'DELETE'});type==='category'?setCats(x=>x.filter(v=>v._id!==id)):setProducts(x=>x.filter(v=>v._id!==id));notify('Deleted')}catch(err){notify(err.message)}}
  const toggle=async(p)=>{try{  const data=await api('/products/'+p._id,{method:'PUT',body:JSON.stringify({...p,isAvailable:!p.isAvailable})});setProducts(x=>x.map(v=>v._id===p._id?data:v));notify(data.isAvailable?'Product available':'Product unavailable')}catch(err){notify(err.message)}}
  const upload=async(e)=>{const file=e.target.files[0];if(!file)return;const fd=new FormData();fd.append('image',file);try{const data=await api('/upload',{method:'POST',body:fd});setForm({...form,image:data.url||data.image})}catch(err){notify(err.message)}}
  const status=async(o,s)=>{try{
    const rejectionReason=s==='Rejected'?window.prompt('Reason for rejecting this order','Out of stock'):undefined
    if(s==='Rejected'&&!rejectionReason)return
    const data=await api(`/orders/${o._id}/status`,{method:'PATCH',body:JSON.stringify({status:s,rejectionReason})});
    setOrders(x=>x.map(v=>v._id===o._id?data:v));notify(`Order ${s.toLowerCase()}`)
  }catch(err){notify(err.message)}}
  const nav=[['dashboard',LayoutDashboard,'Overview'],['categories',Tags,'Categories'],['products',UtensilsCrossed,'Products'],['orders',ClipboardList,'Orders']]
  return <div className="min-h-screen bg-stone-50 text-ink dark:bg-stone-950 dark:text-stone-100">
  {sidebarOpen && <button aria-label="Close navigation" onClick={()=>setSidebarOpen(false)} className="fixed inset-0 z-40 bg-black/50 lg:hidden"/>}
  <aside className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-stone-200 bg-white p-5 transition-transform duration-300 dark:border-stone-800 dark:bg-stone-900 lg:z-30 ${sidebarOpen?'translate-x-0':'-translate-x-full lg:translate-x-0'}`}>
    <div className="flex items-center justify-between"><Link to="/" className="flex items-center gap-2 font-display text-2xl font-bold"><span className="grid h-9 w-9 place-items-center rounded-full bg-saffron text-white"><UtensilsCrossed size={18}/></span>Saffron</Link><button onClick={()=>setSidebarOpen(false)} aria-label="Close sidebar" className="rounded-lg p-2 hover:bg-stone-100 lg:hidden dark:hover:bg-stone-800"><X size={20}/></button></div>
    <p className="mt-8 text-xs font-bold uppercase tracking-widest text-stone-400">Management</p><nav className="mt-3 space-y-1">{nav.map(([id,Icon,label])=><button key={id} onClick={()=>{setTab(id);setSidebarOpen(false)}} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${tab===id?'bg-saffron text-white':'hover:bg-stone-100 dark:hover:bg-stone-800'}`}><Icon size={18}/>{label}</button>)}</nav><div className="absolute bottom-5 left-5 right-5"><button onClick={()=>setSoundEnabled(!soundEnabled)} className="btn btn-secondary mb-2 w-full">{soundEnabled?'Ready alert on':'Ready alert muted'}</button><button onClick={()=>setTheme(theme==='light'?'dark':'light')} className="btn btn-secondary mb-2 w-full">{theme==='light'?<Moon size={16}/>:<Sun size={16}/>} Theme</button></div>
  </aside>
  <main className="lg:ml-64"><header className="flex h-20 items-center justify-between border-b border-stone-200 bg-white px-5 lg:px-8 dark:border-stone-800 dark:bg-stone-900"><div className="flex items-center gap-3"><button onClick={()=>setSidebarOpen(true)} aria-label="Open navigation" className="btn btn-secondary h-10 w-10 p-0 lg:hidden"><Menu size={19}/></button><div><h1 className="font-display text-2xl font-bold capitalize">{tab}</h1><p className="text-xs text-stone-500">Restaurant management</p></div></div><div className="hidden items-center gap-3 sm:flex"><span className="h-10 w-10 rounded-full bg-gradient-to-br from-amber-300 to-saffron"/></div></header>
  <div className="p-5 lg:p-8">{tab==='dashboard'&&<><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{[['Total orders',stats.totalOrders||0,'text-saffron'],['Revenue',money(stats.revenue),'text-green-600'],['Pending',stats.ordersByStatus?.Pending||0,'text-amber-600'],['Menu items',stats.availableProducts||0,'text-blue-600']].map(([label,val,color])=><div key={label} className="card p-5"><p className="text-sm text-stone-500">{label}</p><p className={`mt-2 text-3xl font-bold ${color}`}>{val}</p></div>)}</div><div className="card mt-6 p-6"><h2 className="text-xl font-bold">Recent orders</h2><div className="mt-5 space-y-3">{orders.slice(0,5).map(o=><div key={o._id} className="flex items-center justify-between border-b pb-3 dark:border-stone-800"><div><b>#{o._id.slice(-6)}</b>  <p className="text-sm text-stone-500">{o.customerName||'Guest'} · {o.items?.length||0} items</p></div><div className="text-right">  <p className="font-bold">{money(o.totalAmount)}</p><span className="text-xs text-amber-600">{o.status}</span></div></div>)}</div>{orders.length===0&&<p className="py-8 text-center text-stone-500">No recent orders</p>}</div></>}
  {tab==='categories'&&<><div className="mb-5 flex justify-between"><h2 className="text-xl font-bold">Menu categories</h2><button onClick={()=>open('category',{emoji:'🍽️'})} className="btn btn-primary"><Plus size={17}/>Add category</button></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cats.map(c=><div key={c._id} className="card p-5"><div className="text-3xl">{c.emoji||'🍽️'}</div><h3 className="mt-3 text-lg font-bold">{c.name}</h3><div className="mt-4 flex gap-2"><button onClick={()=>open('category',c)} className="btn btn-secondary flex-1"><Pencil size={15}/>Edit</button><button onClick={()=>remove('category',c._id)} className="btn border border-red-200 text-red-600"><Trash2 size={15}/></button></div></div>)}</div></>}
  {tab==='products'&&<><div className="mb-5 flex flex-wrap justify-between gap-3"><h2 className="text-xl font-bold">Menu products</h2><button onClick={()=>open('product',{available:true,category:cats[0]?._id})} className="btn btn-primary"><Plus size={17}/>Add product</button></div><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{products.map(p=><div key={p._id} className="card overflow-hidden"><img src={p.image} alt={p.name} className="h-44 w-full object-cover"/><div className="p-5"><div className="flex justify-between"><h3 className="font-bold">{p.name}</h3><b className="text-saffron">{money(p.price)}</b></div><p className="mt-2 line-clamp-2 text-sm text-stone-500">{p.description}</p><div className="mt-4 flex items-center justify-between">  <button onClick={()=>toggle(p)} className={`rounded-full px-3 py-1 text-xs font-bold ${p.isAvailable!==false?'bg-green-100 text-green-700':'bg-stone-200 text-stone-600'}`}>{p.isAvailable!==false?'Available':'Unavailable'}</button><div className="flex gap-1"><button onClick={()=>open('product',p)} aria-label="Edit" className="btn btn-secondary h-9 w-9 p-0"><Pencil size={15}/></button><button onClick={()=>remove('product',p._id)} aria-label="Delete" className="btn border border-red-200 h-9 w-9 p-0 text-red-600"><Trash2 size={15}/></button></div></div></div></div>)}</div></>}
  {tab==='orders'&&<><div className="mb-5 flex gap-3"><div className="relative flex-1"><Search className="absolute left-3 top-3 text-stone-400" size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search orders..." className="field pl-10"/></div></div><div className="card overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b bg-stone-50 dark:border-stone-800 dark:bg-stone-900"><tr>{['Order','Customer','Items','Total','Status','Actions'].map(x=><th key={x} className="p-4">{x}</th>)}</tr></thead><tbody>{orders.filter(o=>JSON.stringify(o).toLowerCase().includes(search.toLowerCase())).map(o=><tr key={o._id} className="border-b dark:border-stone-800"><td className="p-4 font-bold">#{o._id.slice(-6)}</td>  <td className="p-4">{o.customerName||'Guest'}<br/><span className="text-xs text-stone-500">{o.customerPhone}</span></td><td className="p-4">{o.items?.length||0}</td>  <td className="p-4 font-bold">{money(o.totalAmount)}</td><td className="p-4"><span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-amber-700">{o.status}</span></td><td className="p-4"><div className="flex gap-1">  <button onClick={()=>status(o,'Accepted')} className="btn btn-secondary py-1 text-xs">Accept</button><button onClick={()=>status(o,'Rejected')} className="btn border border-red-200 py-1 text-xs text-red-600">Reject</button><select onChange={e=>status(o,e.target.value)} defaultValue="" className="field max-w-28 py-1 text-xs">  <option value="" disabled>Update</option>{['Preparing','Ready','Completed'].map(s=><option key={s}>{s}</option>)}</select></div></td></tr>)}</tbody></table>{orders.length===0&&<p className="p-10 text-center text-stone-500">No orders found</p>}</div></>}</div></main>
  <Modal open={!!modal} onClose={()=>setModal(null)} title={modal==='category'?`${form._id?'Edit':'Add'} category`:`${form._id?'Edit':'Add'} product`}>
    <form onSubmit={save} className="space-y-4">{modal==='category'?<><label className="block text-sm font-semibold">Emoji<input value={form.emoji||''} onChange={e=>setForm({...form,emoji:e.target.value})} className="field mt-1"/></label><label className="block text-sm font-semibold">Name<input required value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})} className="field mt-1"/></label></>:<>    <label className="block text-sm font-semibold">Name<input required value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})} className="field mt-1"/></label><div className="grid grid-cols-2 gap-3"><label className="text-sm font-semibold">Price<input required type="number" value={form.price||''} onChange={e=>setForm({...form,price:+e.target.value})} className="field mt-1"/></label><label className="text-sm font-semibold">Category<select value={form.category||''} onChange={e=>setForm({...form,category:e.target.value})} className="field mt-1">{cats.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select></label></div><label className="block text-sm font-semibold">Description<textarea value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})} className="field mt-1"/></label><label className="block text-sm font-semibold">Image URL<input value={form.image||''} onChange={e=>setForm({...form,image:e.target.value})} className="field mt-1"/></label><label className="btn btn-secondary w-full cursor-pointer"><Upload size={17}/>Upload image<input type="file" accept="image/*" onChange={upload} className="hidden"/></label><label className="flex items-center gap-2"><input type="checkbox" checked={form.available!==false} onChange={e=>setForm({...form,available:e.target.checked})}/> Available</label></>}<button disabled={busy} className="btn btn-primary w-full">{busy?'Saving...':'Save changes'}</button></form>
  </Modal><Toast/>
  </div>
}
