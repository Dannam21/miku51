import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './layout/AdminLayout'
import { ReportsPage } from './pages/reports/ReportsPage'
import { inventoryLinks, primaryLinks } from './layout/navigation'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AdminLayout />}>
          {primaryLinks.map(({ path, label }) =>
            path === '/' ? (
              <Route key={path} index element={<h1>{label}</h1>} />
            ) : (
              <Route key={path} path={path} element={path === '/reportes' ? <ReportsPage /> : <h1>{label}</h1>} />
            ),
          )}
          <Route path="/inventario" element={<h1>Inventario</h1>} />
          {inventoryLinks.map(({ path, label }) => (
            <Route key={path} path={path} element={<h1>{label}</h1>} />
          ))}
          <Route path="*" element={<h1>Página no encontrada</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
