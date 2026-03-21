import React, { useMemo } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip)

export default function PriceChart({ data }) {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return null
    const prices = data.map(p => (Array.isArray(p) ? p[1] : p))
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    const lastPrice = prices[prices.length - 1]
    const firstPrice = prices[0]
    const isUp = lastPrice >= firstPrice

    return {
      labels: prices.map((_, i) => ''),
      datasets: [
        {
          data: prices,
          borderColor: isUp ? '#22c55e' : '#ef4444',
          backgroundColor: (ctx) => {
            const chart = ctx.chart
            const { ctx: canvasCtx, chartArea } = chart
            if (!chartArea) return 'transparent'
            const gradient = canvasCtx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
            gradient.addColorStop(0, isUp ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)')
            gradient.addColorStop(1, 'rgba(0,0,0,0)')
            return gradient
          },
          borderWidth: 1.5,
          pointRadius: 0,
          fill: true,
          tension: 0.3,
        },
      ],
    }
  }, [data])

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(13,20,33,0.9)',
        borderColor: '#1e2d45',
        borderWidth: 1,
        callbacks: {
          label: (ctx) => `$${ctx.parsed.y.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          title: () => '',
        },
      },
    },
    scales: {
      x: { display: false },
      y: { display: false },
    },
    interaction: {
      mode: 'index',
      intersect: false,
    },
  }

  if (!chartData) return <div className="h-full bg-[#0d1421]" />

  return (
    <div className="h-full">
      <Line data={chartData} options={options} />
    </div>
  )
}
