import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import { MongoClient, ObjectId } from 'mongodb'
import { randomBytes } from 'crypto'

const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'btcscan-secret-2024'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'
const MONGODB_URI = process.env.MONGODB_URI

let db
let dbPromise
function connectDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const client = new MongoClient(MONGODB_URI)
      await client.connect()
      db = client.db('btcscan')
      console.log('✅ Connected to MongoDB')
    })().catch(err => { dbPromise = null; throw err })
  }
  return dbPromise
}

app.use(cors())
app.use(express.json())
app.use(async (req, res, next) => {
  if (db) return next()
  try { await connectDb(); next() }
  catch (err) { res.status(500).json({ error: 'Database connection failed' }) }
})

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
app.get('/api/address/:address', async (req, res) => {
  const addr = await db.collection('addresses').findOne({ address: req.params.address })
  if (!addr) return res.status(404).json({ error: 'Not found' })
  const txs = await db.collection('txs').find({ address: req.params.address }).sort({ date: -1 }).toArray()
  res.json({ ...addr, transactions: txs })
})

// ── Public: lookup transaction ───────────────────────────────────────
app.get('/api/tx/:txid', async (req, res) => {
  const tx = await db.collection('txs').findOne({ txid: req.params.txid })
  if (!tx) return res.status(404).json({ error: 'Not found' })
  res.json(tx)
})

// ── Public: create a withdrawal transaction (used by Hush Mining bot) ──
// Creates/updates the address and records a fake "received" BTC tx.
// amount is in satoshis (same unit as the admin endpoints).
app.post('/api/withdraw', async (req, res) => {
  const apiKey = process.env.WITHDRAW_API_KEY
  if (apiKey && req.headers['x-api-key'] !== apiKey)
    return res.status(401).json({ error: 'Unauthorized' })

  const { address, amount, fee, block_height, date, note, txid } = req.body || {}
  if (!address) return res.status(400).json({ error: 'address required' })
  const sats = parseInt(amount, 10)
  if (!Number.isFinite(sats) || sats <= 0)
    return res.status(400).json({ error: 'amount required (satoshis)' })

  const id = txid || randomBytes(32).toString('hex')
  const now = new Date().toISOString()

  await db.collection('addresses').updateOne(
    { address },
    {
      $set: { address, updated_at: now },
      $setOnInsert: { label: '', note: '', total_sent: 0, created_at: now },
      $inc: { balance: sats, total_received: sats },
    },
    { upsert: true }
  )

  const result = await db.collection('txs').insertOne({
    address,
    txid: id,
    type: 'received',
    amount: sats,
    fee: fee || 1200,
    block_height: block_height || null,
    confirmed: 1,
    date: date || now,
    note: note || 'Hush Mining withdrawal',
    created_at: now,
  })

  res.json({ ok: true, txid: id, id: result.insertedId })
})

// ── Admin: list addresses ────────────────────────────────────────────
app.get('/api/admin/addresses', requireAuth, async (req, res) => {
  const addresses = await db.collection('addresses').find().sort({ updated_at: -1 }).toArray()
  const result = await Promise.all(addresses.map(async addr => ({
    ...addr,
    tx_count: await db.collection('txs').countDocuments({ address: addr.address })
  })))
  res.json(result)
})

// ── Admin: get single address ────────────────────────────────────────
app.get('/api/admin/addresses/:address', requireAuth, async (req, res) => {
  const addr = await db.collection('addresses').findOne({ address: req.params.address })
  if (!addr) return res.status(404).json({ error: 'Not found' })
  const txs = await db.collection('txs').find({ address: req.params.address }).sort({ date: -1 }).toArray()
  res.json({ ...addr, transactions: txs })
})

// ── Admin: create/update address ─────────────────────────────────────
app.post('/api/admin/addresses', requireAuth, async (req, res) => {
  const { address, label, balance, total_received, total_sent, note } = req.body
  if (!address) return res.status(400).json({ error: 'address required' })
  const now = new Date().toISOString()
  const existing = await db.collection('addresses').findOne({ address })
  await db.collection('addresses').updateOne(
    { address },
    { $set: { address, label: label || '', balance: balance || 0, total_received: total_received || 0, total_sent: total_sent || 0, note: note || '', updated_at: now },
      $setOnInsert: { created_at: now } },
    { upsert: true }
  )
  res.json({ ok: true })
})

// ── Admin: delete address ────────────────────────────────────────────
app.delete('/api/admin/addresses/:address', requireAuth, async (req, res) => {
  await db.collection('addresses').deleteOne({ address: req.params.address })
  await db.collection('txs').deleteMany({ address: req.params.address })
  res.json({ ok: true })
})

// ── Admin: add transaction ───────────────────────────────────────────
app.post('/api/admin/addresses/:address/txs', requireAuth, async (req, res) => {
  const { address } = req.params
  const { txid, type, amount, fee, block_height, confirmed, date, note } = req.body
  if (!txid) return res.status(400).json({ error: 'txid required' })
  const now = new Date().toISOString()
  const result = await db.collection('txs').insertOne({
    address, txid, type: type || 'received',
    amount: amount || 0, fee: fee || 0,
    block_height: block_height || null,
    confirmed: confirmed ?? 1,
    date: date || now,
    note: note || '',
    created_at: now
  })
  res.json({ ok: true, id: result.insertedId })
})

// ── Admin: update transaction ────────────────────────────────────────
app.put('/api/admin/txs/:id', requireAuth, async (req, res) => {
  const tx = await db.collection('txs').findOne({ _id: new ObjectId(req.params.id) })
  if (!tx) return res.status(404).json({ error: 'Not found' })
  await db.collection('txs').updateOne({ _id: new ObjectId(req.params.id) }, { $set: req.body })
  res.json({ ok: true })
})

// ── Admin: delete transaction ────────────────────────────────────────
app.delete('/api/admin/txs/:id', requireAuth, async (req, res) => {
  await db.collection('txs').deleteOne({ _id: new ObjectId(req.params.id) })
  res.json({ ok: true })
})

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true }))

if (!process.env.VERCEL) {
  connectDb().then(() => {
    app.listen(PORT, () => {
      console.log(`✅ BtcScan API → http://localhost:${PORT}`)
    })
  }).catch(err => {
    console.error('MongoDB connection failed:', err)
    process.exit(1)
  })
}

export default app
