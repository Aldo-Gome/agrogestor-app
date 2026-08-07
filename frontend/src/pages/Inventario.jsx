import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import CrudTable from '../components/CrudTable';

function StatusBadge({ value }) {
  const isActive = value === 'activo';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-caption font-medium ${
      isActive ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-highest text-on-surface-variant'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-secondary animate-pulse' : 'bg-outline'}`}></span>
      {isActive ? 'Activo' : 'Inactivo'}
    </span>
  );
}

function MovimientoBadge({ value }) {
  const styles = {
    entrada: 'bg-primary-fixed text-primary',
    salida: 'bg-error-container text-error',
    ajuste: 'bg-surface-highest text-on-surface-variant',
  };
  const labels = { entrada: 'Entrada ▲', salida: 'Salida ▼', ajuste: 'Ajuste ⚠️' };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-caption font-medium ${styles[value] || ''}`}>
      {labels[value] || value}
    </span>
  );
}

export default function Inventario() {
  const [activeTab, setActiveTab] = useState('insumos');
  const [categorias, setCategorias] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [insumos, setInsumos] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loadingMovs, setLoadingMovs] = useState(false);
  const [showMovModal, setShowMovModal] = useState(false);
  const [savingMov, setSavingMov] = useState(false);
  const [movErrors, setMovErrors] = useState({});
  const [movFormData, setMovFormData] = useState({
    id_insumo: '',
    tipo_movimiento: 'entrada',
    cantidad: '',
    costo_unitario: '',
    origen_modulo: 'compra',
    observacion: '',
    id_usuario: 1, // Usuario por defecto (Administrador)
  });

  const fetchCatalogs = useCallback(async () => {
    try {
      const [catRes, uniRes, insRes] = await Promise.all([
        api.get('/categorias-insumos'),
        api.get('/unidades-medida'),
        api.get('/insumos'),
      ]);
      setCategorias(catRes.data?.data ?? []);
      setUnidades(uniRes.data?.data ?? []);
      setInsumos(insRes.data?.data ?? []);
    } catch (err) {
      console.error('Error fetching catalogs', err);
    }
  }, []);

  const fetchMovements = useCallback(async () => {
    setLoadingMovs(true);
    try {
      const res = await api.get('/movimientos-inventario');
      setMovements(res.data?.data ?? []);
    } catch (err) {
      console.error('Error fetching movements', err);
    } finally {
      setLoadingMovs(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalogs();
    if (activeTab === 'movimientos') {
      fetchMovements();
    }
  }, [activeTab, fetchCatalogs, fetchMovements]);

  function openCreateMov() {
    setMovFormData({
      id_insumo: '',
      tipo_movimiento: 'entrada',
      cantidad: '',
      costo_unitario: '',
      origen_modulo: 'compra',
      observacion: '',
      id_usuario: 1,
    });
    setMovErrors({});
    setShowMovModal(true);
  }

  async function handleMovSubmit(e) {
    e.preventDefault();
    setSavingMov(true);
    setMovErrors({});
    try {
      await api.post('/movimientos-inventario', {
        id_insumo: Number(movFormData.id_insumo),
        tipo_movimiento: movFormData.tipo_movimiento,
        cantidad: Number(movFormData.cantidad),
        costo_unitario: Number(movFormData.costo_unitario),
        origen_modulo: movFormData.origen_modulo,
        observacion: movFormData.observacion || null,
        id_usuario: Number(movFormData.id_usuario),
      });
      setShowMovModal(false);
      fetchMovements();
      fetchCatalogs(); // Actualizar stock de insumos
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        setMovErrors(err.response.data.errors);
      } else {
        alert(err.response?.data?.message || 'Error al registrar el movimiento');
      }
    } finally {
      setSavingMov(false);
    }
  }

  const columnsInsumo = [
    { key: 'id_insumo', label: 'Código' },
    { key: 'nombre_insumo', label: 'Nombre' },
    { key: 'id_categoria_insumo', label: 'Categoría', render: (v, r) => r.categoria_insumo?.nombre_categoria_insumo || `ID: ${v}` },
    { key: 'id_unidad_medida', label: 'Medida', render: (v, r) => r.unidad_medida?.abreviatura || `ID: ${v}` },
    { key: 'stock_actual', label: 'Stock' },
    { key: 'stock_minimo', label: 'Mínimo' },
    { key: 'costo_unitario_promedio', label: 'Costo Unit.', render: (v) => `L ${Number(v || 0).toLocaleString('es-HN', { minimumFractionDigits: 2 })}` },
    { key: 'estado_insumo', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
  ];

  const formFieldsInsumo = [
    { name: 'nombre_insumo', label: 'Nombre del Insumo', required: true, placeholder: 'Ej: Concentrado Lechero, Ivermectina' },
    { name: 'id_categoria_insumo', label: 'Categoría', type: 'select', required: true, options: categorias.map(c => ({ value: c.id_categoria_insumo, label: c.nombre_categoria_insumo })) },
    { name: 'id_unidad_medida', label: 'Unidad de Medida', type: 'select', required: true, options: unidades.map(u => ({ value: u.id_unidad_medida, label: u.nombre_unidad })) },
    { name: 'stock_minimo', label: 'Stock Mínimo', type: 'number', required: true, default: '0' },
    { name: 'costo_unitario_promedio', label: 'Costo Unitario Inicial (L)', type: 'number', required: true, default: '0' },
  ];

  return (
    <div>
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-headline-lg text-on-surface tracking-tight">Bodega e Insumos</h2>
          <p className="text-body-lg text-on-surface-variant mt-1">
            Administre inventarios de alimentos, vacunas y suministros, y consulte la bitácora de movimientos.
          </p>
        </div>
        {activeTab === 'movimientos' && (
          <button
            onClick={openCreateMov}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary text-label-md font-semibold rounded-lg hover:bg-primary/90 shadow-md transition-all duration-200"
          >
            <span className="material-symbols-outlined text-lg">swap_horiz</span>
            Registrar Movimiento
          </button>
        )}
      </header>

      {/* Tabs Navigation */}
      <div className="w-full border-b border-outline-variant/30 mb-8 overflow-hidden">
        <div className="flex gap-6 overflow-x-auto pb-2 pt-1 px-1">
          <button
            onClick={() => setActiveTab('insumos')}
            className={`text-label-md whitespace-nowrap transition-all px-1 py-2.5 border-b-2 ${
              activeTab === 'insumos'
                ? 'text-primary font-semibold border-primary bg-primary-fixed/30 rounded-t-sm'
                : 'text-on-surface-variant border-transparent hover:text-on-surface'
            }`}
          >
            Existencias (Insumos)
          </button>
          <button
            onClick={() => setActiveTab('movimientos')}
            className={`text-label-md whitespace-nowrap transition-all px-1 py-2.5 border-b-2 ${
              activeTab === 'movimientos'
                ? 'text-primary font-semibold border-primary bg-primary-fixed/30 rounded-t-sm'
                : 'text-on-surface-variant border-transparent hover:text-on-surface'
            }`}
          >
            Bitácora de Movimientos
          </button>
        </div>
      </div>

      <section className="bg-surface-lowest rounded-xl p-6 border border-outline-variant/30 shadow-sm">
        {activeTab === 'insumos' ? (
          <CrudTable
            key="crud-insumos"
            endpoint="/insumos"
            columns={columnsInsumo}
            formFields={formFieldsInsumo}
            title="Insumos y Suministros"
          />
        ) : (
          <div>
            <div className="mb-6">
              <h3 className="text-headline-md text-on-surface font-semibold">Historial de Inventario</h3>
              <p className="text-caption text-on-surface-variant mt-1">{movements.length} movimiento(s) registrado(s)</p>
            </div>

            {loadingMovs ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="w-10 h-10 border-4 border-primary-fixed border-t-primary rounded-full animate-spin"></div>
                <p className="text-sm text-on-surface-variant mt-4">Consultando bitácora...</p>
              </div>
            ) : movements.length === 0 ? (
              <div className="text-center py-16 bg-surface-container rounded-xl border border-outline-variant/30">
                <span className="material-symbols-outlined text-outline text-5xl mb-3 block">history</span>
                <p className="text-sm font-medium text-on-surface-variant mb-1">Sin movimientos registrados</p>
                <p className="text-caption text-outline">Registre un movimiento de entrada o ajuste para comenzar</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-outline-variant/30 shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-surface-high border-b border-outline-variant/30">
                    <tr>
                      <th className="px-4 py-3.5 text-left text-label-md font-semibold text-on-surface-variant uppercase tracking-wider">Cód</th>
                      <th className="px-4 py-3.5 text-left text-label-md font-semibold text-on-surface-variant uppercase tracking-wider">Insumo</th>
                      <th className="px-4 py-3.5 text-left text-label-md font-semibold text-on-surface-variant uppercase tracking-wider">Tipo</th>
                      <th className="px-4 py-3.5 text-left text-label-md font-semibold text-on-surface-variant uppercase tracking-wider">Cant</th>
                      <th className="px-4 py-3.5 text-left text-label-md font-semibold text-on-surface-variant uppercase tracking-wider">Costo Unit</th>
                      <th className="px-4 py-3.5 text-left text-label-md font-semibold text-on-surface-variant uppercase tracking-wider">Fecha</th>
                      <th className="px-4 py-3.5 text-left text-label-md font-semibold text-on-surface-variant uppercase tracking-wider">Origen</th>
                      <th className="px-4 py-3.5 text-left text-label-md font-semibold text-on-surface-variant uppercase tracking-wider">Usuario</th>
                      <th className="px-4 py-3.5 text-left text-label-md font-semibold text-on-surface-variant uppercase tracking-wider">Observación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20">
                    {movements.map((mov, idx) => (
                      <tr key={mov.id || idx} className={`transition-colors hover:bg-surface-container/50 ${idx % 2 === 0 ? 'bg-surface-lowest' : 'bg-surface-low/50'}`}>
                        <td className="px-4 py-3 font-medium text-on-surface-variant">{mov.id}</td>
                        <td className="px-4 py-3 text-on-surface font-semibold">{mov.insumo?.nombre_insumo || `Insumo ID: ${mov.id_insumo}`}</td>
                        <td className="px-4 py-3"><MovimientoBadge value={mov.tipo_movimiento} /></td>
                        <td className="px-4 py-3 text-on-surface">{mov.cantidad}</td>
                        <td className="px-4 py-3 text-on-surface">L {Number(mov.costo_unitario || 0).toFixed(2)}</td>
                        <td className="px-4 py-3 text-on-surface-variant">{mov.fecha_movimiento}</td>
                        <td className="px-4 py-3 text-label-md font-semibold uppercase tracking-wider text-primary">{mov.origen_modulo}</td>
                        <td className="px-4 py-3 text-on-surface-variant">{mov.usuario?.username || `ID: ${mov.id_usuario}`}</td>
                        <td className="px-4 py-3 text-on-surface-variant truncate max-w-xs">{mov.observacion || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Modal para Registrar Movimiento */}
      {showMovModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm" onClick={() => setShowMovModal(false)}></div>
          <div className="relative bg-surface-lowest rounded-xl shadow-2xl w-full max-w-lg p-7 max-h-[90vh] overflow-y-auto border border-outline-variant/30">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-headline-md text-on-surface font-semibold">Registrar Movimiento de Bodega</h4>
              <button onClick={() => setShowMovModal(false)} className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleMovSubmit} className="space-y-5">
              {/* Insumo */}
              <div>
                <label className="block text-label-md font-medium text-on-surface mb-2">Insumo <span className="text-error">*</span></label>
                <select
                  value={movFormData.id_insumo}
                  onChange={(e) => setMovFormData({ ...movFormData, id_insumo: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
                  required
                >
                  <option value="">— Seleccionar Insumo —</option>
                  {insumos.filter(i => i.estado_insumo === 'activo').map((i) => (
                    <option key={i.id_insumo} value={i.id_insumo}>{i.nombre_insumo} (Stock actual: {i.stock_actual})</option>
                  ))}
                </select>
                {movErrors.id_insumo && <p className="mt-1 text-caption text-error">{movErrors.id_insumo[0]}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Tipo de Movimiento */}
                <div>
                  <label className="block text-label-md font-medium text-on-surface mb-2">Tipo de Movimiento <span className="text-error">*</span></label>
                  <select
                    value={movFormData.tipo_movimiento}
                    onChange={(e) => setMovFormData({ ...movFormData, tipo_movimiento: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
                    required
                  >
                    <option value="entrada">Entrada ▲</option>
                    <option value="salida">Salida ▼</option>
                    <option value="ajuste">Ajuste ⚠️</option>
                  </select>
                  {movErrors.tipo_movimiento && <p className="mt-1 text-caption text-error">{movErrors.tipo_movimiento[0]}</p>}
                </div>

                {/* Origen Módulo */}
                <div>
                  <label className="block text-label-md font-medium text-on-surface mb-2">Origen / Módulo <span className="text-error">*</span></label>
                  <select
                    value={movFormData.origen_modulo}
                    onChange={(e) => setMovFormData({ ...movFormData, origen_modulo: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
                    required
                  >
                    <option value="compra">Compra</option>
                    <option value="ajuste_manual">Ajuste Manual</option>
                  </select>
                  {movErrors.origen_modulo && <p className="mt-1 text-caption text-error">{movErrors.origen_modulo[0]}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Cantidad */}
                <div>
                  <label className="block text-label-md font-medium text-on-surface mb-2">Cantidad <span className="text-error">*</span></label>
                  <input
                    type="number"
                    step="0.01"
                    value={movFormData.cantidad}
                    onChange={(e) => setMovFormData({ ...movFormData, cantidad: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-outline"
                    placeholder="Ej: 10.00"
                    required
                  />
                  {movErrors.cantidad && <p className="mt-1 text-caption text-error">{movErrors.cantidad[0]}</p>}
                </div>

                {/* Costo Unitario */}
                <div>
                  <label className="block text-label-md font-medium text-on-surface mb-2">Costo Unitario (L) <span className="text-error">*</span></label>
                  <input
                    type="number"
                    step="0.01"
                    value={movFormData.costo_unitario}
                    onChange={(e) => setMovFormData({ ...movFormData, costo_unitario: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-outline"
                    placeholder="Ej: 5.50"
                    required
                  />
                  {movErrors.costo_unitario && <p className="mt-1 text-caption text-error">{movErrors.costo_unitario[0]}</p>}
                </div>
              </div>

              {/* Observación */}
              <div>
                <label className="block text-label-md font-medium text-on-surface mb-2">Observación</label>
                <textarea
                  value={movFormData.observacion}
                  onChange={(e) => setMovFormData({ ...movFormData, observacion: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-outline h-20 resize-none"
                  placeholder="Detalles del movimiento..."
                />
                {movErrors.observacion && <p className="mt-1 text-caption text-error">{movErrors.observacion[0]}</p>}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/30">
                <button type="button" onClick={() => setShowMovModal(false)} className="px-5 py-2.5 text-label-md font-medium text-on-surface bg-surface-container border border-outline-variant rounded-lg hover:bg-surface-high transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={savingMov} className="px-5 py-2.5 text-label-md font-semibold text-on-primary bg-primary rounded-lg hover:bg-primary/90 disabled:opacity-50 shadow-md transition-all">
                  {savingMov ? 'Guardando...' : 'Registrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
