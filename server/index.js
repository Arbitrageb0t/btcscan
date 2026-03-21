import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'btcscan-secret-2024'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'

const db = new Database(join(__dirname, 'btcscan.db'))
db.exec(`
  CREATE TABLE IF NOT EXISTS addresses (
    address TEXT PRIMARY KEY,
    label TEXT DEFAULT '',
    balance INTEGER DEFAULT 0,
    total_received INTEGER DEFAULT 0,
    total_sent INTEGER DEFAULT 0,
    note TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    address TEXT NOT NULL,
    txid TEXT NOT NULL,
    type TEXT DEFAULT 'received',
    amount INTEGER DEFAULT 0,
    fee INTEGER DEFAULT 0,
    block_height INTEGER,
    confirmed INTEGER DEFAULT 1,
    date TEXT,
    note TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (address) REFERENCES addresses(address) ON DELETE CASCADE
  );
`)

app.use(cors())
app.use(express.json())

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

// ── Public lookup ────────────────────────────────────────────────────
app.get('/api/address/:address', (req, res) => {
  const addr = db.prepare('SELECT * FROM addresses WHERE address = ?').get(req.params.address)
  if (!addr) return res.status(404).json({ error: 'Not found' })
  const txs = db.prepare('SELECT * FROM transactions WHERE address = ? ORDER BY date DESC').all(req.params.address)
  res.json({ ...addr, transactions: txs })
})

// ── Admin: addresses ─────────────────────────────────────────────────
app.get('/api/admin/addresses', requireAuth, (req, res) => {
  const rows = db.prepare(`
    SELECT a.*, (SELECT COUNT(*) FROM transactions t WHERE t.address = a.address) AS tx_count
    FROM addresses a ORDER BY updated_at DESC
  `).all()
  res.json(rows)
})

app.get('/api/admin/addresses/:address', requireAuth, (req, res) => {
  const addr = db.prepare('SELECT * FROM addresses WHERE address = ?').get(req.params.address)
  if (!addr) return res.status(404).json({ error: 'Not found' })
  const txs = db.prepare('SELECT * FROM transactions WHERE address = ? ORDER BY date DESC').all(req.params.address)
  res.json({ ...addr, transactions: txs })
})

app.post('/api/admin/addresses', requireAuth, (req, res) => {
  const { address, label, balance, total_received, total_sent, note } = req.body
  if (!address) return res.status(400).json({ error: 'address required' })
  db.prepare(`
    INSERT INTO addresses (address, label, balance, total_received, total_sent, note, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(address) DO UPDATE SET
      label=excluded.label, balance=excluded.balance,
      total_received=excluded.total_received, total_sent=excluded.total_sent,
      note=excluded.note, updated_at=datetime('now')
  `).run(address, label||'', balance||0, total_received||0, total_sent||0, note||'')
  res.json({ ok: true })
})

app.delete('/api/admin/addresses/:address', requireAuth, (req, res) => {
  db.prepare('DELETE FROM addresses WHERE address = ?').run(req.params.address)
  res.json({ ok: true })
})

// ── Admin: transactions ──────────────────────────────────────────────
app.post('/api/admin/addresses/:address/txs', requireAuth, (req, res) => {
  const { address } = req.params
  const { txid, type, amount, fee, block_height, confirmed, date, note } = req.body
  if (!txid) return res.status(400).json({ error: 'txid required' })
  db.prepare(`
    INSERT INTO transactions (address, txid, type, amount, fee, block_height, confirmed, date, note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(address, txid, type||'received', amount||0, fee||0, block_height||null, confirmed??1, date||new Date().toISOString(), note||'')
  res.json({ ok: true })
})

app.put('/api/admin/txs/:id', requireAuth, (req, res) => {
  const { txid, type, amount, fee, block_height, confirmed, date, note } = req.body
  db.prepare(`UPDATE transactions SET txid=?,type=?,amount=?,fee=?,block_height=?,confirmed=?,date=?,note=? WHERE id=?`)
    .run(txid, type, amount, fee, block_height, confirmed?1:0, date, note, req.params.id)
  res.json({ ok: true })
})

app.delete('/api/admin/txs/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM transactions WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

app.listen(PORT, () => console.log(`✅ BtcScan API → http://localhost:${PORT}\n   Admin password: ${ADMIN_PASSWORD}`))
