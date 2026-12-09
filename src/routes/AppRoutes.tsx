import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import DesignSystemPage from '@/pages/DesignSystemPage'
import HomePage from '@/pages/HomePage'
import CatalogPage from '@/pages/CatalogPage'
import ActivityDetailPage from '@/pages/ActivityDetailPage'
import LoginPage from '@/pages/LoginPage'
import ForgotPasswordPage from '@/pages/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/ResetPasswordPage'
import RegisterInvitePage from '@/pages/RegisterInvitePage'
import DashboardPage from '@/pages/DashboardPage'
import ActivityEditorPage from '@/pages/ActivityEditorPage'
import ReviewActivityPage from '@/pages/ReviewActivityPage'
import MembersPage from '@/pages/MembersPage'
import { useAuth } from '@/contexts/AuthContext'

/** Usuário autenticado que acessa /login vai direto para o painel. */
function LoginRoute() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/painel" replace /> : <LoginPage />
}

/** Exige sessão autenticada para acessar o painel interno. */
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      {/* Acessível apenas digitando a URL. */}
      <Route path="/design-system" element={<DesignSystemPage />} />

      {/* Público */}
      <Route path="/catalogo" element={<CatalogPage />} />
      <Route path="/atividade/:id" element={<ActivityDetailPage />} />

      {/* Autenticação */}
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
      <Route path="/recuperar-senha/:token" element={<ResetPasswordPage />} />
      <Route path="/cadastro/:token" element={<RegisterInvitePage />} />

      {/* Painel interno */}
      <Route
        path="/painel"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/painel/atividade/nova"
        element={
          <ProtectedRoute>
            <ActivityEditorPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/painel/atividade/:id/editar"
        element={
          <ProtectedRoute>
            <ActivityEditorPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/painel/atividade/:id/revisar"
        element={
          <ProtectedRoute>
            <ReviewActivityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/painel/membros"
        element={
          <ProtectedRoute>
            <MembersPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}