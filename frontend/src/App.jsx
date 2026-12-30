import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './store'
import { Home, Menu, Checkout, Confirmation, Orders } from './pages/Customer'
import { Admin } from './pages/Admin'
import { Kitchen } from './pages/Kitchen'

function AppRoutes() {
  return <Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/menu" element={<Menu/>}/>
    <Route path="/checkout" element={<Checkout/>}/>
    <Route path="/order-confirmation" element={<Confirmation/>}/>
    <Route path="/orders" element={<Orders/>}/>
    <Route path="/admin" element={<Admin/>}/>
    <Route path="/kitchen" element={<Kitchen/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>
}
export default function App(){return <StoreProvider><AppRoutes/></StoreProvider>}
