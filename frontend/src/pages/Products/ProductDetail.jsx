import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { Pencil, Trash2, ArrowLeft, Package } from 'lucide-react'
import { useProduct, useDeleteProduct } from '@/hooks/useProducts'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import PageHeader from '@/components/layout/PageHeader'
import { PageSpinner } from '@/components/ui/Spinner'
import ErrorState from '@/components/ui/ErrorState'
import { formatCurrency, formatDateTime, getApiErrorMessage } from '@/lib/utils'
import { LOW_STOCK_THRESHOLD } from '@/constants'

function DetailRow({ label, children }) {
  return (
    <div className="flex items-start justify-between py-3 border-b border-gray-100 last:border-0">
      <dt className="text-sm text-gray-500 w-36 shrink-0">{label}</dt>
      <dd className="text-sm font-medium text-gray-900 text-right">{children}</dd>
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const { data: product, isLoading, isError, error, refetch } = useProduct(id)
  const deleteMutation = useDeleteProduct()

  if (isLoading) return <PageSpinner />
  if (isError) return <ErrorState message={getApiErrorMessage(error)} onRetry={refetch} />

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(id)
    navigate('/products')
  }

  const stockStatus = product.stock_quantity === 0
    ? 'red'
    : product.stock_quantity <= LOW_STOCK_THRESHOLD
      ? 'yellow'
      : 'green'

  return (
    <div>
      <PageHeader
        title={product.product_name}
        description="Product details"
        action={
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Link to={`/products/${id}/edit`}>
              <Button variant="secondary">
                <Pencil className="h-4 w-4" /> Edit
              </Button>
            </Link>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </div>
        }
      />

      <div className="max-w-xl">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-gray-400" />
              <CardTitle>Product Information</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <dl>
              <DetailRow label="Name">{product.product_name}</DetailRow>
              <DetailRow label="SKU">
                <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">
                  {product.sku}
                </span>
              </DetailRow>
              <DetailRow label="Price">{formatCurrency(product.price)}</DetailRow>
              <DetailRow label="Stock">
                <Badge variant={stockStatus}>
                  {product.stock_quantity === 0
                    ? 'Out of stock'
                    : `${product.stock_quantity} units`}
                </Badge>
              </DetailRow>
              {product.description && (
                <DetailRow label="Description">{product.description}</DetailRow>
              )}
              <DetailRow label="Created">{formatDateTime(product.created_at)}</DetailRow>
              <DetailRow label="Updated">{formatDateTime(product.updated_at)}</DetailRow>
            </dl>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
        title="Delete Product"
        description={`Are you sure you want to delete "${product.product_name}"? This action cannot be undone.`}
      />
    </div>
  )
}
