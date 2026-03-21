import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import axios from 'axios'
import SearchBar from '../components/SearchBar'

const CUSTOM_API = import.meta.env.VITE_API_URL || 'http://localhost:3001'

function btc(sats) { return (sats / 1e8).toFixed(8) }
function fmt(n) { return n == null ? '—' : n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') }
function addrType(addr) {
  if (!addr) return ''
  if (addr.startsWith('bc1q')) return 'P2WPKH'
  if (addr.startsWith('bc1p')) return 'P2TR'
  if (addr.startsWith('3')) return 'P2SH'
  if (addr.startsWith('1')) return 'P2PKH'
  if (addr.startsWith('bc1')) return 'P2WSH'
  return ''
}

export default function AddressPage() {
  const { address } = useParams()
  const [data, setData] = useState(null)      // custom backend data
  const [chainData, setChainData] = useState(null)  // mempool.space data
  const [txs, setTxs] = useState([])
  const [customTxs, setCustomTxs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setLoading(true); setError(null); setData(null); setChainData(null)

    const customFetch = fetch(`${CUSTOM_API}/api/address/${address}`)
      .then(r => r.ok ? r.json() : null).catch(() => null)

    const chainFetch = Promise.all([
      axios.get(`https://mempool.space/api/address/${address}`, { timeout: 10000 }),
      axios.get(`https://mempool.space/api/address/${address}/txs`, { timeout: 10000 }),
    ]).then(([a, t]) => ({ addr: a.data, txs: Array.isArray(t.data) ? t.data.slice(0, 20) : [] }))
      .catch(() => null)

    Promise.all([customFetch, chainFetch]).then(([custom, chain]) => {
      if (custom) { setData(custom); setCustomTxs(custom.transactions || []) }
      if (chain) { setChainData(chain.addr); setTxs(chain.txs) }
      if (!custom && !chain) setError('Address not found.')
      setLoading(false)
    })
  }, [address])

  // Combine both sources additively
  const chainBalance = chainData ? chainData.chain_stats.funded_txo_sum - chainData.chain_stats.spent_txo_sum : 0
  const balance = chainBalance + (data?.balance || 0)
  const totalReceived = (chainData?.chain_stats.funded_txo_sum || 0) + (data?.total_received || 0)
  const totalSent = (chainData?.chain_stats.spent_txo_sum || 0) + (data?.total_sent || 0)
  const activeTxs = [
    ...customTxs.map(tx => ({ ...tx, _source: 'custom' })),
    ...txs.map(tx => ({ ...tx, _source: 'chain' }))
  ].sort((a, b) => {
    const aTime = a.date ? new Date(a.date).getTime() : (a.status?.block_time || 0) * 1000
    const bTime = b.date ? new Date(b.date).getTime() : (b.status?.block_time || 0) * 1000
    return bTime - aTime
  })

  const copy = () => { navigator.clipboard.writeText(address); setCopied(true); setTimeout(() => setCopied(false), 2000) }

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

      <div className="bg-gray-100 px-4 py-2 text-sm text-gray-500">Address</div>

      <div className="px-4 py-4">
        {loading && <div className="text-center py-16 text-gray-400">Loading...</div>}
        {error && <div className="text-red-500 py-8 text-center">{error}</div>}

        {!loading && !error && <>
          <h2 className="text-2xl text-gray-400 font-light mb-2">Bitcoin address</h2>

          <div className="flex items-start gap-2 mb-1">
            <span className="text-blue-400 text-sm break-all font-mono">{address}</span>
            <button onClick={copy} className="text-gray-400 hover:text-gray-600 flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
          </div>
          {copied && <div className="text-green-500 text-xs mb-2">Copied!</div>}


          <div className="text-center text-gray-500 text-sm mb-4">{addrType(address)}</div>

          <div className="flex justify-center mb-6">
            <div className="border border-gray-200 p-3 rounded">
              <QRCodeSVG value={address} size={180} />
            </div>
          </div>

          <div className="text-gray-400 text-sm border-b border-gray-200 pb-1 mb-2">Balance</div>
          <div className="text-right mb-4">
            <span className="text-2xl font-light text-green-500">{btc(balance)}</span>
            <span className="text-gray-500 text-sm ml-1">BTC</span>
          </div>

          <div className="space-y-2 text-sm mb-4 border-b border-gray-200 pb-4">
            <div className="flex justify-between">
              <span className="text-gray-500">Total received</span>
              <span>{btc(totalReceived)} BTC</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total sent</span>
              <span>{btc(totalSent)} BTC</span>
            </div>
          </div>

          <div className="text-gray-400 text-sm border-b border-gray-200 pb-1 mb-3">
            Transactions ({activeTxs.length})
          </div>

          {activeTxs.length === 0 && <div className="text-center text-gray-400 text-sm py-4">No transactions</div>}

          <div className="space-y-3">
            {activeTxs.map((tx, i) => {
              if (tx._source === 'custom') {
                return (
                  <div key={`custom-${tx.id || i}`} className="border-b border-gray-100 pb-3">
                    <Link to={`/tx/${tx.txid}`} className="text-blue-400 text-xs font-mono block truncate hover:text-blue-600">
                      {tx.txid}
                    </Link>
                    <div className="flex justify-between text-xs mt-1">
                      <span className="text-gray-400">
                        {tx.confirmed ? `Block #${fmt(tx.block_height)}` : 'Unconfirmed'}
                        {tx.date ? ` · ${new Date(tx.date).toLocaleDateString()}` : ''}
                      </span>
                      <span className={tx.type === 'received' ? 'text-green-500' : 'text-red-500'}>
                        {tx.type === 'received' ? '+' : '-'}{btc(tx.amount)} BTC
                      </span>
                    </div>
                  </div>
                )
              }
              const received = tx.vout?.reduce((s, o) => o.scriptpubkey_address === address ? s + o.value : s, 0) || 0
              const sent = tx.vin?.reduce((s, i) => i.prevout?.scriptpubkey_address === address ? s + i.prevout.value : s, 0) || 0
              const net = received - sent
              return (
                <div key={`chain-${tx.txid}`} className="border-b border-gray-100 pb-3">
                  <Link to={`/tx/${tx.txid}`} className="text-blue-400 text-xs font-mono block truncate hover:text-blue-600">{tx.txid}</Link>
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-gray-400">{tx.status?.confirmed ? `Block #${fmt(tx.status.block_height)}` : 'Unconfirmed'}</span>
                    <span className={net >= 0 ? 'text-green-500' : 'text-red-500'}>{net >= 0 ? '+' : ''}{btc(net)} BTC</span>
                  </div>
                </div>
              )
            })}
          </div>
        </>}
      </div>
    </div>
  )
}
