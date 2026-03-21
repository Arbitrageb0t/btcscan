import React, { useEffect, useState } from 'react'
import axios from 'axios'

function formatNum(n) {
  if (n === undefined || n === null) return '—'
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

function formatBtc(sats) {
  return (sats / 1e8).toFixed(8)
}

function timeAgo(ts) {
  const diff = Math.floor(Date.now() / 1000 - ts)
  if (diff < 60) return `${diff} seconds ago`
  if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`
  return `${Math.floor(diff / 86400)} days ago`
}

export default function BlockPage({ blockId }) {
  const [block, setBlock] = useState(null)
  const [txs, setTxs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    // blockId can be height (number) or hash (64 hex chars)
    const isHeight = /^\d+$/.test(blockId)
    const fetchBlock = async () => {
      try {
        let hash = blockId
        if (isHeight) {
          const hashRes = await axios.get(`https://mempool.space/api/block-height/${blockId}`, { timeout: 10000 })
          hash = hashRes.data
        }
        const [blockRes, txsRes] = await Promise.all([
          axios.get(`https://mempool.space/api/block/${hash}`, { timeout: 10000 }),
          axios.get(`https://mempool.space/api/block/${hash}/txids`, { timeout: 10000 }),
        ])
        setBlock(blockRes.data)
        setTxs(Array.isArray(txsRes.data) ? txsRes.data.slice(0, 10) : [])
        setLoading(false)
      } catch (e) {
        setError('Block not found or API error.')
        setLoading(false)
      }
    }
    fetchBlock()
  }, [blockId])

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-gray-100 px-4 py-2 text-sm text-gray-500 border-b">Block</div>
      <div className="px-4 py-5">
        <h2 className="text-2xl text-gray-400 font-light mb-4">Block</h2>

        {loading && <div className="text-center py-12 text-gray-400">Loading...</div>}
        {error && <div className="text-red-500 text-sm py-4">{error}</div>}

        {!loading && !error && block && (
          <>
            <div className="text-3xl font-bold text-gray-800 mb-1">#{formatNum(block.height)}</div>
            <div className="text-gray-400 text-xs mb-4 break-all">{block.id}</div>

            <div className="space-y-2 text-sm mb-6">
              {[
                ['Time', block.timestamp ? new Date(block.timestamp * 1000).toLocaleString() + ' (' + timeAgo(block.timestamp) + ')' : '—'],
                ['Transactions', formatNum(block.tx_count)],
                ['Size', `${(block.size / 1024).toFixed(2)} kB`],
                ['Weight', `${(block.weight / 1000).toFixed(2)} kWU`],
                ['Merkle root', block.merkle_root],
                ['Bits', block.bits],
                ['Nonce', formatNum(block.nonce)],
                ['Difficulty', formatNum(Math.round(block.difficulty))],
                ['Version', block.version],
                ['Miner', block.extras?.pool?.name || 'Unknown'],
                ['Reward', block.extras?.reward ? `${formatBtc(block.extras.reward)} BTC` : '—'],
                ['Median fee', block.extras?.medianFee ? `${block.extras.medianFee} sat/vB` : '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-gray-100 pb-2">
                  <span className="text-gray-500 flex-shrink-0">{label}</span>
                  <span className="text-gray-800 text-right break-all text-xs">{value}</span>
                </div>
              ))}
            </div>

            {txs.length > 0 && (
              <div>
                <div className="text-gray-400 text-sm mb-2">Transactions (first {txs.length})</div>
                <div className="space-y-1">
                  {txs.map((txid) => (
                    <div key={txid} className="text-blue-400 text-xs break-all border-b border-gray-100 pb-1">{txid}</div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
