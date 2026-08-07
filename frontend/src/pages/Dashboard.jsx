import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../config/roles';
import api from '../services/api';

const allStats = [
  { key: 'animales', label: 'Cabezas de Ganado', endpoint: '/animales', icon: 'pets', color: 'emerald', roles: 'all' },
  { key: 'lotes', label: 'Potreros Activos', endpoint: '/lotes', icon: 'grass', color: 'blue', roles: 'all' },
  { key: 'empleados', label: 'Personal de Finca', endpoint: '/empleados', icon: 'groups', color: 'violet', roles: [ROLES.ADMINISTRADOR] },
  { key: 'insumos', label: 'Insumos en Bodega', endpoint: '/insumos', icon: 'inventory_2', color: 'amber', roles: [ROLES.ADMINISTRADOR, ROLES.BODEGA] },
  { key: 'produccion', label: 'Litros Hoy', endpoint: null, icon: 'water_drop', color: 'sky', roles: [ROLES.ADMINISTRADOR, ROLES.ORDENADOR], mock: 247 },
  { key: 'vacunas', label: 'Vacunas Aplicadas', endpoint: null, icon: 'vaccines', color: 'rose', roles: [ROLES.ADMINISTRADOR, ROLES.SANIDAD], mock: 18 },
  { key: 'ventas_mes', label: 'Ventas del Mes', endpoint: null, icon: 'trending_up', color: 'teal', roles: [ROLES.ADMINISTRADOR, ROLES.VENTAS], mock: 5 },
];

const colorMap = {
  emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', border: 'border-emerald-100' },
  blue: { bg: 'bg-blue-50', icon: 'text-blue-600', border: 'border-blue-100' },
  violet: { bg: 'bg-violet-50', icon: 'text-violet-600', border: 'border-violet-100' },
  amber: { bg: 'bg-amber-50', icon: 'text-amber-600', border: 'border-amber-100' },
  sky: { bg: 'bg-sky-50', icon: 'text-sky-600', border: 'border-sky-100' },
  rose: { bg: 'bg-rose-50', icon: 'text-rose-600', border: 'border-rose-100' },
  teal: { bg: 'bg-teal-50', icon: 'text-teal-600', border: 'border-teal-100' },
};

const quickActions = [
  { label: 'Registrar Ordeño', icon: 'water_drop', path: '/produccion-lechera', roles: [ROLES.ADMINISTRADOR, ROLES.ORDENADOR] },
  { label: 'Nueva Vacuna', icon: 'vaccines', path: '/alimentacion-sanidad', roles: [ROLES.ADMINISTRADOR, ROLES.SANIDAD] },
  { label: 'Registrar Venta', icon: 'point_of_sale', path: '/ventas', roles: [ROLES.ADMINISTRADOR, ROLES.VENTAS] },
  { label: 'Ver Inventario', icon: 'inventory_2', path: '/inventario', roles: [ROLES.ADMINISTRADOR, ROLES.BODEGA] },
  { label: 'Gestionar Lotes', icon: 'grass', path: '/lotes', roles: 'all' },
  { label: 'Ver Animales', icon: 'pets', path: '/animales', roles: [ROLES.ADMINISTRADOR] },
];

export default function Dashboard() {
  const { usuario } = useAuth();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  const rol = usuario?.rol;
  const firstName = usuario?.nombres?.split(' ')[0] || usuario?.username || 'Usuario';

  const visibleStats = allStats.filter(
    (s) => s.roles === 'all' || s.roles.includes(rol)
  );

  const visibleActions = quickActions.filter(
    (a) => a.roles === 'all' || a.roles.includes(rol)
  );

  useEffect(() => {
    async function fetchStats() {
      try {
        const toFetch = visibleStats.filter((s) => s.endpoint);
        const responses = await Promise.allSettled(
          toFetch.map((s) => api.get(s.endpoint))
        );
        const newStats = {};
        responses.forEach((res, i) => {
          if (res.status === 'fulfilled') {
            const data = res.value.data?.data ?? res.value.data ?? [];
            newStats[toFetch[i].key] = Array.isArray(data) ? data.length : 0;
          } else {
            newStats[toFetch[i].key] = 0;
          }
        });
        visibleStats.forEach((s) => {
          if (s.mock !== undefined && !newStats[s.key]) {
            newStats[s.key] = s.mock;
          }
        });
        setStats(newStats);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/90 to-primary-container p-8 shadow-lg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-1/2 w-48 h-48 bg-white/5 rounded-full translate-y-1/2"></div>
        <div className="relative z-10">
          <p className="text-on-primary/70 text-sm font-medium">{getGreeting()}</p>
          <h1 className="text-2xl md:text-3xl font-bold text-on-primary mt-1">{firstName}</h1>
          <p className="text-on-primary/80 mt-2 text-sm max-w-lg">
            Bienvenido al panel de control de AgroGestor. Aquí puedes monitorear la operación de la finca en tiempo real.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div>
        <h2 className="text-lg font-bold text-on-surface mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-xl">monitoring</span>
          Resumen General
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visibleStats.map((item) => {
            const colors = colorMap[item.color];
            return (
              <div
                key={item.key}
                className={`relative bg-white rounded-xl border ${colors.border} p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group overflow-hidden`}
              >
                <div className={`absolute top-0 right-0 w-20 h-20 ${colors.bg} rounded-full -translate-y-1/2 translate-x-1/2 opacity-60 group-hover:opacity-100 transition-opacity`}></div>
                <div className="relative z-10">
                  <div className={`inline-flex p-2.5 rounded-lg ${colors.bg} mb-3`}>
                    <span className={`material-symbols-outlined text-xl ${colors.icon}`}>{item.icon}</span>
                  </div>
                  <p className="text-sm text-on-surface-variant font-medium">{item.label}</p>
                  <p className="mt-1 text-3xl font-bold text-on-surface tracking-tight">
                    {loading ? (
                      <span className="inline-block w-14 h-9 bg-gray-100 rounded-lg animate-pulse"></span>
                    ) : (
                      stats[item.key] ?? item.mock ?? 0
                    )}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      {visibleActions.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-on-surface mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-xl">bolt</span>
            Acciones Rápidas
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {visibleActions.map((action) => (
              <a
                key={action.label}
                href={action.path}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white border border-outline-variant/30 shadow-sm hover:shadow-md hover:border-primary/40 hover:-translate-y-0.5 transition-all duration-300 group"
              >
                <div className="p-3 rounded-full bg-primary-container/50 group-hover:bg-primary-container transition-colors">
                  <span className="material-symbols-outlined text-primary text-xl">{action.icon}</span>
                </div>
                <span className="text-xs font-medium text-on-surface-variant group-hover:text-on-surface text-center transition-colors">{action.label}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-outline-variant/30 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-outline-variant/20">
            <div className="p-2 rounded-lg bg-blue-50">
              <span className="material-symbols-outlined text-blue-600 text-lg">schedule</span>
            </div>
            <h3 className="text-sm font-bold text-on-surface uppercase tracking-wider">Actividad Reciente</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container/50">
              <span className="material-symbols-outlined text-on-surface-variant text-lg">info</span>
              <p className="text-sm text-on-surface-variant">
                Los registros de ordeño, alimentación y sanidad aparecerán aquí conforme se ingresen.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-outline-variant/30 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-outline-variant/20">
            <div className="p-2 rounded-lg bg-rose-50">
              <span className="material-symbols-outlined text-rose-600 text-lg">warning</span>
            </div>
            <h3 className="text-sm font-bold text-on-surface uppercase tracking-wider">Alertas de la Finca</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container/50">
              <span className="material-symbols-outlined text-on-surface-variant text-lg">check_circle</span>
              <p className="text-sm text-on-surface-variant">
                Sin alertas activas. La operación marcha con normalidad.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
