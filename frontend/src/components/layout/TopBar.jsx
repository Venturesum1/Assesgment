import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const TITLES = {
  '/dashboard': 'Dashboard',
  '/products':  'Products',
  '/customers': 'Customers',
  '/orders':    'Orders',
}

function getTitle(pathname) {
  const match = Object.keys(TITLES).find((k) => pathname.startsWith(k))
  return TITLES[match] ?? 'IOMS'
}

export default function TopBar({ onMenuClick }) {
  const { pathname } = useLocation()
  const title = getTitle(pathname)

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        {/* Hamburger — visible on mobile only */}
        <button
          onClick={onMenuClick}
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
      </div>
    </header>
  )
}
