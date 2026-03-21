import React, { useState } from 'react'
import { formatNum, formatHMS, formatUSD } from '../utils/format'
import { useTimer } from '../hooks/useApi'
import PriceChart from './PriceChart'
import ExchangePrices from './ExchangePrices'

export default function HeroSection({ blocks, fees, mempool, price, chartData }) {
  const lastBlock = blocks[0] || null
  const elapsed = useTimer(lastBlock?.timestamp)
  const { hours, minutes, seconds } = formatHMS(elapsed)

  const priceChange = price?.usd_24h_change || 1.07
  const isPositive = priceChange >= 0
  const currentPrice = price?.usd || 70385.72
  const priceChangeAmt = ((currentPrice * priceChange) / 100).toFixed(2)

  return (
    <section className="bg-[#0d1421] text-white pb-6">
      {/* Top header bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e2d45]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#f7931a] flex items-center justify-center font-bold text-white text-sm">
            ₿
          </div>
          <span className="font-semibold text-white text-sm">bitcoin</span>
          <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        <div className="flex items-center gap-3">
          <button className="text-gray-400 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
          <button className="text-gray-400 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Last block section */}
      <div className="px-4 pt-5 pb-4">
        <p className="text-center text-gray-400 text-xs uppercase tracking-widest mb-1">Last block</p>
        <h1 className="text-center text-5xl font-bold tracking-wider text-white num-spaced">
          {lastBlock ? formatNum(lastBlock.height) : '938 264'}
        </h1>
        <p className="text-center text-gray-400 text-xs uppercase tracking-widest mt-2 mb-3">
          Time from last block
        </p>

        {/* Timer */}
        <div className="flex items-center justify-center">
          <div className="flex items-center gap-0">
            <div className="text-center px-4">
              <div className="text-3xl font-bold text-white tabular-nums">{hours}</div>
              <div className="text-gray-500 text-xs uppercase mt-1">hours</div>
            </div>
            <div className="text-gray-600 text-2xl font-light">|</div>
            <div className="text-center px-4">
              <div className="text-3xl font-bold text-white tabular-nums">{minutes}</div>
              <div className="text-gray-500 text-xs uppercase mt-1">minutes</div>
            </div>
            <div className="text-gray-600 text-2xl font-light">|</div>
            <div className="text-center px-4">
              <div className="text-3xl font-bold text-white tabular-nums">{seconds}</div>
              <div className="text-gray-500 text-xs uppercase mt-1">seconds</div>
            </div>
          </div>
        </div>

        {/* Pool transactions and best fee */}
        <div className="flex items-center justify-between mt-4 text-sm">
          <div>
            <span className="text-white font-semibold">
              {mempool?.count ? formatNum(mempool.count) : '3 049'}
            </span>
            <span className="text-gray-400 ml-1">Pool transactions</span>
          </div>
          <div>
            <span className="text-white font-semibold">
              {fees?.fastestFee ? fees.fastestFee.toFixed(2) : '1.01'}
            </span>
            <span className="text-gray-400 ml-1">$/vByte Best fee</span>
          </div>
        </div>
      </div>

      {/* BTC/USD section */}
      <div className="mx-4 rounded-lg bg-[#131d2e] border border-[#1e2d45] overflow-hidden">
        {/* Header */}
        <div className="px-3 py-2 border-b border-[#1e2d45]">
          <span className="text-gray-400 text-xs font-medium">BTC/USD</span>
          <span className="text-gray-500 text-xs ml-2">Last 24 hours</span>
        </div>

        {/* Price info */}
        <div className="px-3 pt-3 pb-2">
          <div className="flex items-start justify-between">
            {/* OHLV data */}
            <div className="text-xs text-gray-500 space-y-0.5">
              <div>O <span className="text-gray-300">{formatUSD(currentPrice * 0.985).replace('$','')}</span></div>
              <div>H <span className="text-gray-300">{formatUSD(currentPrice * 1.015).replace('$','')}</span></div>
              <div>L <span className="text-gray-300">{formatUSD(currentPrice * 0.975).replace('$','')}</span></div>
              <div>V <span className="text-gray-300">
                {price?.usd_24h_vol
                  ? (price.usd_24h_vol / 1e9).toFixed(2) + 'B'
                  : '28.45B'}
              </span></div>
            </div>

            {/* Price display */}
            <div className="text-right">
              <div className="text-2xl font-bold text-white">
                ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className={`text-sm font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                {isPositive ? '+' : ''}{priceChangeAmt} {isPositive ? '+' : ''}{priceChange.toFixed(2)}%
              </div>
            </div>
          </div>

          {/* Price chart */}
          <div className="mt-2 h-20">
            <PriceChart data={chartData} />
          </div>
        </div>

        {/* Exchange prices */}
        <ExchangePrices />
      </div>
    </section>
  )
}
