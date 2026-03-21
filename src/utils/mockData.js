/**
 * Mock/fallback data for when APIs are unavailable
 */

export const mockBlocks = [
  {
    id: '000000000000000000037a5b8c6e3f2d1a9b4c7e5f8a2b3d6e9f1c4a7b0d3e6',
    height: 938264,
    timestamp: Date.now() / 1000 - 420,
    tx_count: 3049,
    size: 1485234,
    weight: 3993421,
    extras: { pool: { name: 'Foundry USA', slug: 'foundryusa' } },
    medianFee: 12.5,
  },
  {
    id: '000000000000000000028b4a7c5e2f1d0a9b3c6e4f7a1b2d5e8f0c3a6b9d2e5',
    height: 938263,
    timestamp: Date.now() / 1000 - 1320,
    tx_count: 2876,
    size: 1392841,
    weight: 3821034,
    extras: { pool: { name: 'AntPool', slug: 'antpool' } },
    medianFee: 11.8,
  },
  {
    id: '000000000000000000019c3b6d4f2e1a0b8c2d5f3e6a0b1c4d7e9f2a5b8c1d4',
    height: 938262,
    timestamp: Date.now() / 1000 - 2100,
    tx_count: 3241,
    size: 1521987,
    weight: 3976543,
    extras: { pool: { name: 'F2Pool', slug: 'f2pool' } },
    medianFee: 13.2,
  },
  {
    id: '000000000000000000010d2a5c3f1e0b9c1d4f2e5a9b0c3d6e8f1a4b7c0d3e6',
    height: 938261,
    timestamp: Date.now() / 1000 - 2940,
    tx_count: 2654,
    size: 1298765,
    weight: 3645321,
    extras: { pool: { name: 'SpiderPool', slug: 'spiderpool' } },
    medianFee: 10.9,
  },
  {
    id: '000000000000000000001e1a4b2d0c9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3',
    height: 938260,
    timestamp: Date.now() / 1000 - 3780,
    tx_count: 2987,
    size: 1456234,
    weight: 3901234,
    extras: { pool: { name: 'ViaBTC', slug: 'viabtc' } },
    medianFee: 12.1,
  },
]

export const mockFees = {
  fastestFee: 15,
  halfHourFee: 12,
  hourFee: 8,
  economyFee: 5,
  minimumFee: 1,
}

export const mockMempool = {
  count: 12453,
  vsize: 8234567,
  total_fee: 45678901,
  fee_histogram: [
    [1, 234],
    [2, 456],
    [5, 789],
    [10, 1234],
    [20, 987],
    [50, 456],
    [100, 234],
    [200, 123],
  ],
}

export const mockPrice = {
  bitcoin: {
    usd: 70385.72,
    usd_24h_change: 1.07,
    usd_24h_vol: 28456789012,
    usd_market_cap: 1385234567890,
  },
}

export const mockPriceChart = {
  prices: Array.from({ length: 24 }, (_, i) => {
    const base = 69000
    const variation = Math.sin(i * 0.5) * 1000 + Math.random() * 500
    return [Date.now() - (23 - i) * 3600000, base + variation]
  }),
}

export const mockPools = {
  pools: [
    { name: 'Foundry USA', slug: 'foundryusa', blockCount: 178, rank: 1, emptyBlocks: 2 },
    { name: 'AntPool', slug: 'antpool', blockCount: 69, rank: 2, emptyBlocks: 1 },
    { name: 'F2Pool', slug: 'f2pool', blockCount: 63, rank: 3, emptyBlocks: 0 },
    { name: 'SpiderPool', slug: 'spiderpool', blockCount: 41, rank: 4, emptyBlocks: 3 },
    { name: 'ViaBTC', slug: 'viabtc', blockCount: 41, rank: 5, emptyBlocks: 1 },
    { name: 'Binance Pool', slug: 'binancepool', blockCount: 28, rank: 6, emptyBlocks: 0 },
    { name: 'BTC.com', slug: 'btccom', blockCount: 24, rank: 7, emptyBlocks: 1 },
    { name: 'MARA Pool', slug: 'marapool', blockCount: 20, rank: 8, emptyBlocks: 0 },
    { name: 'Unknown', slug: 'unknown', blockCount: 87, rank: 9, emptyBlocks: 8 },
  ],
  blockCount: 500,
  lastEstimatedHashrate: 654321098765432,
}

export const mockRecentTxs = [
  {
    txid: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
    fee: 12500,
    weight: 572,
    value: 234567890,
    segwit: true,
    rbf: true,
    feeRate: 21.85,
  },
  {
    txid: 'b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3',
    fee: 8750,
    weight: 844,
    value: 156789012,
    segwit: true,
    rbf: false,
    feeRate: 10.37,
  },
  {
    txid: 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4',
    fee: 5430,
    weight: 454,
    value: 89012345,
    segwit: false,
    rbf: true,
    feeRate: 11.96,
  },
  {
    txid: 'd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5',
    fee: 21000,
    weight: 1448,
    value: 987654321,
    segwit: true,
    rbf: false,
    feeRate: 14.50,
  },
  {
    txid: 'e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6',
    fee: 3200,
    weight: 356,
    value: 45678901,
    segwit: true,
    rbf: true,
    feeRate: 8.99,
  },
  {
    txid: 'f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7',
    fee: 15600,
    weight: 682,
    value: 345678901,
    segwit: false,
    rbf: false,
    feeRate: 22.87,
  },
  {
    txid: 'a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8',
    fee: 6800,
    weight: 736,
    value: 78901234,
    segwit: true,
    rbf: false,
    feeRate: 9.24,
  },
]

export const mockDoubleSpends = [
  {
    id: 1,
    pendingTx: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
    confirmedTx: 'b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3',
    amount: 0.5,
  },
  {
    id: 2,
    pendingTx: 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4',
    confirmedTx: 'd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5',
    amount: 1.23,
  },
]

export const mockBlockchainStats = {
  blocks: 938264,
  transactions: 987654321,
  addresses: 123456789,
  unspentOutputs: 87654321,
  blockchainSize: 567890123456,
  circulatingSupply: 19678234,
  distribution: [
    { label: '0 - 0.001 BTC', count: 45234567, pct: 36.7 },
    { label: '0.001 - 0.01 BTC', count: 28901234, pct: 23.5 },
    { label: '0.01 - 0.1 BTC', count: 21456789, pct: 17.4 },
    { label: '0.1 - 1 BTC', count: 14567890, pct: 11.8 },
    { label: '1 - 10 BTC', count: 8901234, pct: 7.2 },
    { label: '10 - 100 BTC', count: 2345678, pct: 1.9 },
    { label: '100+ BTC', count: 1123456, pct: 0.9 },
  ],
}

export const mockNetworkStats = {
  hashrate: 654321098765432,
  difficulty: 86871722279470,
  nextDifficultyEstimate: 89234567890123,
  difficultyAdjustTime: Date.now() / 1000 + 864000,
  avgBlockTime: 598,
  avgBlockSize: 1485234,
  blocksCount24h: 144,
  blockReward: 312500000,
  halvingBlock: 1050000,
  currentBlock: 938264,
}

export const mockNodes = {
  discovered: 16842,
  countries: [
    { name: 'United States', code: 'US', count: 3245, pct: 19.3 },
    { name: 'Germany', code: 'DE', count: 1876, pct: 11.1 },
    { name: 'France', code: 'FR', count: 987, pct: 5.9 },
    { name: 'Netherlands', code: 'NL', count: 876, pct: 5.2 },
    { name: 'United Kingdom', code: 'GB', count: 765, pct: 4.5 },
    { name: 'China', code: 'CN', count: 654, pct: 3.9 },
    { name: 'Canada', code: 'CA', count: 543, pct: 3.2 },
    { name: 'Russia', code: 'RU', count: 432, pct: 2.6 },
  ],
}

export const exchangePrices = [
  { name: 'Bitfinex', price: 70412.5, change: 0.89, color: '#22c55e' },
  { name: 'Binance', price: 70389.3, change: 1.12, color: '#22c55e' },
  { name: 'CoinEx', price: 70356.8, change: -0.23, color: '#ef4444' },
  { name: 'Kraken', price: 70401.2, change: 1.05, color: '#22c55e' },
  { name: 'Huobi', price: 70378.9, change: 0.67, color: '#22c55e' },
  { name: 'HitBTC', price: 70445.6, change: 1.58, color: '#f59e0b' },
]
