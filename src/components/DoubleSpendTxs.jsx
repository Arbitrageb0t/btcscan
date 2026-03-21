import React from 'react'
import { Link } from 'react-router-dom'
import { truncateHash } from '../utils/format'
import { mockDoubleSpends } from '../utils/mockData'

export default function DoubleSpendTxs() {
  const items = mockDoubleSpends

  return (
    <section className="bg-white">
      <div className="bg-gray-100 px-4 py-2.5">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Last double spend transactions
        </span>
      </div>

      <div className="divide-y divide-gray-100">
        {items.map((item) => (
          <div key={item.id} className="px-4 py-4">
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <div className="text-xs text-gray-400 mb-1">Pending</div>
                <Link to={`/tx/${item.pendingTx}`} className="text-blue-400 text-xs hover:text-blue-600 font-mono block truncate">
                  {truncateHash(item.pendingTx, 10, 8)}
                </Link>
              </div>
              <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center">
                <span className="text-orange-500 text-xl font-bold">⇅</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-green-500 mb-1 font-medium">Confirmed</div>
                <div className="bg-green-50 border border-green-200 rounded px-2 py-1">
                  <Link to={`/tx/${item.confirmedTx}`} className="text-green-600 text-xs hover:text-green-700 font-mono block truncate">
                    {truncateHash(item.confirmedTx, 10, 8)}
                  </Link>
                </div>
              </div>
            </div>
            {item.amount && (
              <div className="mt-2 text-xs text-gray-400">
                Amount: <span className="text-gray-600 font-medium">{item.amount} BTC</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
