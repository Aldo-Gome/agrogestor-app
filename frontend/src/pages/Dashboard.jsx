import { useEffect, useState } from 'react';
import api from '../services/api';

const statsConfig = [
  { key: 'animales', label: 'Cabezas de Ganado', endpoint: '/animales', icon: 'pets' },
  { key: 'lotes', label: 'Potreros Activos', endpoint: '/lotes', icon: 'grass' },
  { key: 'empleados', label: 'Personal de Finca', endpoint: '/empleados', icon: 'groups' },
  { key: 'insumos', label: 'Insumos en Bodega', endpoint: '/insumos', icon: 'inventory_2' },
];

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const responses = await Promise.allSettled(
          statsConfig.map((s) => api.get(s.endpoint))
        );
        const newStats = {};
        responses.forEach((res, i) => {
          if (res.status === 'fulfilled') {
            const data = res.value.data?.data ?? res.value.data ?? [];
            newStats[statsConfig[i].key] = Array.isArray(data) ? data.length : 0;
          } else {
            newStats[statsConfig[i].key] = 0;
          }
        });
        setStats(newStats);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  return (
    <div>
      <header className="mb-8">
        <h2 className="text-headline-lg text-on-surface tracking-tight">Panel Principal</h2>
        <p className="text-body-lg text-on-surface-variant mt-1">Vista general de la operación ganadera</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statsConfig.map((item) => (
          <div
            key={item.key}
            className="bg-surface-lowest rounded-xl border border-outline-variant/30 p-5 shadow-sm hover:shadow-md hover:border-primary/30 transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-2.5 rounded-lg bg-primary-fixed/40 group-hover:bg-primary-fixed transition-colors">
                <span className="material-symbols-outlined text-primary text-xl">{item.icon}</span>
              </div>
            </div>
            <p className="text-label-md text-on-surface-variant">{item.label}</p>
            <p className="mt-1 text-3xl font-bold text-on-surface tracking-tight">
              {loading ? (
                <span className="inline-block w-12 h-8 bg-surface-high rounded animate-pulse"></span>
              ) : (
                stats[item.key] ?? 0
              )}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-surface-lowest rounded-xl border border-outline-variant/30 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 border-b border-outline-variant/30 pb-3">
            <span className="w-2 h-2 rounded-full bg-secondary"></span>
            <h3 className="text-label-md font-bold text-on-surface uppercase tracking-wider">Actividad Reciente</h3>
          </div>
          <p className="text-sm text-on-surface-variant italic">
            Los registros de ordeño, alimentación y sanidad aparecerán aquí conforme se ingresen al sistema.
          </p>
        </div>
        <div className="bg-surface-lowest rounded-xl border border-outline-variant/30 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 border-b border-outline-variant/30 pb-3">
            <span className="w-2 h-2 rounded-full bg-error"></span>
            <h3 className="text-label-md font-bold text-on-surface uppercase tracking-wider">Alertas de la Finca</h3>
          </div>
          <p className="text-sm text-on-surface-variant italic">
            Alertas de insumos por agotarse, próximas vacunaciones y contratos por vencer se mostrarán aquí.
          </p>
        </div>
      </div>
    </div>
  );
}
