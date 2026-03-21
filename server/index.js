import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'btcscan-secret-2024'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'
const DB_FILE = process.env.DB_FILE || join(__dirname, 'db.json')

// ── Pure JSON database ───────────────────────────────────────────────
function readDb() {
  if (!existsSync(DB_FILE)) return { addresses: {}, txs: {}, nextTxId: 1 }
  try { return JSON.parse(readFileSync(DB_FILE, 'utf8')) }
  catch { return { addresses: {}, txs: {}, nextTxId: 1 } }
}
function writeDb(data) {
  writeFileSync(DB_FILE, JSON.stringify(data, null, 2))
}

app.use(cors())
app.use(express.json())

// ── Auth middleware ──────────────────────────────────────────────────
function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Unauthorized' })
  try { req.user = jwt.verify(token, JWT_SECRET); next() }
  catch { res.status(401).json({ error: 'Invalid token' }) }
}

// ── Auth ─────────────────────────────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  if (req.body.password !== ADMIN_PASSWORD)
    return res.status(401).json({ error: 'Wrong password' })
  res.json({ token: jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '24h' }) })
})

// ── Public: lookup address ───────────────────────────────────────────
app.get('/api/address/:address', (req, res) => {
  const db = readDb()
  const addr = db.addresses[req.params.address]
  if (!addr) return res.status(404).json({ error: 'Not found' })
  const txs = Object.values(db.txs)
    .filter(t => t.address === req.params.address)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
  res.json({ ...addr, transactions: txs })
})

// ── Public: lookup transaction ───────────────────────────────────────
app.get('/api/tx/:txid', (req, res) => {
  const db = readDb()
  const tx = Object.values(db.txs).find(t => t.txid === req.params.txid)
  if (!tx) return res.status(404).json({ error: 'Not found' })
  res.json(tx)
})

// ── Admin: list addresses ────────────────────────────────────────────
app.get('/api/admin/addresses', requireAuth, (req, res) => {
  const db = readDb()
  const result = Object.values(db.addresses).map(addr => ({
    ...addr,
    tx_count: Object.values(db.txs).filter(t => t.address === addr.address).length
  })).sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
  res.json(result)
})

// ── Admin: get single address ────────────────────────────────────────
app.get('/api/admin/addresses/:address', requireAuth, (req, res) => {
  const db = readDb()
  const addr = db.addresses[req.params.address]
  if (!addr) return res.status(404).json({ error: 'Not found' })
  const txs = Object.values(db.txs)
    .filter(t => t.address === req.params.address)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
  res.json({ ...addr, transactions: txs })
})

// ── Admin: create/update address ─────────────────────────────────────
app.post('/api/admin/addresses', requireAuth, (req, res) => {
  const { address, label, balance, total_received, total_sent, note } = req.body
  if (!address) return res.status(400).json({ error: 'address required' })
  const db = readDb()
  const existing = db.addresses[address]
  db.addresses[address] = {
    address, label: label || '', balance: balance || 0,
    total_received: total_received || 0, total_sent: total_sent || 0,
    note: note || '',
    created_at: existing?.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
  writeDb(db)
  res.json({ ok: true })
})

// ── Admin: delete address ────────────────────────────────────────────
app.delete('/api/admin/addresses/:address', requireAuth, (req, res) => {
  const db = readDb()
  delete db.addresses[req.params.address]
  // Delete all txs for this address
  Object.keys(db.txs).forEach(id => {
    if (db.txs[id].address === req.params.address) delete db.txs[id]
  })
  writeDb(db)
  res.json({ ok: true })
})

// ── Admin: add transaction ───────────────────────────────────────────
app.post('/api/admin/addresses/:address/txs', requireAuth, (req, res) => {
  const { address } = req.params
  const { txid, type, amount, fee, block_height, confirmed, date, note } = req.body
  if (!txid) return res.status(400).json({ error: 'txid required' })
  const db = readDb()
  const id = db.nextTxId++
  db.txs[id] = {
    id, address, txid, type: type || 'received',
    amount: amount || 0, fee: fee || 0,
    block_height: block_height || null,
    confirmed: confirmed ?? 1,
    date: date || new Date().toISOString(),
    note: note || '',
    created_at: new Date().toISOString()
  }
  writeDb(db)
  res.json({ ok: true })
})

// ── Admin: update transaction ────────────────────────────────────────
app.put('/api/admin/txs/:id', requireAuth, (req, res) => {
  const db = readDb()
  const id = req.params.id
  if (!db.txs[id]) return res.status(404).json({ error: 'Not found' })
  db.txs[id] = { ...db.txs[id], ...req.body }
  writeDb(db)
  res.json({ ok: true })
})

// ── Admin: delete transaction ────────────────────────────────────────
app.delete('/api/admin/txs/:id', requireAuth, (req, res) => {
  const db = readDb()
  delete db.txs[req.params.id]
  writeDb(db)
  res.json({ ok: true })
})

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true }))

app.listen(PORT, () => {
  console.log(`✅ BtcScan API → http://localhost:${PORT}`)
  console.log(`   Admin password: ${ADMIN_PASSWORD}`)
})
