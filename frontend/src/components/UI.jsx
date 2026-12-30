import React from 'react'
import { X, ShoppingBag, Minus, Plus, Trash2, Moon, Sun, Menu, UtensilsCrossed } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store'

export function Logo({ light = false }) {
  return <Link to="/" className={`flex items-center gap-2 ${light ? 'text-white' : 'text-ink dark:text-white'}`}>
    <span className="grid h-10 w-10 place-items-center rounded-full bg-saffron text-white"><UtensilsCrossed size={20} /></span>
    <span className="font-display text-2xl font-bold">Saffron</span>
  </Link>
}

export function Header({ onCart, cartOpen = false }) {
  const { cart, theme, setTheme } = useStore()
  const [mobile, setMobile] = React.useState(false)
  const count = cart.reduce((n, x) => n + x.qty, 0)
  return <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-cream/90 backdrop-blur-xl dark:border-stone-800 dark:bg-stone-950/90">
    <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5">
      <Logo />
      <nav className="hidden items-center gap-8 text-sm font-semibold md:flex">
        <Link to="/menu" className="hover:text-saffron">Menu</Link>
        <Link to="/orders" className="hover:text-saffron">My Orders</Link>
        <Link to="/kitchen" className="hover:text-saffron">Kitchen</Link>
        <Link to="/admin" className="hover:text-saffron">Admin</Link>
      </nav>
      <div className="flex items-center gap-2">
        <button aria-label="Toggle theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="btn btn-secondary h-11 w-11 p-0">{theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}</button>
        <button onClick={onCart} className="relative btn btn-primary h-11 w-11 p-0" aria-label="Open cart"><ShoppingBag size={19}/>{count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-xs">{count}</span>}</button>
        <button onClick={() => setMobile(!mobile)} className="btn btn-secondary h-11 w-11 p-0 md:hidden" aria-label="Menu"><Menu size={19}/></button>
      </div>
    </div>
    {mobile && <nav className="border-t border-stone-200 px-5 py-4 md:hidden dark:border-stone-800">{['menu','orders','kitchen','admin'].map(x => <Link key={x} onClick={() => setMobile(false)} to={`/${x}`} className="block py-2 capitalize">{x}</Link>)}</nav>}
  </header>
}

export function Modal({ open, onClose, title, children, wide = false }) {
  if (!open) return null
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-4 backdrop-blur-sm" onMouseDown={onClose}>
    <div onMouseDown={e => e.stopPropagation()} className={`card max-h-[92vh] w-full overflow-auto p-6 ${wide ? 'max-w-4xl' : 'max-w-lg'} animate-fade-up`}>
      <div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl font-bold">{title}</h2><button onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-stone-100 dark:hover:bg-stone-800"><X size={20}/></button></div>
      {children}
    </div>
  </div>
}

export function CartDrawer({ open, onClose }) {
  const { cart, updateQty, clearCart } = useStore()
  const navigate = useNavigate()
  const total = cart.reduce((n, x) => n + x.price * x.qty, 0)
  if (!open) return null
  return <div className="fixed inset-0 z-50 bg-black/50" onMouseDown={onClose}>
    <aside onMouseDown={e => e.stopPropagation()} className="ml-auto flex h-full w-full max-w-md flex-col bg-cream p-6 shadow-2xl dark:bg-stone-950 animate-fade-up">
      <div className="flex items-center justify-between"><h2 className="font-display text-3xl font-bold">Your basket</h2><button onClick={onClose} aria-label="Close cart"><X/></button></div>
      <div className="mt-6 flex-1 space-y-4 overflow-auto">
        {cart.length === 0 ? <div className="grid h-full place-items-center text-center"><div><ShoppingBag className="mx-auto mb-3 text-stone-400" size={42}/><p className="font-semibold">Your basket is empty</p><p className="text-sm text-stone-500">Add something delicious.</p></div></div> : cart.map(item =>
          <div key={item._id} className="flex gap-3 border-b border-stone-200 pb-4 dark:border-stone-800">
            <img src={item.image} alt="" className="h-20 w-20 rounded-xl object-cover"/>
            <div className="flex-1"><p className="font-semibold">{item.name}</p><p className="text-saffron">₹{item.price}</p><div className="mt-2 flex items-center gap-3"><button onClick={() => updateQty(item._id, item.qty-1)} className="grid h-7 w-7 place-items-center rounded-full border"><Minus size={14}/></button>{item.qty}<button onClick={() => updateQty(item._id, item.qty+1)} className="grid h-7 w-7 place-items-center rounded-full border"><Plus size={14}/></button></div></div>
            <button onClick={() => updateQty(item._id, 0)} aria-label={`Remove ${item.name}`}><Trash2 size={18}/></button>
          </div>)}
      </div>
      {cart.length > 0 && <div className="border-t pt-5 dark:border-stone-800"><div className="mb-4 flex justify-between text-lg font-bold"><span>Subtotal</span><span>₹{total}</span></div><button onClick={() => { onClose(); navigate('/checkout') }} className="btn btn-primary w-full">Checkout</button><button onClick={clearCart} className="mt-2 w-full py-2 text-sm text-stone-500">Clear basket</button></div>}
    </aside>
  </div>
}

export function Toast() {
  const { toast } = useStore()
  return toast ? <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white shadow-xl dark:bg-white dark:text-ink">{toast}</div> : null
}

export function Empty({ text }) { return <div className="grid min-h-40 place-items-center text-stone-500">{text}</div> }
