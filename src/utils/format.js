/**
 * Format number with space as thousands separator (European style)
 * e.g. 938264 => "938 264"
 */
export function formatNum(num) {
  if (num === null || num === undefined || isNaN(num)) return '—'
  return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

/**
 * Format BTC amount
 */
export function formatBTC(sats) {
  if (sats === null || sats === undefined) return '—'
  return (sats / 1e8).toFixed(8).replace(/\.?0+$/, '')
}

/**
 * Format USD price
 */
export function formatUSD(amount) {
  if (amount === null || amount === undefined) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/**
 * Format large numbers with K/M suffix
 */
export function formatCompact(num) {
  if (!num) return '0'
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B'
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M'
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K'
  return num.toString()
}

/**
 * Format hashrate
 */
export function formatHashrate(hashrate) {
  if (!hashrate) return '—'
  if (hashrate >= 1e18) return (hashrate / 1e18).toFixed(2) + ' EH/s'
  if (hashrate >= 1e15) return (hashrate / 1e15).toFixed(2) + ' PH/s'
  if (hashrate >= 1e12) return (hashrate / 1e12).toFixed(2) + ' TH/s'
  if (hashrate >= 1e9) return (hashrate / 1e9).toFixed(2) + ' GH/s'
  return hashrate.toFixed(2) + ' H/s'
}

/**
 * Format difficulty
 */
export function formatDifficulty(diff) {
  if (!diff) return '—'
  if (diff >= 1e12) return (diff / 1e12).toFixed(2) + ' T'
  if (diff >= 1e9) return (diff / 1e9).toFixed(2) + ' G'
  return diff.toFixed(2)
}

/**
 * Format time ago
 */
export function timeAgo(timestamp) {
  const now = Date.now()
  const ts = typeof timestamp === 'number' && timestamp < 1e12 ? timestamp * 1000 : timestamp
  const diff = Math.floor((now - ts) / 1000)

  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

/**
 * Format seconds into HH MM SS
 */
export function formatHMS(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return {
    hours: String(h).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
  }
}

/**
 * Truncate hash for display
 */
export function truncateHash(hash, start = 8, end = 8) {
  if (!hash) return '—'
  if (hash.length <= start + end + 3) return hash
  return `${hash.slice(0, start)}...${hash.slice(-end)}`
}

/**
 * Format bytes
 */
export function formatBytes(bytes) {
  if (!bytes) return '0 B'
  if (bytes >= 1e9) return (bytes / 1e9).toFixed(2) + ' GB'
  if (bytes >= 1e6) return (bytes / 1e6).toFixed(2) + ' MB'
  if (bytes >= 1e3) return (bytes / 1e3).toFixed(2) + ' KB'
  return bytes + ' B'
}

/**
 * Format fee rate
 */
export function formatFeeRate(rate) {
  if (rate === null || rate === undefined) return '—'
  return rate.toFixed(2) + ' sat/vB'
}
