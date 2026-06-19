import { z } from 'zod'

export const productCreateSchema = z.object({
  product_name: z.string().min(1, 'Product name is required').max(200),
  sku: z.string().min(1, 'SKU is required').max(64),
  price: z
    .coerce.number({ invalid_type_error: 'Price must be a number' })
    .min(0, 'Price must be 0 or greater'),
  stock_quantity: z
    .coerce.number({ invalid_type_error: 'Stock must be a number' })
    .int('Stock must be a whole number')
    .min(0, 'Stock cannot be negative'),
  description: z.string().max(1000).optional().or(z.literal('')),
})

export const productUpdateSchema = z.object({
  product_name: z.string().min(1, 'Product name is required').max(200).optional(),
  sku: z.string().min(1).max(64).optional(),
  price: z
    .coerce.number({ invalid_type_error: 'Price must be a number' })
    .min(0, 'Price must be 0 or greater')
    .optional(),
  stock_quantity: z
    .coerce.number({ invalid_type_error: 'Stock must be a number' })
    .int()
    .min(0)
    .optional(),
  description: z.string().max(1000).optional().or(z.literal('')),
})

export const customerCreateSchema = z.object({
  full_name: z.string().min(1, 'Name is required').max(200),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().max(32).optional().or(z.literal('')),
})

export const orderItemSchema = z.object({
  product_id: z.string().min(1, 'Select a product'),
  quantity: z
    .coerce.number({ invalid_type_error: 'Enter a quantity' })
    .int()
    .min(1, 'Quantity must be at least 1'),
})

export const orderCreateSchema = z.object({
  customer_id: z.string().min(1, 'Select a customer'),
  items: z.array(orderItemSchema).min(1, 'Add at least one product'),
})
