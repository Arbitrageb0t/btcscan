import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import SearchBar from '../components/SearchBar'

function fmt(n) {
  if (n == null) return '—'
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}
function timeAgo(ts) {
  const d = Math.floor(Date.now()/1000 - ts)
  if (d < 60) return `${d}s ago`
  if (d < 3600) return `${Math.floor(d/60)}m ago`
  if (d < 86400) return `${Math.floor(d/3600)}h ago`
  return `${Math.floor(d/86400)}d ago`
}

export default function BlockPage() {
  const { blockId } = useParams()
  const [block, setBlock] = useState(null)
  const [txids, setTxids] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true); setError(null); setBlock(null)
    const isHeight = /^\d+$/.test(blockId)

    const fetchBlock = async () => {
      try {
        let hash = blockId
        if (isHeight) {
          const r = await axios.get(`https://mempool.space/api/block-height/${blockId}`, { timeout: 10000 })
          hash = r.data
        }
        const [bRes, tRes] = await Promise.all([
          axios.get(`https://mempool.space/api/block/${hash}`, { timeout: 10000 }),
          axios.get(`https://mempool.space/api/block/${hash}/txids`, { timeout: 10000 }),
        ])
        setBlock(bRes.data)
        setTxids(Array.isArray(tRes.data) ? tRes.data.slice(0, 15) : [])
        setLoading(false)
      } catch {
        setError('Block not found.')
        setLoading(false)
      }
    }
    fetchBlock()
  }, [blockId])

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

      <div className="bg-gray-100 px-4 py-2 text-sm text-gray-500">Block</div>

      <div className="px-4 py-4">
        {loading && <div className="text-center py-16 text-gray-400">Loading...</div>}
        {error && <div className="text-red-500 py-8 text-center">{error}</div>}

        {block && <>
          <div className="text-3xl font-bold text-gray-800 mb-1">#{fmt(block.height)}</div>
          <div className="text-gray-400 text-xs break-all font-mono mb-4">{block.id}</div>

          <div className="space-y-2 text-sm mb-6">
            {[
              ['Time', block.timestamp ? `${new Date(block.timestamp*1000).toLocaleString()} (${timeAgo(block.timestamp)})` : '—'],
              ['Transactions', fmt(block.tx_count)],
              ['Miner', block.extras?.pool?.name || 'Unknown'],
              ['Size', `${(block.size/1024).toFixed(2)} kB`],
              ['Weight', `${(block.weight/1000).toFixed(2)} kWU`],
              ['Median fee', block.extras?.medianFee ? `${block.extras.medianFee} sat/vB` : '—'],
              ['Reward', block.extras?.reward ? `${(block.extras.reward/1e8).toFixed(8)} BTC` : '—'],
              ['Difficulty', fmt(Math.round(block.difficulty))],
              ['Nonce', fmt(block.nonce)],
              ['Version', block.version],
              ['Merkle root', block.merkle_root],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-gray-100 pb-2">
                <span className="text-gray-500 flex-shrink-0">{label}</span>
                <span className="text-gray-800 text-right text-xs break-all max-w-[60%]">{val}</span>
              </div>
            ))}
          </div>

          {txids.length > 0 && <>
            <div className="text-gray-600 text-sm font-medium mb-2">Transactions (showing {txids.length} of {block.tx_count})</div>
            <div className="space-y-1">
              {txids.map(txid => (
                <Link key={txid} to={`/tx/${txid}`} className="text-blue-400 text-xs font-mono block truncate hover:text-blue-600 border-b border-gray-100 pb-1">
                  {txid}
                </Link>
              ))}
            </div>
          </>}
        </>}
      </div>
    </div>
  )
}
