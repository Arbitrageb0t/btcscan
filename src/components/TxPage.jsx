import React, { useEffect, useState } from 'react'
import axios from 'axios'

function formatBtc(sats) {
  return (sats / 1e8).toFixed(8)
}

function formatNum(n) {
  if (n === undefined || n === null) return '—'
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export default function TxPage({ txid, onNotFound }) {
  const [tx, setTx] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    setTx(null)
    axios.get(`https://mempool.space/api/tx/${txid}`, { timeout: 10000 })
      .then((res) => {
        setTx(res.data)
        setLoading(false)
      })
      .catch(() => {
        // If tx not found, it might be a block hash — let parent try block lookup
        if (onNotFound) {
          onNotFound()
        } else {
          setError('Transaction not found.')
          setLoading(false)
        }
      })
  }, [txid])

  const totalOut = tx ? tx.vout.reduce((sum, o) => sum + (o.value || 0), 0) : 0

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-gray-100 px-4 py-2 text-sm text-gray-500 border-b">Transaction</div>
      <div className="px-4 py-5">
        <h2 className="text-2xl text-gray-400 font-light mb-2">Transaction</h2>

        {loading && <div className="text-center py-12 text-gray-400">Loading...</div>}
        {error && <div className="text-red-500 text-sm py-4">{error}</div>}

        {!loading && !error && tx && (
          <>
            <div className="text-blue-400 text-xs break-all mb-4">{tx.txid}</div>

            {/* Tags */}
            <div className="flex gap-2 mb-4 flex-wrap">
              {tx.vin?.some(i => i.witness?.length > 0) && (
                <span className="tag-segwit">segwit</span>
              )}
              {tx.vin?.some(i => i.sequence < 0xfffffffe) && (
                <span className="tag-rbf">rbf</span>
              )}
            </div>

            <div className="space-y-2 text-sm mb-6">
              {[
                ['Status', tx.status?.confirmed ? `Confirmed — Block #${formatNum(tx.status.block_height)}` : 'Unconfirmed (mempool)'],
                ['Fee', tx.fee != null ? `${formatNum(tx.fee)} sat (${(tx.fee / tx.vsize).toFixed(2)} sat/vB)` : '—'],
                ['Size', `${tx.size} bytes`],
                ['Virtual size', `${tx.vsize} vBytes`],
                ['Weight', `${tx.weight} WU`],
                ['Inputs', formatNum(tx.vin?.length)],
                ['Outputs', formatNum(tx.vout?.length)],
                ['Total output', `${formatBtc(totalOut)} BTC`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-gray-100 pb-2">
                  <span className="text-gray-500 flex-shrink-0">{label}</span>
                  <span className="text-gray-800 text-right text-xs">{value}</span>
                </div>
              ))}
            </div>

            {/* Inputs */}
            <div className="text-gray-500 text-sm font-medium mb-2">Inputs ({tx.vin?.length})</div>
            <div className="space-y-2 mb-6">
              {tx.vin?.slice(0, 8).map((input, i) => (
                <div key={i} className="bg-gray-50 rounded p-2 text-xs border border-gray-100">
                  {input.is_coinbase ? (
                    <span className="text-gray-400">Coinbase (newly minted coins)</span>
                  ) : (
                    <>
                      <div className="text-blue-400 break-all">{input.prevout?.scriptpubkey_address || '—'}</div>
                      <div className="text-gray-500 mt-1">{input.prevout?.value != null ? formatBtc(input.prevout.value) + ' BTC' : ''}</div>
                    </>
                  )}
                </div>
              ))}
              {tx.vin?.length > 8 && <div className="text-gray-400 text-xs pl-1">...and {tx.vin.length - 8} more inputs</div>}
            </div>

            {/* Outputs */}
            <div className="text-gray-500 text-sm font-medium mb-2">Outputs ({tx.vout?.length})</div>
            <div className="space-y-2">
              {tx.vout?.slice(0, 8).map((out, i) => (
                <div key={i} className="bg-gray-50 rounded p-2 text-xs border border-gray-100">
                  <div className="text-blue-400 break-all">{out.scriptpubkey_address || out.scriptpubkey_type}</div>
                  <div className="text-gray-600 mt-1 font-medium">{formatBtc(out.value)} BTC</div>
                </div>
              ))}
              {tx.vout?.length > 8 && <div className="text-gray-400 text-xs pl-1">...and {tx.vout.length - 8} more outputs</div>}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
