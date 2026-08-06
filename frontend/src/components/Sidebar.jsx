import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import api from '../services/api';
import logoImg from '../assets/agrogestor-logo.png';

const navigation = [
  { name: 'Inicio', path: '/', icon: 'home' },
  { name: 'Parámetros de Finca', path: '/catalogos', icon: 'dataset' },
  { name: 'Hato y Animales', path: '/animales', icon: 'pets' },
  { name: 'Potreros y Lotes', path: '/lotes', icon: 'grass' },
  { name: 'Bodega e Insumos', path: '/inventario', icon: 'inventory_2' },
  { name: 'Alimentación y Sanidad', path: '/alimentacion-sanidad', icon: 'vaccines' },
  { name: 'Producción Lechera', path: '/produccion-lechera', icon: 'water_drop' },
  { name: 'Ventas de Ganado', path: '/ventas', icon: 'point_of_sale' },
  { name: 'Contratos y Personal', path: '/personal', icon: 'group' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await api.post('/logout');
    } catch {
      // Token may already be invalid — proceed with cleanup
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      navigate('/login');
    }
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-surface-lowest border-r border-outline-variant/30 flex flex-col shadow-sm">
      <div className="px-6 flex items-center gap-4 py-7 mb-2">
        <img src={logoImg} alt="AgroGestor" className="w-11 h-11 rounded-lg border border-outline-variant shadow-sm object-contain" />
        <div>
          <h1 className="text-primary font-bold text-lg tracking-wide leading-tight">AgroGestor</h1>
          <p className="text-on-surface-variant text-caption">v1.0 — Finca</p>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-primary-container text-on-primary-container shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`material-symbols-outlined text-xl transition-colors ${isActive ? '' : 'group-hover:text-primary'}`}
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {item.icon}
                </span>
                <span className={isActive ? 'font-bold' : ''}>{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 pt-4 pb-5 border-t border-outline-variant/40 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button className="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined text-xl">settings</span>
          </button>
          <button className="p-2 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined text-xl">help</span>
          </button>
        </div>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-all disabled:opacity-50"
          title="Cerrar sesión"
        >
          <span className="material-symbols-outlined text-xl">logout</span>
          <span className="hidden xl:inline">Salir</span>
        </button>
      </div>
    </aside>
  );
}
