import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, Trash2, ShoppingCart, User } from 'lucide-react'
import { useOrder, useDeleteOrder } from '@/hooks/useOrders'
import Button from '@/components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import PageHeader from '@/components/layout/PageHeader'
import { PageSpinner } from '@/components/ui/Spinner'
import ErrorState from '@/components/ui/ErrorState'
import { formatCurrency, formatDateTime, getApiErrorMessage } from '@/lib/utils'
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/constants'

function DetailRow({ label, children }) {
  return (
    <div className="flex items-start justify-between py-3 border-b border-gray-100 last:border-0">
      <dt className="text-sm text-gray-500 w-36 shrink-0">{label}</dt>
      <dd className="text-sm font-medium text-gray-900 text-right">{children}</dd>
    </div>
  )
}

export default function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const { data: order, isLoading, isError, error, refetch } = useOrder(id)
  const deleteMutation = useDeleteOrder()

  if (isLoading) return <PageSpinner />
  if (isError) return <ErrorState message={getApiErrorMessage(error)} onRetry={refetch} />

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(id)
    navigate('/orders')
  }

  return (
    <div>
      <PageHeader
        title={`Order #${order.id.slice(0, 8)}`}
        description="Full order details and line items"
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
        {/* Order summary */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-gray-400" />
                <CardTitle>Order Summary</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <dl>
                <DetailRow label="Order ID">
                  <span className="font-mono text-xs">{order.id.slice(0, 8)}</span>
                </DetailRow>
                <DetailRow label="Status">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </DetailRow>
                <DetailRow label="Total">{formatCurrency(order.total_amount)}</DetailRow>
                <DetailRow label="Created">{formatDateTime(order.created_at)}</DetailRow>
              </dl>
            </CardContent>
          </Card>

          {order.customer && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <CardTitle>Customer</CardTitle>
                </div>
                <Link to={`/customers/${order.customer.id}`} className="text-xs text-brand-600 hover:underline">
                  View profile
                </Link>
              </CardHeader>
              <CardContent>
                <dl>
                  <DetailRow label="Name">{order.customer.full_name}</DetailRow>
                  <DetailRow label="Email">{order.customer.email}</DetailRow>
                  {order.customer.phone && (
                    <DetailRow label="Phone">{order.customer.phone}</DetailRow>
                  )}
                </dl>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Line items */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
              <span className="text-sm text-gray-500">
                {order.items?.length ?? 0} item{(order.items?.length ?? 0) !== 1 ? 's' : ''}
              </span>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm" aria-label="Order items">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                      <th className="px-6 py-3">Product</th>
                      <th className="px-6 py-3">SKU</th>
                      <th className="px-6 py-3 text-right">Unit Price</th>
                      <th className="px-6 py-3 text-right">Qty</th>
                      <th className="px-6 py-3 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(order.items ?? []).map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900">
                          <Link to={`/products/${item.product_id}`} className="hover:text-brand-600">
                            {item.product_name}
                          </Link>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-gray-500">
                          {item.sku}
                        </td>
                        <td className="px-6 py-4 text-right text-gray-700">
                          {formatCurrency(item.unit_price)}
                        </td>
                        <td className="px-6 py-4 text-right text-gray-700">
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4 text-right font-semibold text-gray-900">
                          {formatCurrency(item.line_total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-gray-200 bg-gray-50">
                      <td colSpan={4} className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                        Grand Total
                      </td>
                      <td className="px-6 py-4 text-right text-base font-bold text-gray-900">
                        {formatCurrency(order.total_amount)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
        title="Delete Order"
        description="Are you sure you want to delete this order? This action cannot be undone."
      />
    </div>
  )
}
