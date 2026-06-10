import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';
import ErrorAlert from './ErrorAlert';

export default function AdminRoute({ children }) {
  const { isAdmin, loading, isAuthenticated } = useAuth();

  if (loading) return <LoadingSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <ErrorAlert message="bu sayfaya erişmek için admin yetkisi gerekiyor." />
      </div>
    );
  }

  return children;
}
