import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { useCreateCustomer } from '@/hooks/useCustomers'
import { customerCreateSchema } from '@/lib/validations'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import PageHeader from '@/components/layout/PageHeader'
import { Card, CardContent } from '@/components/ui/Card'

export default function CustomerCreate() {
  const navigate = useNavigate()
  const createMutation = useCreateCustomer()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(customerCreateSchema) })

  const onSubmit = async (data) => {
    await createMutation.mutateAsync(data)
    navigate('/customers')
  }

  return (
    <div>
      <PageHeader
        title="Add Customer"
        description="Register a new customer account."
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
              label="Full Name"
              placeholder="e.g. Rahul Sharma"
              error={errors.full_name?.message}
              {...register('full_name')}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="e.g. rahul@example.com"
              hint="Stored in lowercase. Must be unique."
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Phone"
              type="tel"
              placeholder="e.g. +91 98765 43210"
              hint="Optional"
              error={errors.phone?.message}
              {...register('phone')}
            />

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting || createMutation.isPending}>
                Create Customer
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
