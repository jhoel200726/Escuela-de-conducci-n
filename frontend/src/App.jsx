import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import RutaProtegida from './auth/RutaProtegida.jsx'
import LoginPage from './pages/LoginPage.jsx'

// El módulo del examen vive en su propia carpeta y en su propia ruta.
const ClasesLayout = lazy(() => import('./modules/clases-practicas/ClasesLayout.jsx'))
const ClasesListPage = lazy(() => import('./modules/clases-practicas/ClasesListPage.jsx'))
const ClaseFormPage = lazy(() => import('./modules/clases-practicas/ClaseFormPage.jsx'))

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RutaProtegida />}>
          <Route path="/" element={<Navigate to="/clases-practicas" replace />} />

          {/* TEMA 13 · DESIGN-4 */}
          <Route path="/clases-practicas" element={<ClasesLayout />}>
            <Route index element={<ClasesListPage />} />
            <Route path="nueva" element={<ClaseFormPage />} />
            <Route path=":id/editar" element={<ClaseFormPage />} />
          </Route>

        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
