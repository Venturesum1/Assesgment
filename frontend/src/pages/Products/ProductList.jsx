import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search, Eye, Pencil, Trash2, Package } from 'lucide-react'
import { useProducts, useDeleteProduct } from '@/hooks/useProducts'
import Button from '@/components/ui/Button'
import { TableSkeleton } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import Pagination from '@/components/ui/Pagination'
import PageHeader from '@/components/layout/PageHeader'
import { formatCurrency, formatDate, getApiErrorMessage } from '@/lib/utils'
import { DEFAULT_PAGE_SIZE, LOW_STOCK_THRESHOLD } from '@/constants'
import Badge from '@/components/ui/Badge'

export default function ProductList() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  const { data, isLoading, isError, error, refetch } = useProducts({
    page, size: DEFAULT_PAGE_SIZE, search: search || undefined,
  })
  const deleteMutation = useDeleteProduct()

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(deleteId)
    setDeleteId(null)
  }

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage your product catalog and inventory."
        action={
          <Button onClick={() => navigate('/products/new')}>
            <Plus className="h-4 w-4" /> Add Product
          </Button>
        }
      />

      {/* Search */}
      <div className="mb-4 relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="block w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          aria-label="Search products"
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-6"><TableSkeleton rows={5} cols={5} /></div>
        ) : isError ? (
          <ErrorState message={getApiErrorMessage(error)} onRetry={refetch} />
        ) : data?.items?.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products found"
            description={search ? 'Try a different search term.' : 'Add your first product to get started.'}
            action={!search && (
              <Button onClick={() => navigate('/products/new')}>
                <Plus className="h-4 w-4" /> Add Product
              </Button>
            )}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" aria-label="Products table">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                    <th className="px-6 py-3">Product Name</th>
                    <th className="px-6 py-3">SKU</th>
                    <th className="px-6 py-3 text-right">Price</th>
                    <th className="px-6 py-3 text-right">Stock</th>
                    <th className="px-6 py-3">Created</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.items.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {product.product_name}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">
                        {product.sku}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-900">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {product.stock_quantity <= LOW_STOCK_THRESHOLD ? (
                          <Badge variant={product.stock_quantity === 0 ? 'red' : 'yellow'}>
                            {product.stock_quantity}
                          </Badge>
                        ) : (
                          <span className="text-gray-700">{product.stock_quantity}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {formatDate(product.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/products/${product.id}`}
                            className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            aria-label={`View ${product.product_name}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/products/${product.id}/edit`}
                            className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            aria-label={`Edit ${product.product_name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => setDeleteId(product.id)}
                            className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                            aria-label={`Delete ${product.product_name}`}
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
        title="Delete Product"
        description="Are you sure you want to delete this product? This action cannot be undone."
      />
    </div>
  )
}
