import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchToPath } from '../utils/navigate'
import MenuDrawer from './MenuDrawer'

export default function SearchBar({ sticky = false }) {
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    const path = searchToPath(query)
    if (path) {
      navigate(path)
      setQuery('')
    }
  }

  return (
    <>
      <div className={`bg-white border-b border-gray-200 ${sticky ? 'shadow-md' : ''}`}>
        <form onSubmit={handleSearch} className="flex items-center px-3 py-2 gap-2">
          <div className="w-7 h-7 rounded-full bg-[#f7931a] flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-xs">₿</span>
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search in blockchain for ..."
            className="flex-1 text-sm text-gray-600 placeholder-gray-400 bg-transparent outline-none min-w-0"
          />
          <button type="submit" className="text-gray-500 hover:text-gray-800 transition-colors flex-shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
          <button type="button" className="text-gray-500 hover:text-gray-800 transition-colors flex-shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 4v3m0 0h.01M4 4h4v4H4V4zm12 0h4v4h-4V4zM4 16h4v4H4v-4z" />
            </svg>
          </button>
          <button type="button" className="text-gray-500 hover:text-gray-800 transition-colors flex-shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="text-gray-500 hover:text-gray-800 transition-colors flex-shrink-0"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </form>
      </div>
      <MenuDrawer isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}
