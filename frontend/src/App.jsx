import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Catalogos from './pages/Catalogos';
import Personal from './pages/Personal';
import Animales from './pages/Animales';
import Lotes from './pages/Lotes';
import PlaceholderPage from './pages/PlaceholderPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="catalogos" element={<Catalogos />} />
          <Route path="personal" element={<Personal />} />
          <Route path="animales" element={<Animales />} />
          <Route path="lotes" element={<Lotes />} />
          <Route path="inventario" element={<PlaceholderPage title="Bodega e Insumos" description="Control de existencias en bodega, entradas, salidas y alertas de stock mínimo." />} />
          <Route path="alimentacion-sanidad" element={<PlaceholderPage title="Alimentación y Sanidad" description="Bitácoras de alimentación diaria, eventos sanitarios, vacunaciones y tratamientos." />} />
          <Route path="produccion-lechera" element={<PlaceholderPage title="Producción Lechera" description="Registro de ordeño por animal, entregas diarias y cortes de pago semanales." />} />
          <Route path="ventas" element={<PlaceholderPage title="Ventas de Ganado" description="Registro de ventas en pie o por canal, facturación y gestión de compradores." />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
