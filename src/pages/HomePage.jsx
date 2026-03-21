import React, { useRef } from 'react'
import HeroSection from '../components/HeroSection'
import SearchBar from '../components/SearchBar'
import StickySearchBar from '../components/StickySearchBar'
import LastBlocks from '../components/LastBlocks'
import BlockchainState from '../components/BlockchainState'
import UnconfirmedTxs from '../components/UnconfirmedTxs'
import DoubleSpendTxs from '../components/DoubleSpendTxs'
import PoolStatistics from '../components/PoolStatistics'
import POWAndEmission from '../components/POWAndEmission'
import NetworkNodes from '../components/NetworkNodes'
import Footer from '../components/Footer'

import {
  useBlocks, useFees, useMempool, usePrice, usePriceChart,
  usePools, useRecentTxs, useBlockchainStats, useNetworkStats, useNodes,
} from '../hooks/useApi'
import { mockRecentTxs } from '../utils/mockData'

export default function HomePage() {
  const heroRef = useRef(null)

  const { blocks } = useBlocks(30000)
  const { fees } = useFees(15000)
  const { mempool } = useMempool(15000)
  const { price } = usePrice(60000)
  const { chartData } = usePriceChart(300000)
  const { pools } = usePools(300000)
  const { txs } = useRecentTxs(10000)
  const { stats: blockchainStats } = useBlockchainStats()
  const { stats: networkStats } = useNetworkStats()
  const { nodes } = useNodes()

  const displayTxs = txs.length > 0 ? txs : mockRecentTxs

  return (
    <div className="min-h-screen w-full bg-gray-50">
      <div ref={heroRef}>
        <HeroSection blocks={blocks} fees={fees} mempool={mempool} price={price} chartData={chartData} />
      </div>

      <SearchBar />
      <StickySearchBar heroRef={heroRef} />

      <div className="h-2 bg-gray-100" />
      <LastBlocks blocks={blocks} />
      <div className="h-2 bg-gray-100" />
      <BlockchainState stats={blockchainStats} />
      <div className="h-2 bg-gray-100" />
      <UnconfirmedTxs txs={displayTxs} />
      <div className="h-2 bg-gray-100" />
      <DoubleSpendTxs />
      <div className="h-2 bg-gray-100" />
      <PoolStatistics fees={fees} mempool={mempool} />
      <div className="h-2 bg-gray-100" />
      <POWAndEmission stats={networkStats} pools={pools} />
      <div className="h-2 bg-gray-100" />
      <NetworkNodes nodes={nodes} />
      <div className="h-2 bg-gray-100" />
      <Footer />
    </div>
  )
}
