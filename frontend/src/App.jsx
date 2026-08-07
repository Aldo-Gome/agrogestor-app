import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleProtectedRoute from './components/RoleProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Catalogos from './pages/Catalogos';
import Personal from './pages/Personal';
import Animales from './pages/Animales';
import Lotes from './pages/Lotes';
import Inventario from './pages/Inventario';
import AlimentacionSanidad from './pages/AlimentacionSanidad';
import ProduccionLechera from './pages/ProduccionLechera';
import Ventas from './pages/Ventas';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="login" element={<Login />} />

          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="catalogos" element={<RoleProtectedRoute><Catalogos /></RoleProtectedRoute>} />
            <Route path="personal" element={<RoleProtectedRoute><Personal /></RoleProtectedRoute>} />
            <Route path="animales" element={<RoleProtectedRoute><Animales /></RoleProtectedRoute>} />
            <Route path="lotes" element={<RoleProtectedRoute><Lotes /></RoleProtectedRoute>} />
            <Route path="inventario" element={<RoleProtectedRoute><Inventario /></RoleProtectedRoute>} />
            <Route path="alimentacion-sanidad" element={<RoleProtectedRoute><AlimentacionSanidad /></RoleProtectedRoute>} />
            <Route path="produccion-lechera" element={<RoleProtectedRoute><ProduccionLechera /></RoleProtectedRoute>} />
            <Route path="ventas" element={<RoleProtectedRoute><Ventas /></RoleProtectedRoute>} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
