import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const pageTitles = {
  '/': 'Panel Principal',
  '/catalogos': 'Parámetros de Finca',
  '/animales': 'Hato y Animales',
  '/lotes': 'Potreros y Lotes',
  '/inventario': 'Bodega e Insumos',
  '/alimentacion-sanidad': 'Alimentación y Sanidad',
  '/produccion-lechera': 'Producción Lechera',
  '/ventas': 'Ventas de Ganado',
  '/personal': 'Contratos y Personal',
};

function getInitials(nombres, apellidos) {
  const first = nombres?.charAt(0)?.toUpperCase() || '';
  const last = apellidos?.charAt(0)?.toUpperCase() || '';
  return first + last || 'U';
}

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const currentTitle = pageTitles[location.pathname] || 'AgroGestor';
  const initials = getInitials(usuario?.nombres, usuario?.apellidos);
  const displayName = usuario?.nombres
    ? `${usuario.nombres}${usuario.apellidos ? ' ' + usuario.apellidos : ''}`
    : usuario?.username || 'Usuario';
  const rol = usuario?.rol || 'Sin rol';

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  async function handleLogout() {
    setMenuOpen(false);
    await logout(navigate);
  }

  return (
    <header className="sticky top-0 z-20 h-16 bg-surface-lowest/90 backdrop-blur-md border-b border-outline-variant/30 flex items-center justify-between px-8">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-xl">search</span>
          <input
            type="text"
            placeholder="Buscar en el sistema..."
            className="w-full bg-surface-container border border-outline-variant/60 rounded-full py-2 pl-10 pr-4 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-outline"
          />
        </div>
      </div>

      <div className="flex items-center gap-5">
        <button className="relative text-on-surface-variant hover:text-primary transition-colors">
          <span className="material-symbols-outlined text-xl">notifications</span>
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-error rounded-full ring-2 ring-surface-lowest"></span>
        </button>
        <div className="h-7 w-px bg-outline-variant/50"></div>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-on-surface leading-tight group-hover:text-primary transition-colors">{usuario?.nombres || usuario?.username || 'Usuario'}</p>
              <p className="text-caption text-on-surface-variant">{rol}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center border-2 border-primary/20 shadow-md hover:shadow-lg hover:scale-105 transition-all">
              <span className="text-on-primary font-bold text-xs">{initials}</span>
            </div>
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-14 w-80 bg-surface-lowest rounded-2xl shadow-2xl border border-outline-variant/30 overflow-hidden z-50">
              <div className="px-6 pt-6 pb-4 flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center mb-3 shadow-lg">
                  <span className="text-on-primary font-bold text-xl">{initials}</span>
                </div>
                <h3 className="text-lg font-bold text-on-surface">¡Hola, {usuario?.nombres || usuario?.username}!</h3>
                <span className="mt-1 inline-block px-3 py-0.5 rounded-full bg-primary-container text-on-primary-container text-xs font-semibold">
                  {rol}
                </span>
                <p className="mt-2 text-sm text-on-surface-variant">{usuario?.username}</p>
              </div>

              <div className="border-t border-outline-variant/30 px-4 py-3">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-error bg-error-container/30 hover:bg-error-container/60 transition-all"
                >
                  <span className="material-symbols-outlined text-lg">logout</span>
                  Cerrar Sesión
                </button>
              </div>

              <div className="px-6 py-3 bg-surface-container/50 border-t border-outline-variant/20">
                <p className="text-center text-xs text-on-surface-variant">
                  AgroGestor v1.0 • Finca Ganadera
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
