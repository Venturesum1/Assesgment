import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { Trash2, ArrowLeft, Users, ShoppingCart, Plus } from 'lucide-react'
import { useCustomer, useDeleteCustomer } from '@/hooks/useCustomers'
import { useOrders } from '@/hooks/useOrders'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import PageHeader from '@/components/layout/PageHeader'
import { PageSpinner } from '@/components/ui/Spinner'
import ErrorState from '@/components/ui/ErrorState'
import { formatCurrency, formatDate, formatDateTime, getApiErrorMessage } from '@/lib/utils'
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/constants'

function DetailRow({ label, children }) {
  return (
    <div className="flex items-start justify-between py-3 border-b border-gray-100 last:border-0">
      <dt className="text-sm text-gray-500 w-36 shrink-0">{label}</dt>
      <dd className="text-sm font-medium text-gray-900 text-right">{children}</dd>
    </div>
  )
}

export default function CustomerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const { data: customer, isLoading, isError, error, refetch } = useCustomer(id)
  const { data: ordersData } = useOrders({ customer_id: id, size: 10 })
  const deleteMutation = useDeleteCustomer()

  if (isLoading) return <PageSpinner />
  if (isError) return <ErrorState message={getApiErrorMessage(error)} onRetry={refetch} />

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(id)
    navigate('/customers')
  }

  return (
    <div>
      <PageHeader
        title={customer.full_name}
        description="Customer details and order history"
        action={
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Info */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-400" />
                <CardTitle>Customer Info</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <dl>
                <DetailRow label="Full Name">{customer.full_name}</DetailRow>
                <DetailRow label="Email">{customer.email}</DetailRow>
                <DetailRow label="Phone">{customer.phone ?? '—'}</DetailRow>
                <DetailRow label="Joined">{formatDateTime(customer.created_at)}</DetailRow>
              </dl>
            </CardContent>
          </Card>
        </div>

        {/* Orders */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-gray-400" />
                <CardTitle>Recent Orders</CardTitle>
              </div>
              <Link to={`/orders/new?customer_id=${id}`}>
                <Button size="sm">
                  <Plus className="h-3.5 w-3.5" /> New Order
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {!ordersData?.items?.length ? (
                <p className="px-6 py-8 text-center text-sm text-gray-500">
                  No orders yet for this customer.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm" aria-label="Customer orders">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                        <th className="px-6 py-3">Order ID</th>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {ordersData.items.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-6 py-3 font-mono text-xs text-gray-500">
                            <Link to={`/orders/${order.id}`} className="hover:text-brand-600">
                              #{order.id.slice(0, 8)}
                            </Link>
                          </td>
                          <td className="px-6 py-3 text-gray-500">{formatDate(order.created_at)}</td>
                          <td className="px-6 py-3">
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                              {ORDER_STATUS_LABELS[order.status]}
                            </span>
                          </td>
                          <td className="px-6 py-3 text-right font-medium text-gray-900">
                            {formatCurrency(order.total_amount)}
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

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
        title="Delete Customer"
        description={`Are you sure you want to delete "${customer.full_name}"? All associated orders must be deleted first.`}
      />
    </div>
  )
}
