import { useLocation } from 'react-router-dom';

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

export default function Header() {
  const location = useLocation();
  const currentTitle = pageTitles[location.pathname] || 'AgroGestor';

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
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-on-surface leading-tight">Administrador</p>
            <p className="text-caption text-on-surface-variant">Finca AgroGestor</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center border border-outline-variant/40">
            <span className="text-on-primary-container font-bold text-xs">AD</span>
          </div>
        </div>
      </div>
    </header>
  );
}
