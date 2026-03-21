import React from 'react'
import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import TxPage from './pages/TxPage'
import BlockPage from './pages/BlockPage'
import AddressPage from './pages/AddressPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/tx/:txid" element={<TxPage />} />
      <Route path="/block/:blockId" element={<BlockPage />} />
      <Route path="/address/:address" element={<AddressPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  )
}
