import React from 'react'
import { Link } from 'react-router-dom'
import { formatNum, timeAgo } from '../utils/format'

const POOL_COLORS = {
  foundryusa: '#3b82f6', antpool: '#f59e0b', f2pool: '#22c55e',
  spiderpool: '#a78bfa', viabtc: '#ec4899', binancepool: '#f97316',
  'btc.com': '#14b8a6', marapool: '#06b6d4', unknown: '#6b7280',
}

function PoolIcon({ name = '', slug = '' }) {
  const color = POOL_COLORS[slug?.toLowerCase()] || POOL_COLORS[name?.toLowerCase()] || '#6b7280'
  return (
    <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
      style={{ backgroundColor: color }}>
      {name ? name[0].toUpperCase() : '?'}
    </div>
  )
}

export default function LastBlocks({ blocks = [] }) {
  return (
    <section className="bg-white">
      <div className="bg-gray-100 px-4 py-2.5">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Last blocks</span>
      </div>

      {/* Column headers */}
      <div className="flex items-center px-4 py-2 border-b border-gray-100 text-xs text-gray-400">
        <div className="w-24 flex-shrink-0">Height</div>
        <div className="flex-1">Miner</div>
        <div className="flex-shrink-0">Age</div>
      </div>

      <div className="divide-y divide-gray-100">
        {blocks.map((block) => {
          const poolName = block.extras?.pool?.name || block.pool?.name || 'Unknown'
          const poolSlug = block.extras?.pool?.slug || block.pool?.slug || 'unknown'
          return (
            <div key={block.id || block.height} className="flex items-center px-4 py-3 gap-3">
              <div className="w-24 flex-shrink-0">
                <Link to={`/block/${block.height}`} className="text-blue-400 font-semibold text-sm hover:text-blue-600">
                  {formatNum(block.height)}
                </Link>
              </div>
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <PoolIcon name={poolName} slug={poolSlug} />
                <span className="text-blue-400 text-sm truncate">{poolName}</span>
              </div>
              <div className="text-gray-400 text-xs flex-shrink-0 text-right">
                {block.timestamp ? timeAgo(block.timestamp) : '—'}
              </div>
            </div>
          )
        })}
        {blocks.length === 0 && (
          <div className="px-4 py-8 text-center text-gray-400 text-sm">Loading blocks...</div>
        )}
      </div>

      <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50">
        <button className="text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          </svg>
        </button>
        <span className="text-blue-400 text-sm flex items-center gap-1">
          Blocks list
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </section>
  )
}
