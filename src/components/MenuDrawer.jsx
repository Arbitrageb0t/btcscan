import React, { useEffect } from 'react'

const menuSections = [
  {
    title: 'Blockchain',
    items: ['Blocks', 'Statistic'],
  },
  {
    title: 'Developer',
    items: ['Developer portal', 'Blockchain API', 'Market API', 'Native API'],
  },
  {
    title: 'Tools',
    items: [
      'Address tool',
      'Address signature tool',
      'Mnemonic',
      'BIP32 calculator',
      'Transaction constructor',
      'Broadcast transaction',
      'Bitcoin gift card',
      'Encrypted paywall',
    ],
  },
  {
    title: 'Accept bitcoin',
    items: ['Payment forwarding'],
  },
  {
    title: 'Network',
    items: ['Bitcoin', 'Litecoin', 'Bitcoin testnet', 'Bitcoin testnet4'],
  },
]

export default function MenuDrawer({ isOpen, onClose }) {
  // Close on Escape key
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        style={{ background: 'rgba(0,0,0,0.5)' }}
        onClick={onClose}
      />

      {/* Drawer - slides in from right */}
      <div
        className={`fixed top-0 right-0 h-full z-50 w-72 bg-[#1a1a2e] text-white overflow-y-auto transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Close button */}
        <div className="flex justify-end p-4">
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">✕</button>
        </div>

        <div className="px-6 pb-8">
          {menuSections.map((section) => (
            <div key={section.title} className="mb-6">
              <h3 className="text-white text-xl font-semibold mb-3">{section.title}</h3>
              <ul className="space-y-2">
                {section.items.map((item) => (
                  <li key={item}>
                    <button
                      className="text-gray-400 hover:text-white text-base transition-colors text-left w-full"
                      onClick={onClose}
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
