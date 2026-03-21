import React, { useMemo } from 'react'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import { formatHashrate, formatDifficulty, formatNum, formatBytes } from '../utils/format'

ChartJS.register(ArcElement, Tooltip, Legend)

const POOL_DISTRIBUTION = [
  { name: 'Foundry USA', pct: 35.6, color: '#3b82f6' },
  { name: 'AntPool', pct: 13.8, color: '#f59e0b' },
  { name: 'F2Pool', pct: 12.5, color: '#22c55e' },
  { name: 'SpiderPool', pct: 8.1, color: '#a78bfa' },
  { name: 'ViaBTC', pct: 8.1, color: '#ec4899' },
  { name: 'Unknown', pct: 17.5, color: '#6b7280' },
  { name: 'Others', pct: 4.4, color: '#64748b' },
]

function secondsToDuration(seconds) {
  if (!seconds) return '—'
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  if (d > 0) return `${d}d ${h}h`
  const m = Math.floor((seconds % 3600) / 60)
  return `${h}h ${m}m`
}

function formatBlockReward(sats) {
  return (sats / 1e8).toFixed(4) + ' BTC'
}

function halvingCountdown(currentBlock, halvingBlock) {
  const remaining = halvingBlock - currentBlock
  if (remaining <= 0) return 'Completed'
  const approxDays = Math.round(remaining * 10 / 1440)
  return `${formatNum(remaining)} blocks (~${approxDays} days)`
}

export default function POWAndEmission({ stats, pools }) {
  const donutData = useMemo(() => {
    const poolList = pools?.pools
    let distribution = POOL_DISTRIBUTION

    if (poolList && poolList.length > 0 && pools.blockCount) {
      const total = pools.blockCount
      distribution = poolList.slice(0, 7).map((p, i) => ({
        name: p.name,
        pct: parseFloat(((p.blockCount / total) * 100).toFixed(1)),
        color: POOL_DISTRIBUTION[i]?.color || '#6b7280',
      }))
    }

    return {
      labels: distribution.map(p => p.name),
      datasets: [{
        data: distribution.map(p => p.pct),
        backgroundColor: distribution.map(p => p.color),
        borderWidth: 0,
      }],
      distribution,
    }
  }, [pools])

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.label}: ${ctx.parsed}%`,
        },
      },
    },
    cutout: '60%',
  }

  return (
    <section className="bg-white">
      {/* Section header */}
      <div className="bg-gray-100 px-4 py-2.5">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Last 24h POW and emission
        </span>
      </div>

      {/* Hashrate | Difficulty */}
      <div className="flex border-b border-gray-100">
        <div className="flex-1 px-4 py-4 border-r border-gray-100">
          <div className="text-xl font-bold text-gray-900">
            {formatHashrate(stats?.hashrate)}
          </div>
          <div className="text-gray-400 text-xs mt-1 uppercase tracking-wide">Hashrate</div>
        </div>
        <div className="flex-1 px-4 py-4">
          <div className="text-xl font-bold text-gray-900">
            {formatDifficulty(stats?.difficulty)}
          </div>
          <div className="text-gray-400 text-xs mt-1 uppercase tracking-wide">Difficulty</div>
        </div>
      </div>

      {/* Mining stats */}
      <div className="divide-y divide-gray-100">
        <StatRow
          label="Next Difficulty Estimated"
          value={`${formatDifficulty(stats?.nextDifficultyEstimate)} (+2.7%)`}
        />
        <StatRow
          label="Difficulty adjust time"
          value={secondsToDuration(
            stats?.difficultyAdjustTime
              ? stats.difficultyAdjustTime - Date.now() / 1000
              : 864000
          )}
        />
        <StatRow
          label="Average block time"
          value={`${stats?.avgBlockTime || 598} seconds`}
        />
        <StatRow
          label="Average block size"
          value={formatBytes(stats?.avgBlockSize || 1485234)}
        />
        <StatRow
          label="Blocks count (24h)"
          value={String(stats?.blocksCount24h || 144)}
        />
        <StatRow
          label="Block reward"
          value={formatBlockReward(stats?.blockReward || 312500000)}
        />
        <StatRow
          label="Block reward Halving"
          value={halvingCountdown(stats?.currentBlock || 938264, stats?.halvingBlock || 1050000)}
        />
      </div>

      {/* Miner pool distribution donut */}
      <div className="px-4 pt-4 pb-4">
        <p className="text-xs text-gray-500 font-medium mb-3">Miner pool distribution</p>
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 flex-shrink-0 relative">
            <Doughnut
              data={{
                labels: donutData.labels,
                datasets: donutData.datasets,
              }}
              options={donutOptions}
            />
          </div>
          <div className="flex-1 space-y-1">
            {donutData.distribution.map((pool, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div
                  className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                  style={{ background: pool.color }}
                />
                <span className="text-xs text-gray-500 flex-1 truncate">{pool.name}</span>
                <span className="text-xs text-gray-700 font-medium">{pool.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function StatRow({ label, value }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900 text-right ml-2">{value}</span>
    </div>
  )
}
