import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001'

function satsToBtc(sats) { return (sats / 1e8).toFixed(8) }
function btcToSats(btc) { return Math.round(parseFloat(btc) * 1e8) }

// ── API helpers ────────────────────────────────────────────────────
async function apiFetch(path, opts = {}, token) {
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...opts.headers },
  })
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || res.statusText) }
  return res.json()
}

// ── Login screen ───────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setLoading(true)
    try {
      const { token } = await apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ password: pw }) })
      localStorage.setItem('admin_token', token)
      onLogin(token)
    } catch (e) { setErr(e.message) }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0d1421] flex items-center justify-center px-4">
      <div className="bg-[#131d2e] rounded-xl p-8 w-full max-w-sm border border-[#1e2d45]">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-full bg-[#f7931a] flex items-center justify-center">
            <span className="text-white font-bold text-lg">₿</span>
          </div>
          <div>
            <div className="text-white font-bold text-lg">BtcScan Admin</div>
            <div className="text-gray-400 text-xs">Backend Control Panel</div>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-gray-400 text-sm block mb-1">Password</label>
            <input
              type="password" value={pw} onChange={e => setPw(e.target.value)}
              className="w-full bg-[#0d1421] border border-[#1e2d45] rounded-lg px-3 py-2 text-white outline-none focus:border-[#f7931a] transition-colors"
              placeholder="Enter admin password" autoFocus
            />
          </div>
          {err && <div className="text-red-400 text-sm">{err}</div>}
          <button type="submit" disabled={loading}
            className="w-full bg-[#f7931a] text-white rounded-lg py-2.5 font-medium hover:bg-[#e8821a] transition-colors disabled:opacity-50">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <div className="mt-4 text-center">
          <Link to="/" className="text-gray-500 text-sm hover:text-gray-300">← Back to Explorer</Link>
        </div>
      </div>
    </div>
  )
}

// ── TX Form modal ──────────────────────────────────────────────────
function TxModal({ address, tx, token, onSave, onClose }) {
  const isEdit = !!tx
  const [form, setForm] = useState({
    txid: tx?.txid || '',
    type: tx?.type || 'received',
    amount: tx ? satsToBtc(tx.amount) : '',
    fee: tx ? satsToBtc(tx.fee) : '0',
    block_height: tx?.block_height || '',
    confirmed: tx?.confirmed ?? 1,
    date: tx?.date ? tx.date.slice(0, 16) : new Date().toISOString().slice(0, 16),
    note: tx?.note || '',
  })
  const [err, setErr] = useState(''); const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setSaving(true)
    try {
      const payload = {
        ...form,
        amount: btcToSats(form.amount || '0'),
        fee: btcToSats(form.fee || '0'),
        block_height: form.block_height ? parseInt(form.block_height) : null,
        confirmed: form.confirmed ? 1 : 0,
        date: new Date(form.date).toISOString(),
      }
      if (isEdit) {
        await apiFetch(`/api/admin/txs/${tx._id}`, { method: 'PUT', body: JSON.stringify(payload) }, token)
      } else {
        await apiFetch(`/api/admin/addresses/${address}/txs`, { method: 'POST', body: JSON.stringify(payload) }, token)
      }
      onSave()
    } catch (e) { setErr(e.message) }
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold text-gray-800">{isEdit ? 'Edit' : 'Add'} Transaction</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>
        <form onSubmit={submit} className="p-4 space-y-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Transaction ID *</label>
            <input value={form.txid} onChange={e => set('txid', e.target.value)}
              className="w-full border border-gray-200 rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-400"
              placeholder="64-char hex txid" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Type</label>
              <select value={form.type} onChange={e => set('type', e.target.value)}
                className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                <option value="received">Received</option>
                <option value="sent">Sent</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Status</label>
              <select value={form.confirmed} onChange={e => set('confirmed', parseInt(e.target.value))}
                className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                <option value={1}>Confirmed</option>
                <option value={0}>Unconfirmed</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Amount (BTC) *</label>
              <input type="number" step="0.00000001" value={form.amount} onChange={e => set('amount', e.target.value)}
                className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                placeholder="0.00100000" required />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Fee (BTC)</label>
              <input type="number" step="0.00000001" value={form.fee} onChange={e => set('fee', e.target.value)}
                className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                placeholder="0.00001000" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Block Height</label>
              <input type="number" value={form.block_height} onChange={e => set('block_height', e.target.value)}
                className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                placeholder="940000" />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Date & Time</label>
              <input type="datetime-local" value={form.date} onChange={e => set('date', e.target.value)}
                className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Note</label>
            <input value={form.note} onChange={e => set('note', e.target.value)}
              className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
              placeholder="Optional internal note" />
          </div>
          {err && <div className="text-red-500 text-sm">{err}</div>}
          <div className="flex gap-2 pt-1">
            <button type="submit" disabled={saving}
              className="flex-1 bg-blue-500 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-600 disabled:opacity-50">
              {saving ? 'Saving...' : (isEdit ? 'Update' : 'Add Transaction')}
            </button>
            <button type="button" onClick={onClose}
              className="px-4 bg-gray-100 text-gray-700 rounded-lg py-2 text-sm hover:bg-gray-200">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Address Form modal ─────────────────────────────────────────────
function AddressModal({ addr, token, onSave, onClose }) {
  const isEdit = !!addr
  const [form, setForm] = useState({
    address: addr?.address || '',
    label: addr?.label || '',
    balance: addr ? satsToBtc(addr.balance) : '',
    total_received: addr ? satsToBtc(addr.total_received) : '',
    total_sent: addr ? satsToBtc(addr.total_sent) : '',
    note: addr?.note || '',
  })
  const [err, setErr] = useState(''); const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setSaving(true)
    try {
      await apiFetch('/api/admin/addresses', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          balance: btcToSats(form.balance || '0'),
          total_received: btcToSats(form.total_received || '0'),
          total_sent: btcToSats(form.total_sent || '0'),
        })
      }, token)
      onSave()
    } catch (e) { setErr(e.message) }
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
      <div className="bg-white rounded-xl w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold text-gray-800">{isEdit ? 'Edit' : 'Add'} Address</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>
        <form onSubmit={submit} className="p-4 space-y-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Bitcoin Address *</label>
            <input value={form.address} onChange={e => set('address', e.target.value)}
              disabled={isEdit}
              className="w-full border border-gray-200 rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-400 disabled:bg-gray-50"
              placeholder="bc1q... or 1... or 3..." required />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Label</label>
            <input value={form.label} onChange={e => set('label', e.target.value)}
              className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
              placeholder="e.g. My Wallet, Exchange Wallet..." />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[['balance','Balance (BTC)'],['total_received','Received (BTC)'],['total_sent','Sent (BTC)']].map(([k,lbl]) => (
              <div key={k}>
                <label className="text-xs text-gray-500 block mb-1">{lbl}</label>
                <input type="number" step="0.00000001" value={form[k]} onChange={e => set(k, e.target.value)}
                  className="w-full border border-gray-200 rounded px-2 py-2 text-sm focus:outline-none focus:border-blue-400"
                  placeholder="0.00000000" />
              </div>
            ))}
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Internal Note</label>
            <textarea value={form.note} onChange={e => set('note', e.target.value)} rows={2}
              className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400 resize-none"
              placeholder="Private note (not shown to users)" />
          </div>
          {err && <div className="text-red-500 text-sm">{err}</div>}
          <div className="flex gap-2 pt-1">
            <button type="submit" disabled={saving}
              className="flex-1 bg-blue-500 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-600 disabled:opacity-50">
              {saving ? 'Saving...' : (isEdit ? 'Update Address' : 'Add Address')}
            </button>
            <button type="button" onClick={onClose}
              className="px-4 bg-gray-100 text-gray-700 rounded-lg py-2 text-sm hover:bg-gray-200">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Address detail view ────────────────────────────────────────────
function AddressDetail({ address, token, onBack }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [txModal, setTxModal] = useState(null) // null | 'new' | tx object
  const [editAddr, setEditAddr] = useState(false)
  const [delConfirm, setDelConfirm] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try { setData(await apiFetch(`/api/admin/addresses/${address}`, {}, token)) }
    catch { setData(null) }
    setLoading(false)
  }, [address, token])

  useEffect(() => { load() }, [load])

  const deleteTx = async (id) => {
    await apiFetch(`/api/admin/txs/${id}`, { method: 'DELETE' }, token)
    load()
  }

  const deleteAddress = async () => {
    await apiFetch(`/api/admin/addresses/${address}`, { method: 'DELETE' }, token)
    onBack()
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-white sticky top-0 z-10">
        <button onClick={onBack} className="flex items-center gap-1 text-blue-500 text-sm hover:text-blue-700">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          All Addresses
        </button>
        <div className="flex gap-2">
          <button onClick={() => setEditAddr(true)}
            className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg">Edit</button>
          <button onClick={() => setDelConfirm('address')}
            className="text-xs bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg">Delete</button>
        </div>
      </div>

      {loading && <div className="p-8 text-center text-gray-400">Loading...</div>}

      {data && <div className="p-4">
        {/* Address info */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              {data.label && <div className="font-semibold text-gray-800 mb-1">{data.label}</div>}
              <div className="text-blue-400 text-xs font-mono break-all">{data.address}</div>
            </div>
            <Link to={`/address/${data.address}`} target="_blank"
              className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100 flex-shrink-0">
              View ↗
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              ['Balance', satsToBtc(data.balance), 'text-green-600'],
              ['Received', satsToBtc(data.total_received), 'text-blue-600'],
              ['Sent', satsToBtc(data.total_sent), 'text-red-500'],
            ].map(([lbl, val, cls]) => (
              <div key={lbl} className="bg-gray-50 rounded-lg p-2">
                <div className="text-xs text-gray-400 mb-1">{lbl}</div>
                <div className={`text-sm font-mono font-medium ${cls}`}>{val}</div>
                <div className="text-xs text-gray-400">BTC</div>
              </div>
            ))}
          </div>
          {data.note && <div className="mt-3 text-xs text-gray-500 bg-yellow-50 rounded px-2 py-1.5">📝 {data.note}</div>}
        </div>

        {/* Transactions */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-800">Transactions ({data.transactions?.length || 0})</h3>
          <button onClick={() => setTxModal('new')}
            className="text-sm bg-blue-500 text-white px-3 py-1.5 rounded-lg hover:bg-blue-600">
            + Add TX
          </button>
        </div>

        <div className="space-y-2">
          {data.transactions?.length === 0 && (
            <div className="text-center text-gray-400 text-sm py-8 bg-white rounded-xl border border-gray-200">
              No transactions yet. Click "+ Add TX" to add one.
            </div>
          )}
          {data.transactions?.map(tx => (
            <div key={tx._id} className="bg-white rounded-xl border border-gray-200 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${tx.type === 'received' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {tx.type}
                    </span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${tx.confirmed ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                      {tx.confirmed ? 'confirmed' : 'unconfirmed'}
                    </span>
                    {tx.note && <span className="text-xs text-gray-400">📝</span>}
                  </div>
                  <div className="text-blue-400 text-xs font-mono truncate">{tx.txid}</div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    <span>{tx.block_height ? `Block #${tx.block_height}` : 'No block'}</span>
                    <span>{tx.date ? new Date(tx.date).toLocaleDateString() : '—'}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className={`font-mono text-sm font-medium ${tx.type === 'received' ? 'text-green-600' : 'text-red-500'}`}>
                    {tx.type === 'received' ? '+' : '-'}{satsToBtc(tx.amount)}
                  </div>
                  <div className="text-xs text-gray-400">BTC</div>
                  <div className="flex gap-1 mt-1 justify-end">
                    <button onClick={() => setTxModal(tx)}
                      className="text-xs text-blue-400 hover:text-blue-600 px-1.5 py-0.5 rounded hover:bg-blue-50">edit</button>
                    <button onClick={() => setDelConfirm(tx._id)}
                      className="text-xs text-red-400 hover:text-red-600 px-1.5 py-0.5 rounded hover:bg-red-50">del</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>}

      {/* Modals */}
      {(txModal === 'new' || (txModal && typeof txModal === 'object')) && (
        <TxModal
          address={address} tx={txModal === 'new' ? null : txModal} token={token}
          onSave={() => { setTxModal(null); load() }} onClose={() => setTxModal(null)} />
      )}
      {editAddr && data && (
        <AddressModal addr={data} token={token}
          onSave={() => { setEditAddr(false); load() }} onClose={() => setEditAddr(false)} />
      )}
      {delConfirm === 'address' && (
        <ConfirmModal msg="Delete this address and ALL its transactions?" onConfirm={deleteAddress} onClose={() => setDelConfirm(null)} />
      )}
      {delConfirm && delConfirm !== 'address' && (
        <ConfirmModal msg="Delete this transaction?" onConfirm={() => { deleteTx(delConfirm); setDelConfirm(null) }} onClose={() => setDelConfirm(null)} />
      )}
    </div>
  )
}

function ConfirmModal({ msg, onConfirm, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="bg-white rounded-xl p-6 w-full max-w-sm">
        <p className="text-gray-800 mb-4">{msg}</p>
        <div className="flex gap-2">
          <button onClick={onConfirm} className="flex-1 bg-red-500 text-white rounded-lg py-2 text-sm hover:bg-red-600">Confirm Delete</button>
          <button onClick={onClose} className="flex-1 bg-gray-100 text-gray-700 rounded-lg py-2 text-sm hover:bg-gray-200">Cancel</button>
        </div>
      </div>
    </div>
  )
}

// ── Main Admin page ────────────────────────────────────────────────
export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token'))
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [search, setSearch] = useState('')
  const [serverError, setServerError] = useState(false)

  const loadAddresses = useCallback(async () => {
    if (!token) return
    setLoading(true); setServerError(false)
    try {
      setAddresses(await apiFetch('/api/admin/addresses', {}, token))
    } catch (e) {
      if (e.message === 'Unauthorized' || e.message === 'Invalid token') {
        localStorage.removeItem('admin_token'); setToken(null)
      } else setServerError(true)
    }
    setLoading(false)
  }, [token])

  useEffect(() => { loadAddresses() }, [loadAddresses])

  const logout = () => { localStorage.removeItem('admin_token'); setToken(null) }

  if (!token) return <LoginScreen onLogin={t => setToken(t)} />

  if (selected) return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <AdminHeader onLogout={logout} />
      <AddressDetail address={selected} token={token} onBack={() => { setSelected(null); loadAddresses() }} />
    </div>
  )

  const filtered = addresses.filter(a =>
    a.address.toLowerCase().includes(search.toLowerCase()) ||
    a.label?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader onLogout={logout} />

      <div className="p-4 max-w-2xl mx-auto">
        {serverError && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-4 text-sm">
            ⚠️ Cannot connect to backend. Make sure the server is running:<br />
            <code className="font-mono text-xs bg-red-100 px-1 rounded">npm run server</code>
          </div>
        )}

        {/* Top bar */}
        <div className="flex items-center gap-3 mb-4">
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400 bg-white"
            placeholder="Search addresses or labels..." />
          <button onClick={() => setShowAddModal(true)}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-600 flex-shrink-0">
            + Add Address
          </button>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            ['Total Addresses', addresses.length, 'text-gray-800'],
            ['Total TXs', addresses.reduce((s,a)=>s+(a.tx_count||0),0), 'text-blue-600'],
            ['Total Balance', addresses.reduce((s,a)=>s+a.balance,0), 'text-green-600', true],
          ].map(([lbl,val,cls,isBtc]) => (
            <div key={lbl} className="bg-white rounded-xl border border-gray-200 p-3 text-center">
              <div className="text-xs text-gray-400 mb-1">{lbl}</div>
              <div className={`font-semibold ${cls} text-sm`}>{isBtc ? satsToBtc(val) + ' BTC' : val}</div>
            </div>
          ))}
        </div>

        {/* Address list */}
        {loading && <div className="text-center text-gray-400 py-8">Loading...</div>}
        {!loading && filtered.length === 0 && !serverError && (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
            <div className="text-4xl mb-3">₿</div>
            <div className="font-medium mb-1">No addresses yet</div>
            <div className="text-sm">Click "+ Add Address" to create custom transaction history</div>
          </div>
        )}
        <div className="space-y-2">
          {filtered.map(addr => (
            <button key={addr.address} onClick={() => setSelected(addr.address)}
              className="w-full bg-white rounded-xl border border-gray-200 p-4 text-left hover:border-blue-300 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  {addr.label && <div className="font-medium text-gray-800 mb-0.5">{addr.label}</div>}
                  <div className="text-blue-400 text-xs font-mono truncate">{addr.address}</div>
                  {addr.note && <div className="text-xs text-gray-400 mt-1 truncate">📝 {addr.note}</div>}
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-green-600 font-mono text-sm font-medium">{satsToBtc(addr.balance)}</div>
                  <div className="text-xs text-gray-400">{addr.tx_count} tx{addr.tx_count !== 1 ? 's' : ''}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {showAddModal && (
        <AddressModal token={token}
          onSave={() => { setShowAddModal(false); loadAddresses() }}
          onClose={() => setShowAddModal(false)} />
      )}
    </div>
  )
}

function AdminHeader({ onLogout }) {
  return (
    <div className="bg-[#0d1421] text-white px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-full bg-[#f7931a] flex items-center justify-center">
          <span className="text-white font-bold text-xs">₿</span>
        </div>
        <div>
          <span className="font-semibold text-sm">BtcScan</span>
          <span className="text-gray-400 text-xs ml-2">Admin Panel</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Link to="/" className="text-gray-400 hover:text-white text-xs">← Explorer</Link>
        <button onClick={onLogout} className="text-gray-400 hover:text-white text-xs border border-gray-600 px-2 py-1 rounded hover:border-gray-400">Logout</button>
      </div>
    </div>
  )
}
