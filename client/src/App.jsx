import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ui/ProtectedRoute';
import GuestRoute from './components/ui/GuestRoute';
import AdminRoute from './components/ui/AdminRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PostDetailPage from './pages/PostDetailPage';
import CreatePostPage from './pages/CreatePostPage';
import EditPostPage from './pages/EditPostPage';
import MyPostsPage from './pages/MyPostsPage';
import ProfilePage from './pages/ProfilePage';
import UsersPage from './pages/UsersPage';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-brutal-cream">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/posts/:id"
            element={
              <ProtectedRoute>
                <PostDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/posts/new"
            element={
              <AdminRoute>
                <CreatePostPage />
              </AdminRoute>
            }
          />
          <Route
            path="/posts/:id/edit"
            element={
              <AdminRoute>
                <EditPostPage />
              </AdminRoute>
            }
          />
          <Route
            path="/my-posts"
            element={
              <AdminRoute>
                <MyPostsPage />
              </AdminRoute>
            }
          />
          <Route
            path="/users"
            element={
              <AdminRoute>
                <UsersPage />
              </AdminRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <footer className="bg-brutal-black text-brutal-yellow border-t-4 border-brutal-black py-6 px-4 mt-auto">
        <div className="max-w-6xl mx-auto text-center font-semibold text-sm tracking-wide">
          © 2025-2026 bloggie — Full Stack Blog Platformu
        </div>
      </footer>
    </div>
  );
}
