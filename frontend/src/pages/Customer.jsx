import React, { useEffect, useMemo, useState } from 'react'
import { Search, ArrowRight, Clock3, Star, Plus, CheckCircle2, MapPin, Phone, User, Bike, PackageCheck } from 'lucide-react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { api } from '../api'
import { useStore } from '../store'
import { Header, CartDrawer, Modal, Toast, Empty } from '../components/UI'

export function CustomerShell({ children }) {
  const [cartOpen, setCartOpen] = useState(false)
  return <div className="min-h-screen text-ink dark:text-stone-100"><Header onCart={() => setCartOpen(true)} /><main>{children}</main><CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} /><Toast /></div>
}

export function Home() {
  const [products, setProducts] = useState([])
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [categories, setCategories] = useState([])
  const { addToCart } = useStore()
  const [loadError,setLoadError]=useState('')
  useEffect(() => {
    Promise.all([api('/categories'), api('/products')])
      .then(([c,p]) => { setCategories(c); setProducts(p); setLoadError('') })
      .catch(error => { setCategories([]); setProducts([]); setLoadError(error.message || 'Unable to load menu') })
  }, [])
  const filtered = useMemo(() => products.filter(p => (category === 'All' || p.category === category || p.category?._id === category || p.category?.name === category) && `${p.name} ${p.description || ''}`.toLowerCase().includes(search.toLowerCase()) && p.isAvailable !== false), [products, category, search])
  return <CustomerShell><section className="relative overflow-hidden bg-ink text-white">
    <div className="absolute inset-0 opacity-30" style={{backgroundImage:'url(https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=85)',backgroundSize:'cover',backgroundPosition:'center'}}/>
    <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent"/>
    <div className="relative mx-auto max-w-7xl px-5 py-20 md:py-28"><div className="max-w-2xl animate-fade-up"><span className="mb-5 inline-block rounded-full bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">Crafted with fire & soul</span><h1 className="font-display text-5xl font-bold leading-tight md:text-7xl">A taste worth<br/><span className="text-saffron">coming back for.</span></h1><p className="mt-6 max-w-lg text-lg text-stone-300">Premium ingredients, bold flavors and memorable moments — delivered from our kitchen to your door.</p><div className="mt-8 flex flex-wrap gap-3"><Link to="/menu" className="btn btn-primary">Explore menu <ArrowRight size={18}/></Link><a href="#story" className="btn border border-white/30 bg-white/10">Our story</a></div></div></div>
  </section>
  <section id="menu" className="mx-auto max-w-7xl px-5 py-16"><div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="font-semibold text-saffron">Made fresh daily</p><h2 className="font-display text-4xl font-bold">Our favorites</h2></div><div className="relative w-full md:w-80"><Search className="absolute left-3 top-3 text-stone-400" size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search dishes..." className="field pl-10"/></div></div>
    <div className="mb-8 flex gap-2 overflow-auto pb-2 scrollbar-hide">{['All',...categories].map(c => { const name=typeof c==='string'?c:c.name; return <button key={name} onClick={()=>setCategory(name)} className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold ${category===name?'bg-saffron text-white':'border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-900'}`}>{typeof c==='string'?name:`${c.emoji||''} ${name}`}</button>})}</div>
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(p=><article key={p._id} className="card group overflow-hidden"><button onClick={()=>setSelected(p)} className="block w-full"><div className="relative h-56 overflow-hidden"><img src={p.image} alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/><span className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ink"><Star size={13} fill="#f59e0b" className="text-amber-500"/>{p.rating||4.8}</span></div></button><div className="p-5"><div className="flex items-start justify-between gap-3"><button onClick={()=>setSelected(p)} className="text-left"><h3 className="font-display text-xl font-bold">{p.name}</h3></button><span className="font-bold text-saffron">₹{p.price}</span></div><p className="mt-2 line-clamp-2 text-sm text-stone-500">{p.description}</p><div className="mt-5 flex items-center justify-between"><span className="flex items-center gap-1 text-xs text-stone-500"><Clock3 size={14}/>{p.time||'25 min'}</span><button onClick={()=>addToCart(p)} className="btn btn-primary h-10 px-3"><Plus size={16}/> Add</button></div></div></article>)}</div>
    {filtered.length===0 && <Empty text={loadError || 'No dishes match your search.'}/>}
  </section>
  <section id="story" className="bg-stone-100 px-5 py-16 dark:bg-stone-900"><div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:items-center"><img src="https://images.unsplash.com/photo-1559329007-40df8a9345d8?auto=format&fit=crop&w=1000&q=80" alt="Restaurant interior" className="h-80 w-full rounded-3xl object-cover"/><div><p className="font-semibold text-saffron">The Saffron experience</p><h2 className="mt-2 font-display text-4xl font-bold">Good food, great company.</h2><p className="mt-5 text-stone-600 dark:text-stone-300">We pair time-honored techniques with seasonal ingredients to create dishes that feel both familiar and surprising.</p></div></div></section>
  <Modal open={!!selected} onClose={()=>setSelected(null)} title={selected?.name||''}>{selected && <><img src={selected.image} alt={selected.name} className="h-64 w-full rounded-2xl object-cover"/><p className="mt-5 text-stone-600 dark:text-stone-300">{selected.description}</p><div className="mt-6 flex items-center justify-between"><span className="text-2xl font-bold text-saffron">₹{selected.price}</span><button onClick={()=>{addToCart(selected);setSelected(null)}} className="btn btn-primary"><Plus size={18}/> Add to basket</button></div></>}</Modal>
  </CustomerShell>
}

export function Menu() { return <Home/> }

export function Checkout() {
  const { cart, clearCart, notify } = useStore()
  const navigate = useNavigate()
  const [loading,setLoading]=useState(false)
  const [form,setForm]=useState({name:'',phone:'',tableNumber:''})
  const total=cart.reduce((n,x)=>n+x.price*x.qty,0)
  const submit=async(e)=>{
    e.preventDefault(); if(!cart.length)return notify('Add items before checkout')
    setLoading(true)
    try {
      const order=await api('/orders',{method:'POST',body:JSON.stringify({items:cart.map(x=>({product:x._id,quantity:x.qty})),customerName:form.name,customerPhone:form.phone,tableNumber:Number(form.tableNumber),paymentMethod:'COD'})})
      clearCart(); navigate('/order-confirmation',{state:{order:order.order||order}})
    } catch (error) { notify(error.message || 'Could not place order. Please try again.') }
    finally { setLoading(false) }
  }
  return <CustomerShell><div className="mx-auto max-w-6xl px-5 py-12"><Link to="/menu" className="text-sm text-saffron">← Back to menu</Link><h1 className="mt-3 font-display text-4xl font-bold">Checkout</h1><form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]"><div className="card p-6"><h2 className="mb-5 text-xl font-bold">Table details</h2><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="field mt-1"/></label><label className="text-sm font-semibold">Phone number<input required type="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className="field mt-1"/></label><label className="sm:col-span-2 text-sm font-semibold">Table number<input required type="number" min="1" value={form.tableNumber} onChange={e=>setForm({...form,tableNumber:e.target.value})} placeholder="Enter your table number" className="field mt-1"/></label></div></div><aside className="card h-fit p-6"><h2 className="text-xl font-bold">Order summary</h2><div className="my-5 space-y-3">{cart.map(x=><div key={x._id} className="flex justify-between text-sm"><span>{x.qty} × {x.name}</span><span>₹{x.price*x.qty}</span></div>)}</div><div className="border-t pt-4 dark:border-stone-800"><div className="mt-4 flex justify-between text-xl font-bold"><span>Total</span><span className="text-saffron">₹{total}</span></div></div>  <div className="mt-5 rounded-xl bg-amber-50 p-3 text-sm dark:bg-amber-950/30">Payment: Pay at counter</div><button disabled={loading||!cart.length} className="btn btn-primary mt-5 w-full">{loading?'Placing order...':'Place order'}</button></aside></form></div></CustomerShell>
}

export function Confirmation() {
  const location=useLocation()
  const { socket }=useStore()
  const [order,setOrder]=useState(location.state?.order||null)
  useEffect(()=>{ if(!socket||!order?._id)return; socket.emit('order:join',order._id); const handler=u=>setOrder(u); socket.on('order:updated',handler); return()=>socket.off('order:updated',handler)},[socket,order?._id])
  const steps=['Pending','Accepted','Preparing','Ready','Completed']
  const current=Math.max(0,steps.findIndex(x=>x===order?.status))
  return <CustomerShell><div className="mx-auto max-w-2xl px-5 py-16 text-center"><CheckCircle2 size={72} className="mx-auto text-green-500"/><h1 className="mt-5 font-display text-4xl font-bold">Order confirmed!</h1><p className="mt-3 text-stone-500">Your kitchen has received the order.</p><div className="card mt-8 p-6 text-left"><p className="text-sm text-stone-500">Order #{order?._id?.slice(-6)||'SAF001'}</p><div className="mt-6 flex justify-between">{steps.map((s,i)=><div key={s} className="flex flex-col items-center"><span className={`grid h-9 w-9 place-items-center rounded-full ${i<=current?'bg-saffron text-white':'bg-stone-200 text-stone-500 dark:bg-stone-800'}`}>{i<current?'✓':i+1}</span><span className="mt-2 text-xs">{s}</span></div>)}</div></div><Link to="/orders" className="btn btn-primary mt-6">Track & view orders</Link></div></CustomerShell>
}

export function Orders() {
  const [orders,setOrders]=useState([])
  const [loading,setLoading]=useState(true)
  const { socket }=useStore()
  useEffect(()=>{
    api('/orders').then(setOrders).catch(()=>setOrders([])).finally(()=>setLoading(false))
  },[])
  useEffect(()=>{
    if(!socket)return
    const update=o=>setOrders(previous=>{
      const exists=previous.some(order=>order._id===o._id)
      return exists
        ? previous.map(order=>order._id===o._id?o:order)
        : [o,...previous]
    })
    socket.on('order:updated',update)
    return()=>socket.off('order:updated',update)
  },[socket])
  return <CustomerShell><div className="mx-auto max-w-5xl px-5 py-12"><h1 className="font-display text-4xl font-bold">Order history</h1>{loading?<p className="mt-8 text-stone-500">Loading orders...</p>:orders.length===0?<div className="card mt-8 p-10 text-center"><PackageCheck className="mx-auto text-stone-400" size={45}/><h2 className="mt-4 text-xl font-bold">No orders yet</h2><Link to="/menu" className="btn btn-primary mt-5">Browse menu</Link></div>:<div className="mt-8 space-y-4">{orders.map(o=><div key={o._id} className="card p-5"><div className="flex justify-between"><div><p className="font-bold">Order #{o._id.slice(-6)}</p><p className="text-sm text-stone-500">{new Date(o.createdAt||Date.now()).toLocaleDateString()}</p></div><span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700 dark:bg-amber-950">{o.status}</span></div>  <div className="mt-4 flex justify-between border-t pt-4 dark:border-stone-800"><span>{o.items?.length||0} items</span><b>₹{o.totalAmount}</b></div></div>)}</div>}</div></CustomerShell>
}
