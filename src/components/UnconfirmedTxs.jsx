import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { truncateHash, formatBTC } from '../utils/format'

function TxTag({ type }) {
  const styles = {
    segwit: 'bg-[#7B3FE4] text-white text-xs px-1.5 py-0.5 rounded font-medium',
    rbf: 'bg-gray-500 text-white text-xs px-1.5 py-0.5 rounded font-medium',
    doublespend: 'bg-red-500 text-white text-xs px-1.5 py-0.5 rounded font-medium',
  }
  return <span className={styles[type] || styles.rbf}>{type}</span>
}

export default function UnconfirmedTxs({ txs = [] }) {
  const [paused, setPaused] = useState(false)

  return (
    <section className="bg-white">
      <div className="bg-gray-100 px-4 py-2.5">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Unconfirmed transactions
        </span>
      </div>

      <div className="divide-y divide-gray-100">
        {txs.map((tx, i) => {
          const txid = tx.txid || tx.tx_id || ''
          if (!txid) return null
          const isSegwit = tx.segwit !== undefined ? tx.segwit : true
          const isRbf = tx.rbf !== undefined ? tx.rbf : false
          const feeRate = tx.feeRate
            || (tx.fee && tx.vsize ? (tx.fee / tx.vsize).toFixed(2) : null)
            || (tx.fee && tx.weight ? (tx.fee / (tx.weight / 4)).toFixed(2) : null)
          const value = tx.value || 0

          return (
            <div key={txid + i} className="px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/tx/${txid}`}
                    className="text-blue-400 text-sm hover:text-blue-600 font-mono block truncate"
                  >
                    {truncateHash(txid, 20, 8)}
                  </Link>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    {isSegwit && <TxTag type="segwit" />}
                    {isRbf && <TxTag type="rbf" />}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-sm font-medium text-gray-900">
                    {formatBTC(value)} BTC
                  </div>
                  {feeRate && (
                    <div className="text-xs text-gray-400 mt-0.5">
                      {parseFloat(feeRate).toFixed(2)} $/vByte
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}

        {txs.length === 0 && (
          <div className="px-4 py-8 text-center text-gray-400 text-sm">
            Loading transactions...
          </div>
        )}
      </div>

      <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50">
        <button
          onClick={() => setPaused(!paused)}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          {paused ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
          )}
        </button>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-400 live-dot" />
          <span className="text-xs text-gray-400">Live updates</span>
        </div>
      </div>
    </section>
  )
}
