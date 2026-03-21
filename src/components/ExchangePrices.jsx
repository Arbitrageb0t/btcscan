import React from 'react'
import { exchangePrices } from '../utils/mockData'

export default function ExchangePrices() {
  const left = exchangePrices.slice(0, 3)
  const right = exchangePrices.slice(3, 6)

  return (
    <div className="border-t border-[#1e2d45] px-3 py-2">
      <div className="flex gap-2">
        {/* Left column */}
        <div className="flex-1 space-y-1">
          {left.map((ex) => (
            <div key={ex.name} className="flex items-center justify-between">
              <span className="text-gray-500 text-xs">{ex.name}</span>
              <span
                className="text-xs font-medium"
                style={{ color: ex.change >= 0 ? '#22c55e' : '#ef4444' }}
              >
                {ex.price.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
              </span>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="w-px bg-[#1e2d45]" />

        {/* Right column */}
        <div className="flex-1 space-y-1">
          {right.map((ex) => (
            <div key={ex.name} className="flex items-center justify-between">
              <span className="text-gray-500 text-xs">{ex.name}</span>
              <span
                className="text-xs font-medium"
                style={{ color: ex.change >= 0 ? '#22c55e' : '#ef4444' }}
              >
                {ex.price.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
