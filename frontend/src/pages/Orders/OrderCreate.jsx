import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { useCreateOrder } from '@/hooks/useOrders'
import { useCustomers } from '@/hooks/useCustomers'
import { useProducts } from '@/hooks/useProducts'
import { orderCreateSchema } from '@/lib/validations'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import PageHeader from '@/components/layout/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { formatCurrency } from '@/lib/utils'

export default function OrderCreate() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const createMutation = useCreateOrder()

  const { data: customersData } = useCustomers({ size: 100 })
  const { data: productsData } = useProducts({ size: 100 })

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(orderCreateSchema),
    defaultValues: {
      customer_id: searchParams.get('customer_id') ?? '',
      items: [{ product_id: '', quantity: 1 }],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const watchItems = watch('items')

  const productMap = (productsData?.items ?? []).reduce((acc, p) => {
    acc[p.id] = p
    return acc
  }, {})

  const lineTotal = (item) => {
    const p = productMap[item?.product_id]
    if (!p || !item?.quantity) return null
    return p.price * Number(item.quantity)
  }

  const grandTotal = watchItems.reduce((sum, item) => {
    const t = lineTotal(item)
    return sum + (t ?? 0)
  }, 0)

  const customerOptions = [
    { value: '', label: 'Select customer…' },
    ...(customersData?.items ?? []).map((c) => ({ value: c.id, label: `${c.full_name} (${c.email})` })),
  ]

  const productOptions = [
    { value: '', label: 'Select product…' },
    ...(productsData?.items ?? []).map((p) => ({
      value: p.id,
      label: `${p.product_name} — ${formatCurrency(p.price)} (${p.stock_quantity} in stock)`,
    })),
  ]

  const onSubmit = async (data) => {
    await createMutation.mutateAsync(data)
    navigate('/orders')
  }

  return (
    <div>
      <PageHeader
        title="New Order"
        description="Create a new customer order."
        action={
          <Button variant="secondary" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
        {/* Customer */}
        <Card>
          <CardHeader><CardTitle>Customer</CardTitle></CardHeader>
          <CardContent>
            <Controller
              control={control}
              name="customer_id"
              render={({ field }) => (
                <Select
                  label="Select Customer"
                  options={customerOptions}
                  error={errors.customer_id?.message}
                  {...field}
                />
              )}
            />
          </CardContent>
        </Card>

        {/* Line items */}
        <Card>
          <CardHeader>
            <CardTitle>Order Items</CardTitle>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => append({ product_id: '', quantity: 1 })}
            >
              <Plus className="h-3.5 w-3.5" /> Add Item
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {errors.items?.root && (
              <p className="text-sm text-red-600">{errors.items.root.message}</p>
            )}
            {fields.map((field, idx) => {
              const item = watchItems[idx]
              const total = lineTotal(item)
              return (
                <div key={field.id} className="flex items-start gap-3">
                  <div className="flex-1">
                    <Controller
                      control={control}
                      name={`items.${idx}.product_id`}
                      render={({ field: f }) => (
                        <Select
                          label={idx === 0 ? 'Product' : undefined}
                          options={productOptions}
                          error={errors.items?.[idx]?.product_id?.message}
                          {...f}
                        />
                      )}
                    />
                  </div>
                  <div className="w-24 shrink-0">
                    <Input
                      label={idx === 0 ? 'Qty' : undefined}
                      type="number"
                      min="1"
                      step="1"
                      error={errors.items?.[idx]?.quantity?.message}
                      {...register(`items.${idx}.quantity`, { valueAsNumber: true })}
                    />
                  </div>
                  <div className="w-28 shrink-0 pt-1">
                    {idx === 0 && <p className="text-xs font-medium text-gray-500 mb-1">Line Total</p>}
                    <p className="text-sm font-medium text-gray-900 py-2">
                      {total != null ? formatCurrency(total) : '—'}
                    </p>
                  </div>
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(idx)}
                      className={`rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 ${idx === 0 ? 'mt-6' : 'mt-1'}`}
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )
            })}

            <div className="flex justify-end border-t border-gray-100 pt-4">
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Estimated Total</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(grandTotal)}</p>
                <p className="text-xs text-gray-400 mt-0.5">Final price locked at order creation</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting || createMutation.isPending}>
            Place Order
          </Button>
        </div>
      </form>
    </div>
  )
}
