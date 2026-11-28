import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Display loading indicator while verifying initial authentication state
  if (loading) {
    return (
      <div className="page-loader">
        <span className="spinner" aria-hidden="true" />
        <p>Verifying session...</p>
      </div>
    );
  }

  // Redirect to login if user is not authenticated
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Deny access if user role is insufficient
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="page">
        <div className="card forbidden">
          <p className="forbidden-code">403</p>
          <h1>Access restricted</h1>
          <p>You don&apos;t have permission to view this page.</p>
          <Link to="/dashboard" className="btn btn-primary">Go to dashboard</Link>
        </div>
      </div>
    );
  }

  // Render nested child routes if validation succeeds
  return <Outlet />;
};
