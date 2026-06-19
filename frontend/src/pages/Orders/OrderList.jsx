import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Plus, Eye, Trash2, ShoppingCart } from 'lucide-react'
import { useOrders, useDeleteOrder } from '@/hooks/useOrders'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { TableSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import Pagination from '@/components/ui/Pagination'
import PageHeader from '@/components/layout/PageHeader'
import Select from '@/components/ui/Select'
import { formatCurrency, formatDate, getApiErrorMessage } from '@/lib/utils'
import { DEFAULT_PAGE_SIZE, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/constants'

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  ...Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => ({ value, label })),
]

export default function OrderList() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  const { data, isLoading, isError, error, refetch } = useOrders({
    page, size: DEFAULT_PAGE_SIZE, status: status || undefined,
  })
  const deleteMutation = useDeleteOrder()

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(deleteId)
    setDeleteId(null)
  }

  return (
    <div>
      <PageHeader
        title="Orders"
        description="View and manage customer orders."
        action={
          <Button onClick={() => navigate('/orders/new')}>
            <Plus className="h-4 w-4" /> New Order
          </Button>
        }
      />

      <div className="mb-4 max-w-xs">
        <Select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1) }}
          options={STATUS_OPTIONS}
          aria-label="Filter by status"
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-6"><TableSkeleton rows={6} cols={5} /></div>
        ) : isError ? (
          <ErrorState message={getApiErrorMessage(error)} onRetry={refetch} />
        ) : data?.items?.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="No orders found"
            description={status ? 'Try a different status filter.' : 'Create your first order to get started.'}
            action={!status && (
              <Button onClick={() => navigate('/orders/new')}>
                <Plus className="h-4 w-4" /> New Order
              </Button>
            )}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" aria-label="Orders table">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                    <th className="px-6 py-3">Order ID</th>
                    <th className="px-6 py-3">Customer</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3 text-right">Total</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.items.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">
                        #{order.id.slice(0, 8)}
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {order.customer?.full_name ?? '—'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-gray-900">
                        {formatCurrency(order.total_amount)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/orders/${order.id}`}
                            className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            aria-label="View order"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => setDeleteId(order.id)}
                            className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                            aria-label="Delete order"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} pages={data.pages} onPageChange={setPage} />
          </>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
        title="Delete Order"
        description="Are you sure you want to delete this order? Stock will not be restored automatically."
      />
    </div>
  )
}
