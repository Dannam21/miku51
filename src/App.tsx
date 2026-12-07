import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { RouteLoading } from './routes/RouteLoading'
import { routePatterns } from './routes/paths'

const AdminRoutes = lazy(() => import('./routes/AdminRoutes'))

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="grid min-h-dvh place-items-center bg-[#fbf3e8]"><RouteLoading /></div>}>
        <Routes>
          <Route path={routePatterns.catchAll} element={<AdminRoutes />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
