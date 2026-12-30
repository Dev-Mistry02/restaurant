import React, { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'

const Store = createContext(null)
const socketUrl = import.meta.env.VITE_SOCKET_URL || 'https://restaurant-backend-p6ko.onrender.com'

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'))
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light')
  const [toast, setToast] = useState('')

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('theme', theme)
  }, [theme])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(id)
  }, [toast])

  const addToCart = (product) => {
    setCart(old => {
      const found = old.find(x => x._id === product._id)
      return found ? old.map(x => x._id === product._id ? { ...x, qty: x.qty + 1 } : x) : [...old, { ...product, qty: 1 }]
    })
    setToast(`${product.name} added`)
  }
  const updateQty = (id, qty) => setCart(old => qty <= 0 ? old.filter(x => x._id !== id) : old.map(x => x._id === id ? { ...x, qty } : x))
  const socket = React.useMemo(() => io(socketUrl, { transports: ['websocket', 'polling'] }), [])
  useEffect(() => () => socket?.disconnect(), [socket])

  return <Store.Provider value={{ cart, addToCart, updateQty, clearCart: () => setCart([]), theme, setTheme, toast, notify: setToast, socket }}>
    {children}
  </Store.Provider>
}

export const useStore = () => useContext(Store)
