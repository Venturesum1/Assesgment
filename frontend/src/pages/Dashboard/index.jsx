import { Link } from 'react-router-dom'
import {
  Package, Users, ShoppingCart, DollarSign, AlertTriangle, ArrowRight,
} from 'lucide-react'
import { useDashboard } from '@/hooks/useDashboard'
import { DashboardSkeleton } from '@/components/ui/Skeleton'
import ErrorState from '@/components/ui/ErrorState'
import Badge from '@/components/ui/Badge'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/constants'
import StatCard from './StatCard'
import { getApiErrorMessage } from '@/lib/utils'

export default function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useDashboard()

  if (isLoading) return <DashboardSkeleton />
  if (isError) return (
    <ErrorState message={getApiErrorMessage(error)} onRetry={refetch} />
  )

  const {
    total_products, total_customers, total_orders,
    inventory_value, low_stock_products, recent_orders,
  } = data

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard title="Total Products"  value={total_products}  icon={Package}      color="blue" />
        <StatCard title="Total Customers" value={total_customers} icon={Users}        color="purple" />
        <StatCard title="Total Orders"    value={total_orders}    icon={ShoppingCart} color="green" />
        <StatCard
          title="Inventory Value"
          value={formatCurrency(inventory_value)}
          icon={DollarSign}
          color="orange"
        />
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Low stock */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <CardTitle>Low Stock Products</CardTitle>
            </div>
            <Link to="/products" className="text-xs text-brand-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {low_stock_products.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-gray-500">
                All products are well stocked.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm" aria-label="Low stock products">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                      <th className="px-6 py-3">Product</th>
                      <th className="px-6 py-3">SKU</th>
                      <th className="px-6 py-3 text-right">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {low_stock_products.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 font-medium text-gray-900">
                          <Link to={`/products/${p.id}`} className="hover:text-brand-600">
                            {p.product_name}
                          </Link>
                        </td>
                        <td className="px-6 py-3 text-gray-500 font-mono text-xs">{p.sku}</td>
                        <td className="px-6 py-3 text-right">
                          <Badge variant={p.stock_quantity === 0 ? 'red' : 'yellow'}>
                            {p.stock_quantity === 0 ? 'Out of stock' : `${p.stock_quantity} left`}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent orders */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <Link to="/orders" className="text-xs text-brand-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recent_orders.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-gray-500">
                No orders yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm" aria-label="Recent orders">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                      <th className="px-6 py-3">Order ID</th>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {recent_orders.map((o) => (
                      <tr key={o.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 font-mono text-xs text-gray-500">
                          <Link to={`/orders/${o.id}`} className="hover:text-brand-600">
                            #{o.id.slice(0, 8)}
                          </Link>
                        </td>
                        <td className="px-6 py-3 text-gray-500">{formatDate(o.created_at)}</td>
                        <td className="px-6 py-3">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${ORDER_STATUS_COLORS[o.status]}`}>
                            {ORDER_STATUS_LABELS[o.status]}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-right font-medium text-gray-900">
                          {formatCurrency(o.total_amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
