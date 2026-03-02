import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AppLayout from '@/layouts/AppLayout'
import LinesPage from '@/pages/LinesPage'
import HubsPage from '@/pages/HubsPage'
import PostalCodeAreasPage from '@/pages/PostalCodeAreasPage'
import SchedulesPage from '@/pages/SchedulesPage'
import SimulatorPage from '@/pages/SimulatorPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/lines" replace />} />
            <Route path="lines" element={<LinesPage />} />
            <Route path="hubs" element={<HubsPage />} />
            <Route path="postal-code-areas" element={<PostalCodeAreasPage />} />
            <Route path="schedules" element={<SchedulesPage />} />
            <Route path="simulator" element={<SimulatorPage />} />
            <Route path="*" element={<Navigate to="/lines" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
