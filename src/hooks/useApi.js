import { useState, useEffect, useRef, useCallback } from 'react'
import axios from 'axios'
import {
  mockBlocks,
  mockFees,
  mockMempool,
  mockPrice,
  mockPriceChart,
  mockPools,
  mockRecentTxs,
  mockBlockchainStats,
  mockNetworkStats,
  mockNodes,
} from '../utils/mockData'

const MEMPOOL_BASE = 'https://mempool.space/api'
const COINGECKO_BASE = 'https://api.coingecko.com/api/v3'

async function fetchWithFallback(url, fallback) {
  try {
    const res = await axios.get(url, { timeout: 8000 })
    return res.data
  } catch (e) {
    console.warn(`API fetch failed for ${url}, using mock data`, e.message)
    return fallback
  }
}

export function useBlocks(interval = 30000) {
  const [blocks, setBlocks] = useState(mockBlocks)
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    const data = await fetchWithFallback(`${MEMPOOL_BASE}/v1/blocks`, mockBlocks)
    if (Array.isArray(data) && data.length > 0) setBlocks(data.slice(0, 8))
    setLoading(false)
  }, [])

  useEffect(() => {
    fetch()
    const id = setInterval(fetch, interval)
    return () => clearInterval(id)
  }, [fetch, interval])

  return { blocks, loading }
}

export function useFees(interval = 15000) {
  const [fees, setFees] = useState(mockFees)

  const fetch = useCallback(async () => {
    const data = await fetchWithFallback(`${MEMPOOL_BASE}/v1/fees/recommended`, mockFees)
    if (data && data.fastestFee !== undefined) setFees(data)
  }, [])

  useEffect(() => {
    fetch()
    const id = setInterval(fetch, interval)
    return () => clearInterval(id)
  }, [fetch, interval])

  return { fees }
}

export function useMempool(interval = 15000) {
  const [mempool, setMempool] = useState(mockMempool)

  const fetch = useCallback(async () => {
    const data = await fetchWithFallback(`${MEMPOOL_BASE}/mempool`, mockMempool)
    if (data && data.count !== undefined) setMempool(data)
  }, [])

  useEffect(() => {
    fetch()
    const id = setInterval(fetch, interval)
    return () => clearInterval(id)
  }, [fetch, interval])

  return { mempool }
}

export function usePrice(interval = 60000) {
  const [price, setPrice] = useState(mockPrice.bitcoin)

  const fetch = useCallback(async () => {
    const data = await fetchWithFallback(
      `${COINGECKO_BASE}/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_high_24h=true&include_low_24h=true`,
      mockPrice
    )
    if (data && data.bitcoin) setPrice(data.bitcoin)
  }, [])

  useEffect(() => {
    fetch()
    const id = setInterval(fetch, interval)
    return () => clearInterval(id)
  }, [fetch, interval])

  return { price }
}

export function usePriceChart(interval = 300000) {
  const [chartData, setChartData] = useState(mockPriceChart.prices)

  const fetch = useCallback(async () => {
    const data = await fetchWithFallback(
      `${COINGECKO_BASE}/coins/bitcoin/market_chart?vs_currency=usd&days=1&interval=hourly`,
      mockPriceChart
    )
    if (data && data.prices && data.prices.length > 0) setChartData(data.prices)
  }, [])

  useEffect(() => {
    fetch()
    const id = setInterval(fetch, interval)
    return () => clearInterval(id)
  }, [fetch, interval])

  return { chartData }
}

export function usePools(interval = 300000) {
  const [pools, setPools] = useState(mockPools)

  const fetch = useCallback(async () => {
    const data = await fetchWithFallback(`${MEMPOOL_BASE}/v1/mining/pools/1w`, mockPools)
    if (data && data.pools) setPools(data)
  }, [])

  useEffect(() => {
    fetch()
    const id = setInterval(fetch, interval)
    return () => clearInterval(id)
  }, [fetch, interval])

  return { pools }
}

export function useRecentTxs(interval = 10000) {
  const [txs, setTxs] = useState(mockRecentTxs)

  const fetch = useCallback(async () => {
    const data = await fetchWithFallback(`${MEMPOOL_BASE}/mempool/recent`, null)
    if (Array.isArray(data) && data.length > 0) {
      setTxs(data.slice(0, 10))
    }
  }, [])

  useEffect(() => {
    fetch()
    const id = setInterval(fetch, interval)
    return () => clearInterval(id)
  }, [fetch, interval])

  return { txs }
}

export function useBlockchainStats() {
  const [stats] = useState(mockBlockchainStats)
  return { stats }
}

export function useNetworkStats() {
  const [stats, setStats] = useState(mockNetworkStats)

  const fetch = useCallback(async () => {
    try {
      const [hashStats] = await Promise.allSettled([
        axios.get(`${MEMPOOL_BASE}/v1/mining/hashrate/3d`, { timeout: 8000 }),
      ])
      if (hashStats.status === 'fulfilled' && hashStats.value.data) {
        const d = hashStats.value.data
        if (d.currentHashrate) {
          setStats(prev => ({ ...prev, hashrate: d.currentHashrate }))
        }
        if (d.currentDifficulty) {
          setStats(prev => ({ ...prev, difficulty: d.currentDifficulty }))
        }
      }
    } catch (e) {
      console.warn('Network stats fetch failed, using mock data')
    }
  }, [])

  useEffect(() => {
    fetch()
  }, [fetch])

  return { stats }
}

export function useNodes() {
  const [nodes] = useState(mockNodes)
  return { nodes }
}

export function useTimer(lastBlockTimestamp) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!lastBlockTimestamp) return
    const ts = lastBlockTimestamp < 1e12 ? lastBlockTimestamp * 1000 : lastBlockTimestamp

    const update = () => {
      const diff = Math.floor((Date.now() - ts) / 1000)
      setElapsed(diff)
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [lastBlockTimestamp])

  return elapsed
}
