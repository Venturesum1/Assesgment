import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import { PageSpinner } from '@/components/ui/Spinner'
import ErrorBoundary from '@/components/ErrorBoundary'

const Dashboard     = lazy(() => import('@/pages/Dashboard'))
const ProductList   = lazy(() => import('@/pages/Products'))
const ProductCreate = lazy(() => import('@/pages/Products/ProductCreate'))
const ProductEdit   = lazy(() => import('@/pages/Products/ProductEdit'))
const ProductDetail = lazy(() => import('@/pages/Products/ProductDetail'))
const CustomerList  = lazy(() => import('@/pages/Customers'))
const CustomerCreate = lazy(() => import('@/pages/Customers/CustomerCreate'))
const CustomerDetail = lazy(() => import('@/pages/Customers/CustomerDetail'))
const OrderList    = lazy(() => import('@/pages/Orders'))
const OrderCreate  = lazy(() => import('@/pages/Orders/OrderCreate'))
const OrderDetail  = lazy(() => import('@/pages/Orders/OrderDetail'))
const NotFound     = lazy(() => import('@/pages/NotFound'))

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Suspense fallback={<PageSpinner />}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />

              <Route path="/products" element={<ProductList />} />
              <Route path="/products/new" element={<ProductCreate />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/products/:id/edit" element={<ProductEdit />} />

              <Route path="/customers" element={<CustomerList />} />
              <Route path="/customers/new" element={<CustomerCreate />} />
              <Route path="/customers/:id" element={<CustomerDetail />} />

              <Route path="/orders" element={<OrderList />} />
              <Route path="/orders/new" element={<OrderCreate />} />
              <Route path="/orders/:id" element={<OrderDetail />} />

              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
