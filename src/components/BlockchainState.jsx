import React from 'react'
import { formatNum, formatBytes } from '../utils/format'

export default function BlockchainState({ stats }) {
  const dist = stats?.distribution || []

  return (
    <section className="bg-white">
      {/* Section header */}
      <div className="bg-gray-100 px-4 py-2.5">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Blockchain state</span>
      </div>

      {/* Two columns: Blocks | Transactions */}
      <div className="flex border-b border-gray-100">
        <div className="flex-1 px-4 py-4 border-r border-gray-100">
          <div className="text-2xl font-bold text-gray-900 num-spaced">
            {formatNum(stats?.blocks || 938264)}
          </div>
          <div className="text-gray-400 text-xs mt-1 uppercase tracking-wide">Blocks</div>
        </div>
        <div className="flex-1 px-4 py-4">
          <div className="text-2xl font-bold text-gray-900">
            {stats?.transactions
              ? (stats.transactions / 1e6).toFixed(1) + 'M'
              : '987.6M'}
          </div>
          <div className="text-gray-400 text-xs mt-1 uppercase tracking-wide">Transactions</div>
        </div>
      </div>

      {/* Stats rows */}
      <div className="divide-y divide-gray-100">
        <StatRow
          label="Addresses"
          value={formatNum(stats?.addresses || 123456789)}
        />
        <StatRow
          label="Unspent outputs"
          value={formatNum(stats?.unspentOutputs || 87654321)}
        />
        <StatRow
          label="Blockchain size"
          value={formatBytes(stats?.blockchainSize || 567890123456)}
        />
        <StatRow
          label="Bitcoin circulating supply"
          value={`${formatNum(stats?.circulatingSupply || 19678234)} BTC`}
        />
      </div>

      {/* Bitcoin distribution bar chart */}
      <div className="px-4 pt-4 pb-2">
        <p className="text-xs text-gray-500 font-medium mb-3">
          Bitcoin distribution by addresses
        </p>
        <div className="space-y-1.5">
          {dist.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="text-xs text-gray-400 w-28 flex-shrink-0 truncate">{item.label}</div>
              <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.pct}%`,
                    background: `hsl(${210 - i * 20}, 70%, 55%)`,
                  }}
                />
              </div>
              <div className="text-xs text-gray-500 w-10 text-right flex-shrink-0">
                {item.pct}%
              </div>
            </div>
          ))}
        </div>

        {/* Zero balance stat */}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-gray-400">Zero balance addresses</span>
          <span className="text-xs text-gray-600 font-medium">
            {formatNum(stats?.zeroBalanceAddresses || 4567890)}
          </span>
        </div>
      </div>

      {/* Link */}
      <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 flex justify-end">
        <a href="#" className="text-blue-400 text-sm hover:text-blue-500 flex items-center gap-1">
          Blockchain statistics
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </a>
      </div>
    </section>
  )
}

function StatRow({ label, value }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  )
}
