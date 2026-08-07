import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { hasAccess } from '../config/roles';

export default function RoleProtectedRoute({ children }) {
  const { usuario } = useAuth();
  const location = useLocation();

  if (!usuario) {
    return <Navigate replace to="/login" />;
  }

  const rol = usuario.rol;

  if (!hasAccess(rol, location.pathname)) {
    return <Navigate replace to="/" />;
  }

  return children;
}
