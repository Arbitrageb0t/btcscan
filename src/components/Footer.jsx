import React from 'react'

export default function Footer() {
  return (
    <footer className="bg-[#1a1a1a] text-gray-400 pt-6 pb-8">
      {/* Logo and main links */}
      <div className="px-4 pb-4 border-b border-gray-700">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 rounded-full bg-[#f7931a] flex items-center justify-center">
            <span className="text-white font-bold text-xs">₿</span>
          </div>
          <span className="text-white font-semibold text-sm">btcscan</span>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
          <a href="#" className="hover:text-gray-200 transition-colors">Our vision</a>
          <a href="#" className="hover:text-gray-200 transition-colors">Blog</a>
          <a href="#" className="hover:text-gray-200 transition-colors">Privacy policy</a>
          <a href="#" className="hover:text-gray-200 transition-colors">Bitcoin white paper</a>
          <a href="#" className="hover:text-gray-200 transition-colors">API Bug Bounty</a>
        </div>
      </div>

      {/* Services */}
      <div className="px-4 py-4 border-b border-gray-700">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Services</p>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
          <a href="#" className="hover:text-gray-200 transition-colors">Accept payments</a>
          <a href="#" className="hover:text-gray-200 transition-colors">Block explorer</a>
        </div>
      </div>

      {/* Language */}
      <div className="px-4 py-4 border-b border-gray-700">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Language</p>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
          <a href="#" className="text-white font-medium hover:text-gray-200 transition-colors">
            English (US)
          </a>
          <a href="#" className="hover:text-gray-200 transition-colors">Русский (RU)</a>
        </div>
      </div>

      {/* Social */}
      <div className="px-4 py-4 border-b border-gray-700">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Social</p>
        <div className="flex flex-col gap-2 text-xs">
          <a href="#" className="flex items-center gap-2 hover:text-gray-200 transition-colors">
            <TwitterIcon />
            Twitter
          </a>
          <a href="#" className="flex items-center gap-2 hover:text-gray-200 transition-colors">
            <TelegramIcon />
            Telegram
          </a>
          <a href="#" className="flex items-center gap-2 hover:text-gray-200 transition-colors">
            <TelegramIcon />
            Crypto News Telegram channel (rus)
          </a>
        </div>
      </div>

      {/* Powered by and copyright */}
      <div className="px-4 pt-4 text-xs space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-gray-500">Powered by</span>
          <span className="text-gray-300 font-medium">Bitcoin Core</span>
          <span className="text-gray-500">+</span>
          <span className="text-gray-300 font-medium">mempool.space</span>
        </div>
        <p className="text-gray-600">© 2014 - 2024 btcscan.org</p>
      </div>
    </footer>
  )
}

function TwitterIcon() {
  return (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function TelegramIcon() {
  return (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  )
}
