import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

import Login              from './pages/Login'
import Register           from './pages/Register'
import Dashboard          from './pages/Dashboard'
import ArticleList        from './pages/articles/ArticleList'
import ArticleDetail      from './pages/articles/ArticleDetail'
import ArticleForm        from './pages/articles/ArticleForm'
import SearchPage         from './pages/SearchPage'
import ApprovalQueue      from './pages/approvals/ApprovalQueue'
import CategoryManagement from './pages/categories/CategoryManagement'
import UserManagement     from './pages/users/UserManagement'
import AnalyticsDashboard from './pages/analytics/AnalyticsDashboard'
import BookmarksPage      from './pages/BookmarksPage'
import TagsPage           from './pages/TagsPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />

      <Route path="/articles"          element={<ProtectedRoute><Layout><ArticleList /></Layout></ProtectedRoute>} />
      <Route path="/articles/new"      element={<ProtectedRoute roles={['admin','author']}><Layout><ArticleForm /></Layout></ProtectedRoute>} />
      <Route path="/articles/:id"      element={<ProtectedRoute><Layout><ArticleDetail /></Layout></ProtectedRoute>} />
      <Route path="/articles/:id/edit" element={<ProtectedRoute roles={['admin','author']}><Layout><ArticleForm /></Layout></ProtectedRoute>} />

      <Route path="/search"      element={<ProtectedRoute><Layout><SearchPage /></Layout></ProtectedRoute>} />
      <Route path="/bookmarks"   element={<ProtectedRoute><Layout><BookmarksPage /></Layout></ProtectedRoute>} />

      <Route path="/approvals"   element={<ProtectedRoute roles={['admin','reviewer']}><Layout><ApprovalQueue /></Layout></ProtectedRoute>} />
      <Route path="/categories"  element={<ProtectedRoute roles={['admin']}><Layout><CategoryManagement /></Layout></ProtectedRoute>} />
      <Route path="/tags"        element={<ProtectedRoute roles={['admin','author']}><Layout><TagsPage /></Layout></ProtectedRoute>} />
      <Route path="/users"       element={<ProtectedRoute roles={['admin']}><Layout><UserManagement /></Layout></ProtectedRoute>} />
      <Route path="/analytics"   element={<ProtectedRoute roles={['admin']}><Layout><AnalyticsDashboard /></Layout></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      </AuthProvider>
    </BrowserRouter>
  )
}
