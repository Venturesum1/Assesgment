import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Package, Users, ShoppingCart, X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/products',  label: 'Products',   icon: Package },
  { to: '/customers', label: 'Customers',  icon: Users },
  { to: '/orders',    label: 'Orders',     icon: ShoppingCart },
]

function NavItem({ to, label, icon: Icon, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          isActive
            ? 'bg-brand-50 text-brand-700'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
        )
      }
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      {label}
    </NavLink>
  )
}

export default function Sidebar({ mobile = false, onClose }) {
  return (
    <div className={cn(
      'flex h-full flex-col bg-white',
      mobile ? 'w-64' : 'w-64 border-r border-gray-200',
    )}>
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-6 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
            <Package className="h-4 w-4 text-white" />
          </div>
          <span className="text-base font-semibold text-gray-900">IOMS</span>
        </div>
        {mobile && (
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label="Main navigation">
        {NAV.map((item) => (
          <NavItem key={item.to} {...item} onClick={mobile ? onClose : undefined} />
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-gray-100 p-4">
        <p className="text-xs text-gray-400">Inventory & Order Management</p>
      </div>
    </div>
  )
}
