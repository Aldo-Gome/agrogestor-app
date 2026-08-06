import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Catalogos from './pages/Catalogos';
import Personal from './pages/Personal';
import Animales from './pages/Animales';
import Lotes from './pages/Lotes';
import Inventario from './pages/Inventario';
import PlaceholderPage from './pages/PlaceholderPage';
import ProduccionLechera from './pages/ProduccionLechera';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login - full screen, outside Layout */}
        <Route path="login" element={<Login />} />

        {/* Protected app shell with Sidebar + Header */}
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="catalogos" element={<Catalogos />} />
          <Route path="personal" element={<Personal />} />
          <Route path="animales" element={<Animales />} />
          <Route path="lotes" element={<Lotes />} />
          <Route path="inventario" element={<Inventario />} />
          <Route path="alimentacion-sanidad" element={<PlaceholderPage title="Alimentación y Sanidad" description="Bitácoras de alimentación diaria, eventos sanitarios, vacunaciones y tratamientos." />} />
          <Route path="produccion-lechera" element={<ProduccionLechera />} />
          <Route path="ventas" element={<PlaceholderPage title="Ventas de Ganado" description="Registro de ventas en pie o por canal, facturación y gestión de compradores." />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
