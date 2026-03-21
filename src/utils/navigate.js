// Detect what kind of search query and return the route path
export function searchToPath(q) {
  const trimmed = q.trim()
  if (!trimmed) return null
  // Bitcoin address
  if (/^(1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,90}$/.test(trimmed)) return `/address/${trimmed}`
  // Block height (pure digits)
  if (/^\d+$/.test(trimmed)) return `/block/${trimmed}`
  // TX or block hash (64 hex chars)
  if (/^[a-fA-F0-9]{64}$/.test(trimmed)) return `/tx/${trimmed}`
  return null
}
