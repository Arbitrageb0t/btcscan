import React, { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import axios from 'axios'

function formatBtc(sats) {
  return (sats / 1e8).toFixed(8)
}

function detectAddressType(addr) {
  if (!addr) return ''
  if (addr.startsWith('bc1q')) return 'P2WPKH'
  if (addr.startsWith('bc1p')) return 'P2TR'
  if (addr.startsWith('3')) return 'P2SH'
  if (addr.startsWith('1')) return 'P2PKH'
  if (addr.startsWith('bc1')) return 'P2WSH'
  return ''
}

export default function AddressPage({ address, onBack }) {
  const [data, setData] = useState(null)
  const [txs, setTxs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(null)

    Promise.all([
      axios.get(`https://mempool.space/api/address/${address}`, { timeout: 10000 }),
      axios.get(`https://mempool.space/api/address/${address}/txs`, { timeout: 10000 }),
    ])
      .then(([addrRes, txsRes]) => {
        setData(addrRes.data)
        setTxs(Array.isArray(txsRes.data) ? txsRes.data.slice(0, 20) : [])
        setLoading(false)
      })
      .catch((e) => {
        setError('Could not load address data. The address may not exist or the API is unavailable.')
        setLoading(false)
      })
  }, [address])

  const handleCopy = () => {
    navigator.clipboard.writeText(address).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const balance = data ? data.chain_stats.funded_txo_sum - data.chain_stats.spent_txo_sum + (data.mempool_stats?.funded_txo_sum || 0) - (data.mempool_stats?.spent_txo_sum || 0) : 0
  const totalReceived = data ? data.chain_stats.funded_txo_sum : 0
  const totalSent = data ? data.chain_stats.spent_txo_sum : 0
  const txCount = data ? data.chain_stats.tx_count + (data.mempool_stats?.tx_count || 0) : 0

  return (
    <div className="min-h-screen bg-white">
      {/* Section label */}
      <div className="bg-gray-100 px-4 py-2 text-sm text-gray-500 border-b">Address</div>

      <div className="px-4 py-5">
        <h2 className="text-2xl text-gray-400 font-light mb-2">Bitcoin address</h2>

        {loading && (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        )}

        {error && (
          <div className="text-red-500 text-sm py-4">{error}</div>
        )}

        {!loading && !error && (
          <>
            {/* Address + copy */}
            <div className="mb-1">
              <span className="text-blue-400 text-sm break-all">{address}</span>
            </div>
            <button onClick={handleCopy} className="text-gray-400 hover:text-gray-600 mb-3 flex items-center gap-1 text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              {copied ? 'Copied!' : ''}
            </button>

            {/* Address type */}
            <div className="text-center text-gray-500 text-sm mb-4">{detectAddressType(address)}</div>

            {/* QR Code */}
            <div className="flex justify-center mb-6">
              <div className="border border-gray-200 p-3 rounded">
                <QRCodeSVG value={address} size={180} />
              </div>
            </div>

            {/* Balance section */}
            <div className="border-t border-gray-200 pt-3 mb-1">
              <span className="text-gray-400 text-sm">Balance</span>
            </div>
            <div className="border-b border-gray-200 pb-3 mb-3">
              <div className="text-right">
                <span className={`text-2xl font-light ${balance > 0 ? 'text-green-500' : 'text-green-500'}`}>
                  {formatBtc(balance)}
                </span>
                <span className="text-gray-500 text-sm ml-1">BTC</span>
              </div>
            </div>

            {/* Stats */}
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Total received</span>
                <span className="text-gray-700">{formatBtc(totalReceived)} BTC</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total sent</span>
                <span className="text-gray-700">{formatBtc(totalSent)} BTC</span>
              </div>
            </div>

            {/* Transactions */}
            <div className="border-t border-gray-200 pt-3 mb-1">
              <span className="text-gray-400 text-sm">Transactions</span>
            </div>
            <div className="border-b border-gray-200 pb-3 mb-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Received</span>
                <span>{data?.chain_stats.tx_count || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Sent</span>
                <span>{data?.mempool_stats?.tx_count || 0}</span>
              </div>
            </div>

            {/* TX list */}
            {txs.length > 0 && (
              <div>
                <div className="text-gray-400 text-sm mb-2">Recent transactions</div>
                <div className="space-y-2">
                  {txs.map((tx) => (
                    <div key={tx.txid} className="border-b border-gray-100 pb-2">
                      <div className="text-blue-400 text-xs break-all">{tx.txid}</div>
                      <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>{tx.status?.confirmed ? `Block ${tx.status.block_height}` : 'Unconfirmed'}</span>
                        <span>{tx.fee} sat fee</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {txs.length === 0 && (
              <div className="text-center text-gray-400 text-sm py-4">No transactions found</div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
