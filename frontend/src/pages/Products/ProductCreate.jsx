import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { useCreateProduct } from '@/hooks/useProducts'
import { productCreateSchema } from '@/lib/validations'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import PageHeader from '@/components/layout/PageHeader'
import { Card, CardContent } from '@/components/ui/Card'

export default function ProductCreate() {
  const navigate = useNavigate()
  const createMutation = useCreateProduct()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(productCreateSchema) })

  const onSubmit = async (data) => {
    await createMutation.mutateAsync(data)
    navigate('/products')
  }

  return (
    <div>
      <PageHeader
        title="Add Product"
        description="Create a new product in your inventory."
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
              placeholder="e.g. Wireless Mouse"
              error={errors.product_name?.message}
              {...register('product_name')}
            />

            <Input
              label="SKU"
              placeholder="e.g. WM-001"
              hint="Unique identifier for this product. Will be uppercased."
              error={errors.sku?.message}
              {...register('sku')}
            />

            <Input
              label="Price"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              error={errors.price?.message}
              {...register('price')}
            />

            <Input
              label="Stock Quantity"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              error={errors.stock_quantity?.message}
              {...register('stock_quantity')}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <textarea
                rows={3}
                placeholder="Describe the product…"
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-gray-50"
                {...register('description')}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting || createMutation.isPending}>
                Create Product
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
