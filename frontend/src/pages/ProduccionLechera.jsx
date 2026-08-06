import { useEffect, useState } from 'react';
import api from '../services/api';

const TURNOS = [
  { value: 'manana', label: 'Mañana' },
  { value: 'tarde', label: 'Tarde' },
];

const detalleVacio = () => ({ id_animal: '', litros_producidos: '' });

export default function ProduccionLechera() {
  const [tab, setTab] = useState('entregas'); // 'entregas' | 'cortes'

  // Catálogos de apoyo para los selects
  const [lotes, setLotes] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [animales, setAnimales] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  // Datos principales
  const [entregas, setEntregas] = useState([]);
  const [cortes, setCortes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Formulario de nueva entrega
  const [formEntrega, setFormEntrega] = useState({
    fecha: '',
    id_lote: '',
    turno: 'manana',
    id_empleado_responsable: '',
  });
  const [detalles, setDetalles] = useState([detalleVacio()]);
  const [enviandoEntrega, setEnviandoEntrega] = useState(false);
  const [errorEntrega, setErrorEntrega] = useState('');

  // Formulario de nuevo corte
  const [formCorte, setFormCorte] = useState({
    fecha_inicio: '',
    fecha_fin: '',
    precio_por_litro: '',
    id_usuario: '',
  });
  const [enviandoCorte, setEnviandoCorte] = useState(false);
  const [errorCorte, setErrorCorte] = useState('');

  useEffect(() => {
    fetchTodo();
  }, []);

  async function fetchTodo() {
    setLoading(true);
    try {
      const [rEntregas, rCortes, rLotes, rEmpleados, rAnimales, rUsuarios] =
        await Promise.allSettled([
          api.get('/entregas-leche'),
          api.get('/cortes-pago-leche'),
          api.get('/lotes'),
          api.get('/empleados'),
          api.get('/animales'),
          api.get('/usuarios'),
        ]);

      if (rEntregas.status === 'fulfilled') setEntregas(rEntregas.value.data?.data ?? []);
      if (rCortes.status === 'fulfilled') setCortes(rCortes.value.data?.data ?? []);
      if (rLotes.status === 'fulfilled') setLotes(rLotes.value.data?.data ?? []);
      if (rEmpleados.status === 'fulfilled') setEmpleados(rEmpleados.value.data?.data ?? []);
      if (rAnimales.status === 'fulfilled') setAnimales(rAnimales.value.data?.data ?? []);
      if (rUsuarios.status === 'fulfilled') setUsuarios(rUsuarios.value.data?.data ?? []);
    } finally {
      setLoading(false);
    }
  }

  // ----- Manejo de filas de detalle (por animal) -----
  function handleDetalleChange(index, campo, valor) {
    setDetalles((prev) =>
      prev.map((d, i) => (i === index ? { ...d, [campo]: valor } : d))
    );
  }

  function agregarFila() {
    setDetalles((prev) => [...prev, detalleVacio()]);
  }

  function quitarFila(index) {
    setDetalles((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  }

  // ----- Enviar nueva entrega -----
  async function handleSubmitEntrega(e) {
    e.preventDefault();
    setErrorEntrega('');
    setEnviandoEntrega(true);
    try {
      await api.post('/entregas-leche', {
        ...formEntrega,
        id_lote: Number(formEntrega.id_lote),
        id_empleado_responsable: Number(formEntrega.id_empleado_responsable),
        detalles: detalles.map((d) => ({
          id_animal: Number(d.id_animal),
          litros_producidos: Number(d.litros_producidos),
        })),
      });
      setFormEntrega({ fecha: '', id_lote: '', turno: 'manana', id_empleado_responsable: '' });
      setDetalles([detalleVacio()]);
      fetchTodo();
    } catch (err) {
      const msg =
        err.response?.data?.message ??
        Object.values(err.response?.data?.errors ?? {})[0]?.[0] ??
        'No se pudo registrar la entrega. Verifica los datos.';
      setErrorEntrega(msg);
    } finally {
      setEnviandoEntrega(false);
    }
  }

  // ----- Anular entrega -----
  async function handleAnularEntrega(id) {
    if (!confirm('¿Anular esta entrega de leche?')) return;
    try {
      await api.delete(`/entregas-leche/${id}`);
      fetchTodo();
    } catch (err) {
      alert(err.response?.data?.message ?? 'No se pudo anular la entrega.');
    }
  }

  // ----- Enviar nuevo corte -----
  async function handleSubmitCorte(e) {
    e.preventDefault();
    setErrorCorte('');
    setEnviandoCorte(true);
    try {
      await api.post('/cortes-pago-leche', {
        ...formCorte,
        precio_por_litro: Number(formCorte.precio_por_litro),
        id_usuario: Number(formCorte.id_usuario),
      });
      setFormCorte({ fecha_inicio: '', fecha_fin: '', precio_por_litro: '', id_usuario: '' });
      fetchTodo();
    } catch (err) {
      const msg =
        err.response?.data?.message ??
        Object.values(err.response?.data?.errors ?? {})[0]?.[0] ??
        'No se pudo generar el corte de pago.';
      setErrorCorte(msg);
    } finally {
      setEnviandoCorte(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-outline-variant/40 bg-surface-container px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40';
  const labelClass = 'text-label-md text-on-surface-variant mb-1 block';

  return (
    <div>
      <header className="mb-8">
        <h2 className="text-headline-lg text-on-surface tracking-tight">Producción Lechera</h2>
        <p className="text-body-lg text-on-surface-variant mt-1">
          Registro de entregas de leche por lote y generación de cortes de pago
        </p>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-outline-variant/30">
        {[
          { key: 'entregas', label: 'Entregas de Leche' },
          { key: 'cortes', label: 'Cortes de Pago' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-label-md font-bold uppercase tracking-wider border-b-2 transition-colors ${
              tab === t.key
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'entregas' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Formulario nueva entrega */}
          <form
            onSubmit={handleSubmitEntrega}
            className="lg:col-span-2 bg-surface-lowest rounded-xl border border-outline-variant/30 p-6 shadow-sm h-fit"
          >
            <h3 className="text-label-md font-bold text-on-surface uppercase tracking-wider mb-4 border-b border-outline-variant/30 pb-3">
              Registrar Entrega
            </h3>

            {errorEntrega && (
              <p className="text-sm text-error bg-error/10 rounded-lg px-3 py-2 mb-4">
                {errorEntrega}
              </p>
            )}

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Fecha</label>
                <input
                  type="date"
                  required
                  className={inputClass}
                  value={formEntrega.fecha}
                  onChange={(e) => setFormEntrega({ ...formEntrega, fecha: e.target.value })}
                />
              </div>

              <div>
                <label className={labelClass}>Lote / Potrero</label>
                <select
                  required
                  className={inputClass}
                  value={formEntrega.id_lote}
                  onChange={(e) => setFormEntrega({ ...formEntrega, id_lote: e.target.value })}
                >
                  <option value="">Selecciona un lote</option>
                  {lotes.map((l) => (
                    <option key={l.id_lote} value={l.id_lote}>
                      {l.nombre_lote}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Turno</label>
                <select
                  required
                  className={inputClass}
                  value={formEntrega.turno}
                  onChange={(e) => setFormEntrega({ ...formEntrega, turno: e.target.value })}
                >
                  {TURNOS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Empleado Responsable</label>
                <select
                  required
                  className={inputClass}
                  value={formEntrega.id_empleado_responsable}
                  onChange={(e) =>
                    setFormEntrega({ ...formEntrega, id_empleado_responsable: e.target.value })
                  }
                >
                  <option value="">Selecciona un empleado</option>
                  {empleados.map((emp) => (
                    <option key={emp.id_empleado} value={emp.id_empleado}>
                      {emp.nombres} {emp.apellidos}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 border-t border-outline-variant/30">
                <div className="flex items-center justify-between mb-2">
                  <label className={labelClass + ' mb-0'}>Litros por animal</label>
                  <button
                    type="button"
                    onClick={agregarFila}
                    className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">add</span>
                    Agregar animal
                  </button>
                </div>

                <div className="space-y-2">
                  {detalles.map((d, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <select
                        required
                        className={inputClass}
                        value={d.id_animal}
                        onChange={(e) => handleDetalleChange(i, 'id_animal', e.target.value)}
                      >
                        <option value="">Animal</option>
                        {animales.map((a) => (
                          <option key={a.id_animal} value={a.id_animal}>
                            {a.arete ?? a.alias ?? `#${a.id_animal}`}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        placeholder="Litros"
                        className={inputClass + ' w-28'}
                        value={d.litros_producidos}
                        onChange={(e) =>
                          handleDetalleChange(i, 'litros_producidos', e.target.value)
                        }
                      />
                      <button
                        type="button"
                        onClick={() => quitarFila(i)}
                        disabled={detalles.length === 1}
                        className="text-on-surface-variant hover:text-error disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={enviandoEntrega}
                className="w-full mt-2 bg-primary-container text-on-primary-container font-bold text-label-md py-2.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {enviandoEntrega ? 'Guardando...' : 'Registrar Entrega'}
              </button>
            </div>
          </form>

          {/* Listado de entregas */}
          <div className="lg:col-span-3 bg-surface-lowest rounded-xl border border-outline-variant/30 shadow-sm overflow-hidden">
            <h3 className="text-label-md font-bold text-on-surface uppercase tracking-wider p-6 pb-4 border-b border-outline-variant/30">
              Historial de Entregas
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-high text-on-surface-variant text-label-md">
                  <tr>
                    <th className="text-left px-4 py-3">Fecha</th>
                    <th className="text-left px-4 py-3">Lote</th>
                    <th className="text-left px-4 py-3">Turno</th>
                    <th className="text-right px-4 py-3">Litros</th>
                    <th className="text-left px-4 py-3">Estado</th>
                    <th className="text-right px-4 py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-on-surface-variant">
                        Cargando...
                      </td>
                    </tr>
                  )}
                  {!loading && entregas.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-on-surface-variant italic">
                        No hay entregas registradas todavía.
                      </td>
                    </tr>
                  )}
                  {entregas.map((e, i) => (
                    <tr
                      key={e.id}
                      className={`border-t border-outline-variant/20 ${
                        i % 2 === 1 ? 'bg-surface-container/40' : ''
                      }`}
                    >
                      <td className="px-4 py-3">{e.fecha}</td>
                      <td className="px-4 py-3">{e.lote?.nombre_lote ?? '—'}</td>
                      <td className="px-4 py-3 capitalize">{e.turno}</td>
                      <td className="px-4 py-3 text-right font-semibold">{e.litros_totales}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-bold px-2 py-1 rounded-full ${
                            e.estado === 'anulado'
                              ? 'bg-error/10 text-error'
                              : 'bg-primary-fixed/40 text-primary'
                          }`}
                        >
                          {e.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {e.estado !== 'anulado' && (
                          <button
                            onClick={() => handleAnularEntrega(e.id)}
                            className="text-on-surface-variant hover:text-error"
                            title="Anular"
                          >
                            <span className="material-symbols-outlined text-lg">cancel</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'cortes' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Formulario nuevo corte */}
          <form
            onSubmit={handleSubmitCorte}
            className="lg:col-span-2 bg-surface-lowest rounded-xl border border-outline-variant/30 p-6 shadow-sm h-fit"
          >
            <h3 className="text-label-md font-bold text-on-surface uppercase tracking-wider mb-4 border-b border-outline-variant/30 pb-3">
              Generar Corte de Pago
            </h3>

            {errorCorte && (
              <p className="text-sm text-error bg-error/10 rounded-lg px-3 py-2 mb-4">
                {errorCorte}
              </p>
            )}

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Fecha Inicio</label>
                <input
                  type="date"
                  required
                  className={inputClass}
                  value={formCorte.fecha_inicio}
                  onChange={(e) => setFormCorte({ ...formCorte, fecha_inicio: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Fecha Fin</label>
                <input
                  type="date"
                  required
                  className={inputClass}
                  value={formCorte.fecha_fin}
                  onChange={(e) => setFormCorte({ ...formCorte, fecha_fin: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Precio por Litro (L.)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  className={inputClass}
                  value={formCorte.precio_por_litro}
                  onChange={(e) =>
                    setFormCorte({ ...formCorte, precio_por_litro: e.target.value })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Generado por</label>
                <select
                  required
                  className={inputClass}
                  value={formCorte.id_usuario}
                  onChange={(e) => setFormCorte({ ...formCorte, id_usuario: e.target.value })}
                >
                  <option value="">Selecciona un usuario</option>
                  {usuarios.map((u) => (
                    <option key={u.id_usuario} value={u.id_usuario}>
                      {u.username}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={enviandoCorte}
                className="w-full mt-2 bg-primary-container text-on-primary-container font-bold text-label-md py-2.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {enviandoCorte ? 'Generando...' : 'Generar Corte'}
              </button>
              <p className="text-xs text-on-surface-variant italic">
                Se agruparán automáticamente todas las entregas registradas dentro del rango de fechas.
              </p>
            </div>
          </form>

          {/* Listado de cortes */}
          <div className="lg:col-span-3 bg-surface-lowest rounded-xl border border-outline-variant/30 shadow-sm overflow-hidden">
            <h3 className="text-label-md font-bold text-on-surface uppercase tracking-wider p-6 pb-4 border-b border-outline-variant/30">
              Historial de Cortes
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-high text-on-surface-variant text-label-md">
                  <tr>
                    <th className="text-left px-4 py-3">Período</th>
                    <th className="text-right px-4 py-3">Litros</th>
                    <th className="text-right px-4 py-3">Precio/L</th>
                    <th className="text-right px-4 py-3">Total a Pagar</th>
                    <th className="text-left px-4 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-on-surface-variant">
                        Cargando...
                      </td>
                    </tr>
                  )}
                  {!loading && cortes.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-on-surface-variant italic">
                        No hay cortes de pago generados todavía.
                      </td>
                    </tr>
                  )}
                  {cortes.map((c, i) => (
                    <tr
                      key={c.id}
                      className={`border-t border-outline-variant/20 ${
                        i % 2 === 1 ? 'bg-surface-container/40' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        {c.fecha_inicio} — {c.fecha_fin}
                      </td>
                      <td className="px-4 py-3 text-right">{c.total_litros}</td>
                      <td className="px-4 py-3 text-right">L. {c.precio_por_litro}</td>
                      <td className="px-4 py-3 text-right font-semibold">L. {c.total_pagar}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-bold px-2 py-1 rounded-full ${
                            c.estado_corte === 'cerrado'
                              ? 'bg-primary-fixed/40 text-primary'
                              : 'bg-surface-high text-on-surface-variant'
                          }`}
                        >
                          {c.estado_corte}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
