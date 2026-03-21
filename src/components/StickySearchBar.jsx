import React, { useState, useEffect } from 'react'
import SearchBar from './SearchBar'

export default function StickySearchBar({ heroRef }) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      if (!heroRef.current) return
      setIsVisible(heroRef.current.getBoundingClientRect().bottom < 0)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [heroRef])

  if (!isVisible) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-50 shadow-lg">
      <SearchBar sticky />
    </div>
  )
}
