import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import SearchBar from '../components/SearchBar'

const CUSTOM_API = import.meta.env.VITE_API_URL || 'http://localhost:3001'

function fmt(n) {
  if (n == null) return '—'
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}
function btc(sats) { return (sats / 1e8).toFixed(8) }

export default function TxPage() {
  const { txid } = useParams()
  const navigate = useNavigate()
  const [tx, setTx] = useState(null)
  const [customTx, setCustomTx] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true); setError(null); setTx(null); setCustomTx(null)
    axios.get(`https://mempool.space/api/tx/${txid}`, { timeout: 12000 })
      .then(r => { setTx(r.data); setLoading(false) })
      .catch(() => {
        // Try block hash redirect
        axios.get(`https://mempool.space/api/block/${txid}`, { timeout: 8000 })
          .then(() => navigate(`/block/${txid}`, { replace: true }))
          .catch(() => {
            // Try custom backend
            axios.get(`${CUSTOM_API}/api/tx/${txid}`, { timeout: 8000 })
              .then(r => { setCustomTx(r.data); setLoading(false) })
              .catch(() => { setError('Transaction not found.'); setLoading(false) })
          })
      })
  }, [txid])

  const totalOut = tx ? tx.vout.reduce((s, o) => s + (o.value || 0), 0) : 0

  return (
    <div className="min-h-screen w-full bg-white">
      <div className="sticky top-0 z-50"><SearchBar sticky /></div>

      <div className="px-4 pt-3 pb-1">
        <Link to="/" className="flex items-center gap-1 text-blue-400 text-sm hover:text-blue-600">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </Link>
      </div>

      <div className="bg-gray-100 px-4 py-2 text-sm text-gray-500">Transaction</div>

      <div className="px-4 py-4">
        {loading && <div className="text-center py-16 text-gray-400">Loading...</div>}
        {error && <div className="text-red-500 py-8 text-center">{error}</div>}

        {customTx && <>
          <div className="text-blue-400 text-xs break-all mb-3 font-mono">{customTx.txid}</div>

          <div className="space-y-2 text-sm mb-6">
            {[
              ['Status', customTx.confirmed ? `Confirmed${customTx.block_height ? ` — Block #${fmt(customTx.block_height)}` : ''}` : 'Unconfirmed'],
              ['Type', customTx.type === 'received' ? 'Received' : 'Sent'],
              ['Amount', `${btc(customTx.amount)} BTC`],
              ['Fee', customTx.fee ? `${fmt(customTx.fee)} sat` : '—'],
              ['Date', customTx.date ? new Date(customTx.date).toLocaleString() : '—'],
              ['Address', customTx.address],
              ...(customTx.note ? [['Note', customTx.note]] : []),
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-gray-100 pb-2">
                <span className="text-gray-500 flex-shrink-0">{label}</span>
                <span className="text-gray-800 text-right text-xs break-all">{val}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="bg-gray-50 border border-gray-100 rounded p-3 text-xs">
              <div className="text-gray-400 mb-1">{customTx.type === 'received' ? 'To' : 'From'}</div>
              <Link to={`/address/${customTx.address}`} className="text-blue-400 break-all hover:text-blue-600">
                {customTx.address}
              </Link>
              <div className={`mt-1 font-medium ${customTx.type === 'received' ? 'text-green-500' : 'text-red-500'}`}>
                {customTx.type === 'received' ? '+' : '-'}{btc(customTx.amount)} BTC
              </div>
            </div>
          </div>
        </>}

        {tx && <>
          <div className="text-blue-400 text-xs break-all mb-3 font-mono">{tx.txid}</div>

          <div className="flex gap-2 mb-4 flex-wrap">
            {tx.vin?.some(i => i.witness?.length > 0) && <span className="bg-[#7B3FE4] text-white text-xs px-2 py-0.5 rounded">segwit</span>}
            {tx.vin?.some(i => i.sequence < 0xfffffffe) && <span className="bg-gray-500 text-white text-xs px-2 py-0.5 rounded">rbf</span>}
          </div>

          <div className="space-y-2 text-sm mb-6">
            {[
              ['Status', tx.status?.confirmed ? `Confirmed — Block #${fmt(tx.status.block_height)}` : 'Unconfirmed (mempool)'],
              ['Fee', tx.fee != null ? `${fmt(tx.fee)} sat  ·  ${(tx.fee/tx.vsize).toFixed(2)} sat/vB` : '—'],
              ['Size', `${tx.size} bytes`],
              ['Virtual size', `${tx.vsize} vBytes`],
              ['Weight', `${tx.weight} WU`],
              ['Inputs', fmt(tx.vin?.length)],
              ['Outputs', fmt(tx.vout?.length)],
              ['Total output', `${btc(totalOut)} BTC`],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-gray-100 pb-2">
                <span className="text-gray-500 flex-shrink-0">{label}</span>
                <span className="text-gray-800 text-right text-xs">{val}</span>
              </div>
            ))}
          </div>

          <div className="text-gray-600 text-sm font-medium mb-2">Inputs ({tx.vin?.length})</div>
          <div className="space-y-2 mb-6">
            {tx.vin?.slice(0, 10).map((inp, i) => (
              <div key={i} className="bg-gray-50 border border-gray-100 rounded p-2 text-xs">
                {inp.is_coinbase
                  ? <span className="text-gray-400">Coinbase — newly minted coins</span>
                  : <>
                    <div className="text-blue-400 break-all">{inp.prevout?.scriptpubkey_address || '—'}</div>
                    {inp.prevout?.value != null && <div className="text-gray-500 mt-0.5">{btc(inp.prevout.value)} BTC</div>}
                  </>
                }
              </div>
            ))}
            {tx.vin?.length > 10 && <div className="text-gray-400 text-xs">...and {tx.vin.length - 10} more</div>}
          </div>

          <div className="text-gray-600 text-sm font-medium mb-2">Outputs ({tx.vout?.length})</div>
          <div className="space-y-2">
            {tx.vout?.slice(0, 10).map((out, i) => (
              <div key={i} className="bg-gray-50 border border-gray-100 rounded p-2 text-xs">
                <div className="text-blue-400 break-all">{out.scriptpubkey_address || out.scriptpubkey_type}</div>
                <div className="text-gray-700 font-medium mt-0.5">{btc(out.value)} BTC</div>
              </div>
            ))}
            {tx.vout?.length > 10 && <div className="text-gray-400 text-xs">...and {tx.vout.length - 10} more</div>}
          </div>
        </>}
      </div>
    </div>
  )
}
