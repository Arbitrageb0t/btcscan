import React, { useMemo } from 'react'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import { formatNum } from '../utils/format'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

const INPUT_TYPES = [
  { label: 'p2wpkh', pct: 64.5, color: '#22c55e' },
  { label: 'p2pkh', pct: 11.4, color: '#3b82f6' },
  { label: 'p2sh', pct: 5.0, color: '#f59e0b' },
  { label: 'p2wsh', pct: 2.0, color: '#a78bfa' },
  { label: 'p2tr', pct: 14.5, color: '#ec4899' },
  { label: 'other', pct: 2.6, color: '#6b7280' },
]

const OUTPUT_TYPES = [
  { label: 'p2wpkh', pct: 58.2, color: '#22c55e' },
  { label: 'p2pkh', pct: 15.8, color: '#3b82f6' },
  { label: 'p2sh', pct: 8.3, color: '#f59e0b' },
  { label: 'p2wsh', pct: 3.1, color: '#a78bfa' },
  { label: 'p2tr', pct: 12.1, color: '#ec4899' },
  { label: 'other', pct: 2.5, color: '#6b7280' },
]

const FEE_RANGES = [
  { label: '1-2', count: 234 },
  { label: '2-5', count: 456 },
  { label: '5-10', count: 789 },
  { label: '10-20', count: 1234 },
  { label: '20-50', count: 987 },
  { label: '50-100', count: 456 },
  { label: '100-200', count: 234 },
  { label: '200+', count: 123 },
]

function PieChartSection({ title, types }) {
  const data = {
    labels: types.map(t => t.label),
    datasets: [{
      data: types.map(t => t.pct),
      backgroundColor: types.map(t => t.color),
      borderWidth: 0,
    }],
  }

  const options = {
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
  }

  return (
    <div className="px-4 pt-3 pb-4">
      <p className="text-xs text-gray-500 font-medium mb-3">{title}</p>
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 flex-shrink-0">
          <Doughnut data={data} options={options} />
        </div>
        <div className="flex-1 grid grid-cols-2 gap-x-2 gap-y-1">
          {types.map((t, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: t.color }} />
              <span className="text-xs text-gray-500 truncate">{t.label}</span>
              <span className="text-xs text-gray-700 font-medium ml-auto">{t.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function PoolStatistics({ fees, mempool }) {
  const maxCount = Math.max(...FEE_RANGES.map(r => r.count))

  return (
    <section className="bg-white">
      {/* Section header */}
      <div className="bg-gray-100 px-4 py-2.5">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Pool statistics
        </span>
      </div>

      {/* Best fee | Transactions */}
      <div className="flex border-b border-gray-100">
        <div className="flex-1 px-4 py-4 border-r border-gray-100">
          <div className="text-2xl font-bold text-gray-900">
            {fees?.fastestFee ? fees.fastestFee : '15'}
          </div>
          <div className="text-gray-400 text-xs mt-1 uppercase tracking-wide">Best fee (sat/vB)</div>
        </div>
        <div className="flex-1 px-4 py-4">
          <div className="text-2xl font-bold text-gray-900">
            {mempool?.count ? formatNum(mempool.count) : '12 453'}
          </div>
          <div className="text-gray-400 text-xs mt-1 uppercase tracking-wide">Transactions</div>
        </div>
      </div>

      {/* Stats rows */}
      <div className="divide-y divide-gray-100">
        <StatRow label="Optimal fee" value={`${fees?.halfHourFee || 12} sat/vB`} />
        <StatRow label="Size" value={mempool?.vsize ? formatNum(Math.round(mempool.vsize / 1000)) + ' KB' : '8 234 KB'} />
        <StatRow label="Virtual size" value={mempool?.vsize ? formatNum(Math.round(mempool.vsize / 1000)) + ' vKB' : '7 891 vKB'} />
        <StatRow label="Fee amount" value={mempool?.total_fee ? (mempool.total_fee / 1e8).toFixed(4) + ' BTC' : '0.4568 BTC'} />
      </div>

      {/* Tags with counts */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2 flex-wrap">
        <span className="bg-[#7B3FE4] text-white text-xs px-2 py-1 rounded font-medium">
          segwit 64%
        </span>
        <span className="bg-gray-500 text-white text-xs px-2 py-1 rounded font-medium">
          rbf 23%
        </span>
        <span className="bg-red-500 text-white text-xs px-2 py-1 rounded font-medium">
          doublespend 2
        </span>
      </div>

      {/* Inputs pie */}
      <PieChartSection title="Inputs" types={INPUT_TYPES} />

      {/* Divider */}
      <div className="border-t border-gray-100" />

      {/* Outputs pie */}
      <PieChartSection title="Outputs" types={OUTPUT_TYPES} />

      {/* Fee rate distribution */}
      <div className="border-t border-gray-100 px-4 pt-3 pb-4">
        <p className="text-xs text-gray-500 font-medium mb-3">Fee rate distribution (sat/vB)</p>
        <div className="space-y-1">
          {FEE_RANGES.map((range, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="text-xs text-gray-400 w-14 text-right flex-shrink-0">{range.label}</div>
              <div className="flex-1 h-4 bg-gray-100 rounded overflow-hidden">
                <div
                  className="h-full rounded"
                  style={{
                    width: `${(range.count / maxCount) * 100}%`,
                    background: i < 4 ? '#22c55e' : '#f59e0b',
                  }}
                />
              </div>
              <div className="text-xs text-gray-500 w-10 flex-shrink-0">{range.count}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function StatRow({ label, value }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  )
}
