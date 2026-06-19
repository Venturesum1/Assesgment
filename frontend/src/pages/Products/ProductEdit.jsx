import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { useProduct, useUpdateProduct } from '@/hooks/useProducts'
import { productUpdateSchema } from '@/lib/validations'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import PageHeader from '@/components/layout/PageHeader'
import { Card, CardContent } from '@/components/ui/Card'
import { PageSpinner } from '@/components/ui/Spinner'
import ErrorState from '@/components/ui/ErrorState'
import { getApiErrorMessage } from '@/lib/utils'

export default function ProductEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: product, isLoading, isError, error, refetch } = useProduct(id)
  const updateMutation = useUpdateProduct()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ resolver: zodResolver(productUpdateSchema) })

  useEffect(() => {
    if (product) {
      reset({
        product_name: product.product_name,
        sku: product.sku,
        price: product.price,
        stock_quantity: product.stock_quantity,
        description: product.description ?? '',
      })
    }
  }, [product, reset])

  if (isLoading) return <PageSpinner />
  if (isError) return <ErrorState message={getApiErrorMessage(error)} onRetry={refetch} />

  const onSubmit = async (data) => {
    await updateMutation.mutateAsync({ id, data })
    navigate(`/products/${id}`)
  }

  return (
    <div>
      <PageHeader
        title="Edit Product"
        description={`Editing: ${product.product_name}`}
        action={
          <Button variant="secondary" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        }
      />

      <Card className="max-w-xl">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Product Name"
              error={errors.product_name?.message}
              {...register('product_name')}
            />

            <Input
              label="SKU"
              hint="Will be uppercased."
              error={errors.sku?.message}
              {...register('sku')}
            />

            <Input
              label="Price"
              type="number"
              step="0.01"
              min="0"
              error={errors.price?.message}
              {...register('price', {})}
            />

            <Input
              label="Stock Quantity"
              type="number"
              min="0"
              step="1"
              error={errors.stock_quantity?.message}
              {...register('stock_quantity', {})}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <textarea
                rows={3}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                {...register('description')}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button
                type="submit"
                loading={isSubmitting || updateMutation.isPending}
                disabled={!isDirty}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
