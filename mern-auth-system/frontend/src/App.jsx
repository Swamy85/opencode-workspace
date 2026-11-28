import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';

const navLinkClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <header className="app-nav">
            <Link to="/login" className="nav-brand">
              <span className="brand-mark" aria-hidden="true">AS</span>
              <span>Auth System</span>
            </Link>

            <nav className="nav-links" aria-label="Main navigation">
              <NavLink to="/register" className={navLinkClass}>Register</NavLink>
              <NavLink to="/login" className={navLinkClass}>Login</NavLink>
              <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
              <NavLink to="/admin" className={navLinkClass}>Admin</NavLink>
            </nav>
          </header>

          <main className="app-main">
            <Routes>
              {/* Public Routes */}
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />

              {/* User Protected Routes (Requires 'user' or 'admin' role) */}
              <Route element={<ProtectedRoute allowedRoles={['user', 'admin']} />}>
                <Route path="/dashboard" element={<Dashboard />} />
              </Route>

              {/* Admin Protected Routes (Requires 'admin' role only) */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin" element={<AdminPanel />} />
              </Route>
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
