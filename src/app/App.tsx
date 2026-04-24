import { useRef } from 'react'
import { RouterProvider } from 'react-router-dom'
import { AppProviders } from './providers/AppProviders'
import { ErrorBoundary } from '@/shared/components/feedback/ErrorBoundary'
import { createAppRouter } from './router'

export default function App() {
  const routerRef = useRef<ReturnType<typeof createAppRouter> | null>(null)
  if (!routerRef.current) {
    routerRef.current = createAppRouter()
  }

  return (
    <AppProviders>
      <ErrorBoundary>
        <RouterProvider router={routerRef.current} />
      </ErrorBoundary>
    </AppProviders>
  )
}
