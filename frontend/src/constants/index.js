export const QUERY_KEYS = {
  products: 'products',
  product: 'product',
  customers: 'customers',
  customer: 'customer',
  orders: 'orders',
  order: 'order',
  dashboard: 'dashboard',
}

export const ORDER_STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  fulfilled: 'Fulfilled',
  cancelled: 'Cancelled',
}

export const ORDER_STATUS_COLORS = {
  pending:   'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  fulfilled: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export const LOW_STOCK_THRESHOLD = 10
export const DEFAULT_PAGE_SIZE   = 20
