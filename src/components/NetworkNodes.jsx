import React from 'react'
import { formatNum } from '../utils/format'

// Simple SVG globe visualization
function GlobeVisualization() {
  return (
    <div className="flex items-center justify-center py-4">
      <div className="relative w-40 h-40">
        {/* Outer circle - globe */}
        <svg viewBox="0 0 160 160" className="w-full h-full">
          {/* Globe background */}
          <circle cx="80" cy="80" r="72" fill="#0d1421" stroke="#1e3a5f" strokeWidth="1.5" />

          {/* Latitude lines */}
          {[-40, -20, 0, 20, 40].map((lat, i) => {
            const y = 80 - (lat / 90) * 68
            const halfWidth = Math.sqrt(Math.max(0, 72 * 72 - (y - 80) * (y - 80)))
            return (
              <ellipse
                key={i}
                cx="80"
                cy={y}
                rx={halfWidth}
                ry={halfWidth * 0.3}
                fill="none"
                stroke="#1e3a5f"
                strokeWidth="0.8"
              />
            )
          })}

          {/* Longitude lines */}
          {[0, 30, 60, 90, 120, 150].map((lng, i) => (
            <ellipse
              key={i}
              cx="80"
              cy="80"
              rx={Math.abs(Math.cos((lng * Math.PI) / 180)) * 72}
              ry="72"
              fill="none"
              stroke="#1e3a5f"
              strokeWidth="0.8"
            />
          ))}

          {/* Node dots scattered around the globe */}
          {[
            [80, 55], [65, 70], [95, 65], [72, 85], [100, 80],
            [58, 60], [110, 55], [78, 95], [88, 48], [68, 100],
            [102, 92], [55, 80], [115, 72], [85, 108], [62, 95],
            [108, 65], [75, 108], [92, 115], [50, 70], [120, 85],
            [70, 60], [90, 70], [60, 90], [100, 100], [80, 40],
          ].map(([x, y], i) => {
            const dx = x - 80, dy = y - 80
            const dist = Math.sqrt(dx * dx + dy * dy)
            if (dist > 70) return null
            const color = ['#22c55e', '#3b82f6', '#f59e0b', '#a78bfa', '#ec4899'][i % 5]
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="2.5"
                fill={color}
                opacity="0.9"
              />
            )
          })}
        </svg>
      </div>
    </div>
  )
}

export default function NetworkNodes({ nodes }) {
  const countries = nodes?.countries || []

  return (
    <section className="bg-white">
      {/* Section header */}
      <div className="bg-gray-100 px-4 py-2.5">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Last hour network nodes
        </span>
      </div>

      {/* Two columns */}
      <div className="flex border-b border-gray-100">
        <div className="flex-1 px-4 py-4 border-r border-gray-100">
          <div className="text-2xl font-bold text-gray-900">
            {formatNum(nodes?.discovered || 16842)}
          </div>
          <div className="text-gray-400 text-xs mt-1 uppercase tracking-wide">Nodes discovered</div>
        </div>
        <div className="flex-1 px-4 py-4">
          <div className="text-xl font-bold text-gray-900">{countries.length || 8}</div>
          <div className="text-gray-400 text-xs mt-1 uppercase tracking-wide">Top countries</div>
        </div>
      </div>

      {/* Globe visualization */}
      <GlobeVisualization />

      {/* Country list */}
      <div className="px-4 pb-4">
        <div className="space-y-2">
          {countries.slice(0, 6).map((country, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-lg w-6 flex-shrink-0 text-center">
                {countryFlag(country.code)}
              </span>
              <span className="text-sm text-gray-600 flex-1">{country.name}</span>
              <div className="flex items-center gap-2">
                <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-400 rounded-full"
                    style={{ width: `${country.pct}%` }}
                  />
                </div>
                <span className="text-xs text-gray-500 w-10 text-right">{country.pct}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Link */}
      <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 flex justify-end">
        <a href="#" className="text-blue-400 text-sm hover:text-blue-500 flex items-center gap-1">
          Complete node list
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </a>
      </div>
    </section>
  )
}

function countryFlag(code) {
  if (!code) return '🌍'
  const flags = {
    US: '🇺🇸', DE: '🇩🇪', FR: '🇫🇷', NL: '🇳🇱',
    GB: '🇬🇧', CN: '🇨🇳', CA: '🇨🇦', RU: '🇷🇺',
    JP: '🇯🇵', AU: '🇦🇺', BR: '🇧🇷', SG: '🇸🇬',
  }
  return flags[code] || '🌍'
}
