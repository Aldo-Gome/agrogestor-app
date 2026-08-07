import { useState, useEffect } from 'react';
import api from '../services/api';
import CrudTable from '../components/CrudTable';

const tabs = [
  { id: 'ventas', label: 'Historial de Ventas', icon: 'point_of_sale' },
  { id: 'clientes', label: 'Clientes', icon: 'groups' },
  { id: 'tipos-venta', label: 'Tipos de Venta', icon: 'category' },
];

const fmt = (n) =>
  Number(n).toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ─── Estilos compartidos (misma estética en toda la app) ───────────────────
const inputCls =
  'w-full h-[40px] px-4 bg-surface-container-lowest border border-outline-variant rounded-xl text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors leading-normal';
const labelCls = 'block text-label-sm font-semibold text-on-surface-variant mb-1.5';
const pillBtnPrimary =
  'inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary font-semibold rounded-full text-sm hover:bg-primary/90 active:scale-[0.98] shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:pointer-events-none';
const pillBtnGhost =
  'px-4 py-2 text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-full transition-colors';
const iconBtn =
  'w-9 h-9 rounded-full flex items-center justify-center transition-colors';

// Radio de esquina forzado por inline-style, como respaldo por si la clase
// rounded-2xl no se genera en el build (evita el problema de esquinas cuadradas).
const cardRadius = { borderRadius: '1rem' };
const cardRadiusLg = { borderRadius: '1.25rem' };
const modalRadius = { borderRadius: '1.5rem' };

const StatusBadge = ({ estado }) => {
  const isActive = estado === 'registrado';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-caption font-medium ${isActive ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-highest text-on-surface-variant'
        }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-secondary animate-pulse' : 'bg-outline'}`} />
      {isActive ? 'Registrada' : 'Anulada'}
    </span>
  );
};
// Nota: sin uso por ahora — la columna "Estado" se quitó de la tabla para ganar espacio.
// El aviso de "Anulada" sigue visible en el badge del modal de detalle y como fila atenuada (opacity-60).

export default function Ventas() {
  const [activeTab, setActiveTab] = useState('ventas');
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Modals
  const [showCreate, setShowCreate] = useState(false);
  const [showDetalle, setShowDetalle] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showConfirmAnular, setShowConfirmAnular] = useState(false);
  const [selectedVenta, setSelectedVenta] = useState(null);
  const [loadingDetalle, setLoadingDetalle] = useState(false);

  // Catalogos
  const [clientes, setClientes] = useState([]);
  const [tiposVenta, setTiposVenta] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [animales, setAnimales] = useState([]);

  // Formulario nueva venta
  const [modalidadPrecio, setModalidadPrecio] = useState('global');
  const emptyForm = {
    fecha_venta: new Date().toISOString().split('T')[0],
    id_cliente: '',
    id_tipo_venta: '',
    id_empleado_responsable: '',
    precio_por_libra: '',
    precio_global: '',
  };
  const [formData, setFormData] = useState(emptyForm);
  const [editData, setEditData] = useState(emptyForm);
  const [editModalidadPrecio, setEditModalidadPrecio] = useState('global');
  const [detalles, setDetalles] = useState([]);
  const [animalTemp, setAnimalTemp] = useState('');
  const [pesoTemp, setPesoTemp] = useState('');

  const modalidadVenta = tiposVenta.find(
    t => t.id_tipo_venta.toString() === formData.id_tipo_venta?.toString()
  )?.nombre_tipo_venta === 'Venta Individual' ? 'individual' : (formData.id_tipo_venta ? 'lote' : 'individual');

  useEffect(() => {
    if (activeTab === 'ventas') fetchVentas();
  }, [activeTab]);

  async function fetchVentas() {
    setLoading(true);
    try {
      const res = await api.get('/ventas');
      setVentas(res.data?.data || []);
    } catch { setVentas([]); }
    finally { setLoading(false); }
  }

  async function fetchCatalogos() {
    try {
      const [cliRes, tvRes, empRes, aniRes] = await Promise.all([
        api.get('/clientes'), api.get('/tipos-venta'),
        api.get('/empleados'), api.get('/animales'),
      ]);
      setClientes(cliRes.data?.data || []);
      setTiposVenta(tvRes.data?.data || []);
      setEmpleados(empRes.data?.data || []);
      setAnimales((aniRes.data?.data || []).filter(a => a.estado_actual === 'activo'));
    } catch (e) { console.error(e); }
  }

  async function openDetalle(venta) {
    setShowDetalle(true);
    setSelectedVenta(null);
    setLoadingDetalle(true);
    try {
      const res = await api.get(`/ventas/${venta.id}`);
      setSelectedVenta(res.data?.data || venta);
    } catch { setSelectedVenta(venta); }
    finally { setLoadingDetalle(false); }
  }

  async function openEdit(venta) {
    await fetchCatalogos();
    const esMPeso = venta.precio_por_libra && Number(venta.precio_por_libra) > 0;
    setEditModalidadPrecio(esMPeso ? 'peso' : 'global');
    setEditData({
      fecha_venta: venta.fecha_venta,
      id_cliente: venta.id_cliente,
      id_tipo_venta: venta.id_tipo_venta,
      id_empleado_responsable: venta.id_empleado_responsable,
      precio_por_libra: esMPeso ? venta.precio_por_libra : '',
      precio_global: !esMPeso ? (venta.precio_global || '') : '',
    });
    setSelectedVenta(venta);
    setShowEdit(true);
  }

  function openCreate() {
    fetchCatalogos();
    setModalidadPrecio('global');
    setFormData(emptyForm);
    setDetalles([]);
    setAnimalTemp('');
    setPesoTemp('');
    setShowCreate(true);
  }

  function addDetalle() {
    if (!animalTemp || !pesoTemp) return;
    const info = animales.find(a => a.id_animal.toString() === animalTemp.toString());
    const nombre = info ? `${info.arete} - ${info.alias}` : animalTemp;
    
    if (detalles.find(d => d.id_animal.toString() === animalTemp.toString())) return alert('El animal ya fue agregado');
    setDetalles([...detalles, { id_animal: animalTemp, peso_animal: parseFloat(pesoTemp), _nombre: nombre }]);
    
    setAnimalTemp(''); setPesoTemp('');
  }

  const totalPeso = detalles.reduce((a, d) => a + d.peso_animal, 0);
  const totalVenta = modalidadPrecio === 'global'
    ? parseFloat(formData.precio_global || 0)
    : detalles.reduce((a, d) => a + d.peso_animal * parseFloat(formData.precio_por_libra || 0), 0);

  async function handleCreate(e) {
    e.preventDefault();
    if (detalles.length === 0) return alert('Debe agregar al menos un animal');
    let pg = null, ppl = null;
    if (modalidadPrecio === 'global') {
      if (!formData.precio_global) return alert('Especifique el precio global');
      pg = Number(formData.precio_global);
    } else {
      if (!formData.precio_por_libra) return alert('Especifique el precio por libra');
      ppl = Number(formData.precio_por_libra);
    }
    const payload = {
      ...formData,
      id_cliente: Number(formData.id_cliente),
      id_tipo_venta: Number(formData.id_tipo_venta),
      id_empleado_responsable: Number(formData.id_empleado_responsable),
      detalles: detalles.map(d => ({ id_animal: Number(d.id_animal), peso_animal: Number(d.peso_animal) })),
    };
    delete payload.precio_por_libra;
    delete payload.precio_global;
    if (pg !== null) payload.precio_global = pg;
    if (ppl !== null) payload.precio_por_libra = ppl;

    setSaving(true);
    try {
      await api.post('/ventas', payload);
      setShowCreate(false);
      fetchVentas();
    } catch (err) { alert(err.response?.data?.message || 'Error al registrar la venta'); }
    finally { setSaving(false); }
  }

  async function handleEdit(e) {
    e.preventDefault();
    let pg = null, ppl = null;
    if (editModalidadPrecio === 'global') {
      if (!editData.precio_global) return alert('Especifique el precio global');
      pg = Number(editData.precio_global);
    } else {
      if (!editData.precio_por_libra) return alert('Especifique el precio por libra');
      ppl = Number(editData.precio_por_libra);
    }
    const payload = {
      fecha_venta: editData.fecha_venta,
      id_cliente: Number(editData.id_cliente),
      id_tipo_venta: Number(editData.id_tipo_venta),
      id_empleado_responsable: Number(editData.id_empleado_responsable),
    };
    if (pg !== null) payload.precio_global = pg;
    if (ppl !== null) payload.precio_por_libra = ppl;

    setSaving(true);
    try {
      await api.put(`/ventas/${selectedVenta.id}`, payload);
      setShowEdit(false);
      fetchVentas();
    } catch (err) { alert(err.response?.data?.message || 'Error al actualizar'); }
    finally { setSaving(false); }
  }

  async function handleAnular() {
    setSaving(true);
    try {
      await api.delete(`/ventas/${selectedVenta.id}`);
      setShowConfirmAnular(false);
      setShowDetalle(false);
      fetchVentas();
    } catch (err) { alert(err.response?.data?.message || 'Error al anular'); }
    finally { setSaving(false); }
  }

  // ─── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div>
      <header className="mb-8">
        <h2 className="text-headline-lg text-on-surface tracking-tight">Comercialización y Ventas</h2>
        <p className="text-body-lg text-on-surface-variant mt-1">
          Gestión de clientes, tipos de venta y registro de transacciones de ganado.
        </p>
      </header>

      {/* Tabs */}
      <div className="w-full border-b border-outline-variant/30 mb-8 overflow-hidden">
        <div className="flex gap-6 overflow-x-auto pb-2 pt-1 px-1">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 text-label-md whitespace-nowrap transition-all px-3 py-2.5 border-b-2 ${activeTab === tab.id
                ? 'text-primary font-semibold border-primary bg-primary-fixed/30 rounded-t-sm'
                : 'text-on-surface-variant border-transparent hover:text-on-surface'
                }`}>
              <span className="material-symbols-outlined text-[20px]">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── HISTORIAL TAB ── */}
      {activeTab === 'ventas' && (
        <section className="bg-surface-lowest rounded-xl p-6 border border-outline-variant/30 shadow-sm">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="text-title-lg font-semibold text-on-surface">Historial de Ventas</h3>
              <p className="text-caption text-on-surface-variant mt-0.5">{ventas.length} transacción(es) registrada(s)</p>
            </div>
            <button onClick={openCreate} className={pillBtnPrimary}>
              <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: '"FILL" 1' }}>add_circle</span>
              Nueva Venta
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24 gap-3 text-on-surface-variant">
              <span className="material-symbols-outlined animate-spin text-primary text-3xl">progress_activity</span>
              <span className="text-sm">Cargando ventas...</span>
            </div>
          ) : ventas.length === 0 ? (
            <div className="text-center py-24 bg-surface-highest/40 rounded-xl border-2 border-dashed border-outline-variant/40">
              <div className="w-16 h-16 rounded-full bg-surface-highest mx-auto mb-4 flex items-center justify-center">
                <span className="material-symbols-outlined text-outline text-3xl">point_of_sale</span>
              </div>
              <p className="text-sm font-semibold text-on-surface">Sin ventas registradas</p>
              <p className="text-caption text-on-surface-variant mt-1">Presione "Nueva Venta" para comenzar</p>
            </div>
          ) : (
            <div className="rounded-xl border border-outline-variant/30 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-surface-container border-b border-outline-variant/20">
                      {['ID', 'Fecha', 'Cliente', 'Tipo', 'Responsable', 'Peso', 'Monto', 'Acciones'].map((h, i) => (
                        <th key={h}
                          className={`px-4 py-4 text-xs font-bold uppercase tracking-wider text-on-surface-variant whitespace-nowrap ${i === 5 || i === 6 ? 'text-right' : i === 7 ? 'text-center' : 'text-left'
                            }`}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/15">
                    {ventas.map((v) => (
                      <tr key={v.id} className={`transition-colors ${v.estado_venta === 'anulado' ? 'opacity-60' : 'hover:bg-surface-container/40'}`}>
                        <td className="px-4 py-3.5 font-mono font-bold text-primary whitespace-nowrap">#{v.id}</td>
                        <td className="px-4 py-3.5 text-on-surface-variant whitespace-nowrap">{v.fecha_venta}</td>
                        <td className="px-4 py-3.5 font-semibold text-on-surface whitespace-nowrap">{v.cliente?.nombre_cliente || '—'}</td>
                        <td className="px-4 py-3.5 text-on-surface-variant whitespace-nowrap">{v.tipo_venta?.nombre_tipo_venta || '—'}</td>
                        <td className="px-4 py-3.5 text-on-surface-variant whitespace-nowrap">{v.empleado_responsable?.nombres || '—'}</td>
                        <td className="px-4 py-3.5 text-right font-medium text-on-surface-variant font-mono whitespace-nowrap">{fmt(v.peso_total)} <span className="text-xs">lbs</span></td>
                        <td className="px-4 py-3.5 text-right font-black text-primary font-mono whitespace-nowrap">L. {fmt(v.total_venta)}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-center gap-0.5">
                            <button onClick={() => openDetalle(v)} title="Ver detalle" className={`${iconBtn} hover:bg-primary/10 text-primary`}>
                              <span className="material-symbols-outlined text-[18px]">visibility</span>
                            </button>
                            {v.estado_venta === 'registrado' && (
                              <button onClick={() => openEdit(v)} title="Editar" className={`${iconBtn} text-primary hover:bg-primary/10`}>
                                <span className="material-symbols-outlined text-[18px]">edit</span>
                              </button>
                            )}
                            {v.estado_venta === 'registrado' && (
                              <button onClick={() => { setSelectedVenta(v); setShowConfirmAnular(true); }} title="Anular venta" className={`${iconBtn} text-error hover:bg-error/10`}>
                                <span className="material-symbols-outlined text-[18px]">cancel</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === 'clientes' && (
        <section className="bg-surface-lowest rounded-xl p-6 border border-outline-variant/30 shadow-sm">
          <CrudTable endpoint="/clientes" title="Catálogo de Clientes"
            columns={[{ key: 'id_cliente', label: 'ID' }, { key: 'nombre_cliente', label: 'Nombre' }, { key: 'dni_rtn', label: 'DNI/RTN' }, { key: 'telefono', label: 'Teléfono' }]}
            formFields={[{ name: 'nombre_cliente', label: 'Nombre del Cliente', required: true }, { name: 'dni_rtn', label: 'DNI / RTN' }, { name: 'telefono', label: 'Teléfono' }, { name: 'direccion', label: 'Dirección' }]}
          />
        </section>
      )}
      {activeTab === 'tipos-venta' && (
        <section className="bg-surface-lowest rounded-xl p-6 border border-outline-variant/30 shadow-sm">
          <CrudTable endpoint="/tipos-venta" title="Tipos de Venta"
            columns={[{ key: 'id_tipo_venta', label: 'ID' }, { key: 'nombre_tipo_venta', label: 'Nombre' }]}
            formFields={[{ name: 'nombre_tipo_venta', label: 'Nombre del Tipo de Venta', required: true }]}
          />
        </section>
      )}

      {/* ═══════════════════════════════════════════════
          MODAL DETALLE DE VENTA
      ═══════════════════════════════════════════════ */}
      {showDetalle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowDetalle(false)} />
          <div className="relative w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-outline-variant/30 bg-surface-lowest" style={modalRadius}>

            {/* Header */}
            <div className="bg-primary px-6 py-5 text-on-primary">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
                    <span className="material-symbols-outlined">receipt_long</span>
                  </div>
                  <div>
                    <h4 className="text-title-lg font-bold">Detalle de Venta</h4>
                    {selectedVenta && (
                      <p className="text-sm opacity-80 mt-0.5">
                        Transacción #{selectedVenta.id} · {selectedVenta.fecha_venta}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {selectedVenta?.estado_venta === 'anulado' && (
                    <span className="px-3 py-1 bg-white/15 border border-white/20 rounded-full text-xs font-bold uppercase tracking-wider">
                      ✕ Anulada
                    </span>
                  )}
                  <button onClick={() => setShowDetalle(false)} className="p-1.5 rounded-full hover:bg-white/15 transition-colors">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
              </div>
            </div>

            {loadingDetalle ? (
              <div className="flex items-center justify-center py-24 gap-3 text-on-surface-variant">
                <span className="material-symbols-outlined text-primary text-4xl animate-spin">progress_activity</span>
              </div>
            ) : selectedVenta ? (
              <div className="max-h-[65vh] overflow-y-auto">

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-px bg-outline-variant/20 border-b border-outline-variant/20">
                  {[
                    { label: 'Cliente', value: selectedVenta.cliente?.nombre_cliente, sub: selectedVenta.cliente?.telefono },
                    { label: 'Tipo de Venta', value: selectedVenta.tipo_venta?.nombre_tipo_venta },
                    { label: 'Responsable', value: `${selectedVenta.empleado_responsable?.nombres || ''} ${selectedVenta.empleado_responsable?.apellidos || ''}`.trim() || '—' },
                    {
                      label: 'Modalidad de Precio',
                      value: selectedVenta.precio_por_libra && Number(selectedVenta.precio_por_libra) > 0
                        ? `Por Peso · L. ${fmt(selectedVenta.precio_por_libra)}/lb`
                        : selectedVenta.precio_global
                          ? `Global · L. ${fmt(selectedVenta.precio_global)}`
                          : '—'
                    },
                  ].map(({ label, value, sub }) => (
                    <div key={label} className="bg-surface-container/30 px-5 py-4">
                      <p className="text-caption text-on-surface-variant uppercase font-semibold tracking-wider mb-1">{label}</p>
                      <p className="text-sm font-semibold text-on-surface">{value || '—'}</p>
                      {sub && <p className="text-caption text-on-surface-variant mt-0.5">{sub}</p>}
                    </div>
                  ))}
                </div>

                {/* Animales Vendidos */}
                <div className="px-6 pt-5 pb-2">
                  <h5 className="text-label-md font-bold text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">pets</span>
                    Animales Vendidos
                  </h5>
                  <div className="rounded-2xl overflow-hidden border border-outline-variant/30">
                    <table className="w-full text-sm">
                      <thead className="bg-surface-container/50 text-on-surface-variant text-xs font-bold uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-2.5 text-left">Animal</th>
                          <th className="px-4 py-2.5 text-right">Peso (lbs)</th>
                          <th className="px-4 py-2.5 text-right">L./lb</th>
                          <th className="px-4 py-2.5 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/15">
                        {(selectedVenta.detalles || []).map((d) => (
                          <tr key={d.id} className="bg-surface-lowest hover:bg-surface-container/25 transition-colors">
                            <td className="px-4 py-3">
                              <p className="font-semibold">{d.animal?.arete || '—'}</p>
                              <p className="text-caption text-on-surface-variant">{d.animal?.alias || ''}</p>
                            </td>
                            <td className="px-4 py-3 text-right font-mono">{fmt(d.peso_animal)}</td>
                            <td className="px-4 py-3 text-right text-on-surface-variant font-mono">{fmt(d.precio_aplicado)}</td>
                            <td className="px-4 py-3 text-right font-bold text-primary">L. {fmt(d.subtotal)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Resumen financiero */}
                <div className="mx-6 my-5 rounded-2xl overflow-hidden border border-primary/20">
                  <div className="bg-primary-container/10 px-5 py-3 flex justify-between text-sm">
                    <span className="text-on-surface-variant">Total Animales</span>
                    <span className="font-semibold">{selectedVenta.detalles?.length ?? '—'}</span>
                  </div>
                  <div className="bg-primary-container/10 px-5 py-3 flex justify-between text-sm border-t border-primary/10">
                    <span className="text-on-surface-variant">Peso Total</span>
                    <span className="font-semibold font-mono">{fmt(selectedVenta.peso_total)} lbs</span>
                  </div>
                  <div className="bg-primary/10 px-5 py-4 flex justify-between border-t border-primary/20">
                    <span className="text-title-sm font-bold text-primary">Monto Total</span>
                    <span className="text-title-md font-black text-primary font-mono">L. {fmt(selectedVenta.total_venta)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-center text-on-surface-variant py-12">No se pudo cargar el detalle.</p>
            )}

            <div className="flex items-center justify-between px-6 py-4 bg-surface-container/30 border-t border-outline-variant/20">
              <div className="flex gap-2">
                {selectedVenta?.estado_venta === 'registrado' && (
                  <>
                    <button onClick={() => { setShowDetalle(false); openEdit(selectedVenta); }}
                      className="px-4 py-2 text-sm font-medium text-primary border border-primary/30 rounded-full hover:bg-primary/10 flex items-center gap-1.5 transition-colors">
                      <span className="material-symbols-outlined text-[16px]">edit</span>Editar
                    </button>
                    <button onClick={() => setShowConfirmAnular(true)}
                      className="px-4 py-2 text-sm font-medium text-error border border-error/30 rounded-full hover:bg-error/10 flex items-center gap-1.5 transition-colors">
                      <span className="material-symbols-outlined text-[16px]">cancel</span>Anular
                    </button>
                  </>
                )}
              </div>
              <button onClick={() => setShowDetalle(false)} className={pillBtnPrimary}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════
          MODAL CONFIRMAR ANULACIÓN
      ═══════════════════════════════════════════════ */}
      {showConfirmAnular && selectedVenta && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-surface-lowest rounded-3xl shadow-2xl border border-outline-variant/30 w-full max-w-md overflow-hidden" style={modalRadius}>
            <div className="bg-error/10 border-b border-error/20 px-6 py-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-error/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-error">warning</span>
              </div>
              <h4 className="text-title-md font-bold text-on-surface">Confirmar Anulación</h4>
            </div>
            <div className="px-6 py-5">
              <p className="text-body-md text-on-surface mb-2">
                ¿Está seguro de que desea <span className="font-bold text-error">anular</span> la venta <span className="font-bold">#{selectedVenta.id}</span>?
              </p>
              <div className="mt-3 p-3 bg-surface-container rounded-xl text-sm text-on-surface-variant space-y-1">
                <p>· Cliente: <strong className="text-on-surface">{selectedVenta.cliente?.nombre_cliente || '—'}</strong></p>
                <p>· Monto: <strong className="text-on-surface">L. {fmt(selectedVenta.total_venta)}</strong></p>
                <p>· Fecha: <strong className="text-on-surface">{selectedVenta.fecha_venta}</strong></p>
              </div>
              <p className="text-caption text-on-surface-variant mt-3">Esta acción cambiará el estado a "Anulada" y no se puede deshacer.</p>
            </div>
            <div className="flex gap-3 justify-end px-6 py-4 bg-surface-container/30 border-t border-outline-variant/20">
              <button onClick={() => setShowConfirmAnular(false)} className={pillBtnGhost}>
                Cancelar
              </button>
              <button onClick={handleAnular} disabled={saving}
                className="px-5 py-2.5 text-sm font-semibold bg-error text-on-error rounded-full hover:bg-error/90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">cancel</span>
                {saving ? 'Anulando...' : 'Sí, Anular Venta'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════
          MODAL EDITAR VENTA
      ═══════════════════════════════════════════════ */}
      {showEdit && selectedVenta && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowEdit(false)} />
          <div className="relative bg-surface-lowest rounded-3xl shadow-2xl border border-outline-variant/30 w-full max-w-lg overflow-hidden" style={modalRadius}>
            <div className="bg-surface-container/60 px-6 py-4 flex items-center justify-between border-b border-outline-variant/20">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-[20px]">edit</span>
                </div>
                <div>
                  <h4 className="text-title-md font-bold text-on-surface">Editar Venta #{selectedVenta.id}</h4>
                  <p className="text-caption text-on-surface-variant">Sólo se editan los datos generales, no los animales.</p>
                </div>
              </div>
              <button onClick={() => setShowEdit(false)} className="p-1.5 rounded-full hover:bg-surface-container-highest text-on-surface-variant transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleEdit} className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Fecha de Venta *</label>
                  <input type="date" required value={editData.fecha_venta} onChange={e => setEditData({ ...editData, fecha_venta: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Cliente *</label>
                  <select required value={editData.id_cliente} onChange={e => setEditData({ ...editData, id_cliente: e.target.value })} className={inputCls}>
                    <option value="">Seleccione...</option>
                    {clientes.map(c => <option key={c.id_cliente} value={c.id_cliente}>{c.nombre_cliente}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Tipo de Venta *</label>
                  <select required value={editData.id_tipo_venta} onChange={e => setEditData({ ...editData, id_tipo_venta: e.target.value })} className={inputCls}>
                    <option value="">Seleccione...</option>
                    {tiposVenta.map(tv => <option key={tv.id_tipo_venta} value={tv.id_tipo_venta}>{tv.nombre_tipo_venta}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Responsable *</label>
                  <select required value={editData.id_empleado_responsable} onChange={e => setEditData({ ...editData, id_empleado_responsable: e.target.value })} className={inputCls}>
                    <option value="">Seleccione...</option>
                    {empleados.map(em => <option key={em.id_empleado} value={em.id_empleado}>{em.nombres} {em.apellidos}</option>)}
                  </select>
                </div>
              </div>
              <div className="p-4 bg-surface-container/60 rounded-2xl space-y-3">
                <div className="flex justify-between items-center">
                  <h5 className="text-label-sm font-bold text-primary uppercase tracking-wide">Modalidad de Precio</h5>
                  <select value={editModalidadPrecio} onChange={e => { setEditModalidadPrecio(e.target.value); setEditData({ ...editData, precio_global: '', precio_por_libra: '' }); }} className="px-2.5 py-1 bg-surface-lowest border border-outline-variant rounded-full text-xs">
                    <option value="global">Precio Global</option>
                    <option value="peso">Precio por Peso</option>
                  </select>
                </div>
                {editModalidadPrecio === 'peso' ? (
                  <div>
                    <label className={labelCls}>Precio por Libra (L.) *</label>
                    <input type="number" step="0.01" min="0" required value={editData.precio_por_libra} onChange={e => setEditData({ ...editData, precio_por_libra: e.target.value, precio_global: '' })} className={inputCls} placeholder="Ej: 25.50" />
                  </div>
                ) : (
                  <div>
                    <label className={labelCls}>Precio Global (L.) *</label>
                    <input type="number" step="0.01" min="0" required value={editData.precio_global} onChange={e => setEditData({ ...editData, precio_global: e.target.value, precio_por_libra: '' })} className={inputCls} placeholder="Ej: 50000.00" />
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowEdit(false)} className={pillBtnGhost}>
                  Cancelar
                </button>
                <button type="submit" disabled={saving} className={pillBtnPrimary}>
                  <span className="material-symbols-outlined text-[16px]">save</span>
                  {saving ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════
          MODAL NUEVA VENTA
      ═══════════════════════════════════════════════ */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowCreate(false)} />
          <div className="relative bg-surface-lowest shadow-2xl w-full max-w-6xl flex flex-col overflow-hidden border border-outline-variant/30" style={{ borderRadius: '1.5rem', maxHeight: '90vh' }}>
            
            {/* ── Header fijo ── */}
            <div className="flex-none px-5 py-4 border-b border-outline-variant/30 flex items-center justify-between bg-surface-lowest z-10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: '"FILL" 1' }}>add_circle</span>
                </div>
                <div>
                  <h4 className="text-title-lg font-bold text-on-surface">Registrar Nueva Venta</h4>
                  <p className="text-caption text-on-surface-variant">Complete los datos generales y añada los animales.</p>
                </div>
              </div>
              <button type="button" onClick={() => setShowCreate(false)} className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* ── Cuerpo scrolleable ── */}
            <div className="flex-1 overflow-y-auto bg-surface-container-lowest">
              <form id="venta-form" onSubmit={handleCreate} className="p-5">
                <div className="flex flex-col md:flex-row gap-5">
                  
                  {/* Izquierda: Datos Generales */}
                  <div className="w-full md:w-3/5 lg:w-2/3 space-y-4">
                    <section>
                      <h5 className="text-label-md font-bold text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px]">info</span>
                        Información General
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>Fecha de Venta *</label>
                          <input type="date" required value={formData.fecha_venta} onChange={e => setFormData({ ...formData, fecha_venta: e.target.value })} className={inputCls} />
                        </div>
                        <div>
                          <label className={labelCls}>Cliente *</label>
                          <select required value={formData.id_cliente} onChange={e => setFormData({ ...formData, id_cliente: e.target.value })} className={inputCls}>
                            <option value="">Seleccione...</option>
                            {clientes.map(c => <option key={c.id_cliente} value={c.id_cliente}>{c.nombre_cliente}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Tipo de Venta *</label>
                          <select required value={formData.id_tipo_venta} onChange={e => { setFormData({ ...formData, id_tipo_venta: e.target.value, precio_global: '', precio_por_libra: '' }); setDetalles([]); }} className={inputCls}>
                            <option value="">Seleccione...</option>
                            {tiposVenta.map(tv => <option key={tv.id_tipo_venta} value={tv.id_tipo_venta}>{tv.nombre_tipo_venta}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Responsable *</label>
                          <select required value={formData.id_empleado_responsable} onChange={e => setFormData({ ...formData, id_empleado_responsable: e.target.value })} className={inputCls}>
                            <option value="">Seleccione...</option>
                            {empleados.map(em => <option key={em.id_empleado} value={em.id_empleado}>{em.nombres} {em.apellidos}</option>)}
                          </select>
                        </div>
                      </div>
                    </section>

                    <section className={`transition-opacity duration-300 ${formData.id_tipo_venta ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                      <div className="p-4 bg-surface-lowest border border-outline-variant/40 rounded-3xl shadow-sm" style={modalRadius}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                          <h5 className="text-label-md font-bold text-primary uppercase tracking-wider flex items-center gap-2">
                            <span className="material-symbols-outlined text-[20px]">payments</span>
                            Modalidad de Precio
                          </h5>
                          <select value={modalidadPrecio} onChange={e => { setModalidadPrecio(e.target.value); setFormData({ ...formData, precio_global: '', precio_por_libra: '' }); }} className="px-4 py-1.5 bg-surface-container-lowest border border-outline-variant rounded-full text-sm font-semibold text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer shadow-sm transition-all">
                            <option value="global">Precio Global (Fijo)</option>
                            <option value="peso">Precio por Peso (Libras)</option>
                          </select>
                        </div>
                        {modalidadPrecio === 'peso' ? (
                          <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/30" style={cardRadiusLg}>
                            <label className={labelCls}>Precio Fijo por Libra (L.) *</label>
                            <input type="number" step="0.01" min="0" required={modalidadPrecio === 'peso'} value={formData.precio_por_libra} onChange={e => setFormData({ ...formData, precio_por_libra: e.target.value, precio_global: '' })} className={inputCls} placeholder="Ej: 25.50" disabled={!formData.id_tipo_venta} />
                            <p className="text-caption text-on-surface-variant mt-2">Este valor se multiplicará por el peso de cada animal de forma independiente.</p>
                          </div>
                        ) : (
                          <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/30" style={cardRadiusLg}>
                            <label className={labelCls}>Precio Global Negociado (L.) *</label>
                            <input type="number" step="0.01" min="0" required={modalidadPrecio === 'global'} value={formData.precio_global} onChange={e => setFormData({ ...formData, precio_global: e.target.value, precio_por_libra: '' })} className={inputCls} placeholder="Ej: 15000.00" disabled={!formData.id_tipo_venta} />
                            <p className="text-caption text-on-surface-variant mt-2">Monto único acordado por la totalidad de la transacción, sin importar el peso total.</p>
                          </div>
                        )}
                      </div>
                    </section>
                  </div>

                  {/* Derecha: Animales y Resumen */}
                  <div className={`w-full md:w-2/5 lg:w-1/3 shrink-0 flex flex-col transition-opacity duration-300 ${formData.id_tipo_venta ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                    <div className="bg-surface-lowest border border-outline-variant/40 rounded-3xl shadow-sm flex flex-col flex-1 h-full min-h-[360px] overflow-hidden" style={modalRadius}>
                      
                      {/* Cabecera Selección Animales */}
                      <div className="p-4 border-b border-outline-variant/30 bg-primary/5">
                        <h5 className="text-label-md font-bold text-primary uppercase tracking-wider flex items-center gap-2 mb-3">
                          <span className="material-symbols-outlined text-[20px]">pets</span>
                          Selección de Animales
                        </h5>
                        
                        {/* Controles para agregar */}
                        <div className="flex gap-2 items-end">
                            <div className="flex-1 min-w-0">
                              <label className="block text-[11px] font-semibold text-on-surface-variant mb-1">Animal</label>
                              <select value={animalTemp} onChange={e => setAnimalTemp(e.target.value)} className="w-full h-10 px-3.5 bg-surface-lowest border border-outline-variant rounded-xl text-sm focus:border-primary focus:ring-1 outline-none" style={cardRadius} disabled={!formData.id_tipo_venta}>
                                <option value="">Buscar...</option>
                                {animales.filter(a => !detalles.find(d => d.id_animal.toString() === a.id_animal.toString())).map(a => (
                                  <option key={a.id_animal} value={a.id_animal}>{a.arete} - {a.alias}</option>
                                ))}
                              </select>
                            </div>
                            <div className="w-24 shrink-0">
                              <label className="block text-[11px] font-semibold text-on-surface-variant mb-1 text-center">Peso</label>
                              <input type="number" step="0.01" min="0.01" value={pesoTemp} onChange={e => setPesoTemp(e.target.value)} className="w-full h-10 px-2 text-center bg-surface-lowest border border-outline-variant rounded-xl text-sm font-mono focus:border-primary focus:ring-1 outline-none" style={cardRadius} disabled={!formData.id_tipo_venta} placeholder="0.00" />
                            </div>
                            <button type="button" onClick={addDetalle} disabled={!formData.id_tipo_venta}
                              className="w-10 h-10 shrink-0 rounded-xl bg-primary text-on-primary hover:bg-primary/90 flex items-center justify-center shadow-sm active:scale-95 transition-all disabled:opacity-50" style={cardRadius}>
                              <span className="material-symbols-outlined text-[18px]">add</span>
                            </button>
                          </div>
                        </div>

                      {/* Lista de Animales */}
                      <div className="flex-1 overflow-y-auto p-3 bg-surface-lowest min-h-[120px]">
                          {detalles.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-on-surface-variant">
                              <span className="material-symbols-outlined text-3xl mb-2 opacity-30">add_circle</span>
                              <p className="text-xs font-medium">Ningún animal en el lote</p>
                            </div>
                          ) : (
                            <ul className="space-y-2">
                              {detalles.map(d => (
                                <li key={d.id_animal} className="flex justify-between items-center bg-surface-container-lowest border border-outline-variant/40 p-2.5 rounded-xl shadow-sm">
                                  <span className="font-semibold text-[13px] text-on-surface truncate pr-2">{d._nombre}</span>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-[11px] font-mono bg-surface-container px-2 py-0.5 rounded-md">{d.peso_animal} lbs</span>
                                    <button type="button" onClick={() => setDetalles(detalles.filter(x => x.id_animal !== d.id_animal))} className="w-7 h-7 rounded-full flex items-center justify-center text-error hover:bg-error/10 transition-colors">
                                      <span className="material-symbols-outlined text-[16px]">delete</span>
                                    </button>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                      {/* Totales fijos al fondo de la tarjeta */}
                      <div className="mt-auto border-t border-outline-variant/30 bg-surface-container-lowest p-4">
                        <div className="flex justify-between items-center text-[13px] mb-2">
                          <span className="text-on-surface-variant font-medium">Animales en transacción:</span>
                          <span className="font-bold text-on-surface text-sm">{detalles.length}</span>
                        </div>
                        <div className="flex justify-between items-center text-[13px] mb-4">
                          <span className="text-on-surface-variant font-medium">Peso Total:</span>
                          <span className="font-bold font-mono text-primary bg-primary/10 px-2 py-0.5 rounded-md">{fmt(totalPeso)} lbs</span>
                        </div>
                        <div className="pt-3 border-t border-dashed border-outline-variant flex flex-col gap-0.5 text-right">
                          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Monto Calculado</span>
                          <span className="text-2xl font-black text-primary font-mono leading-none">L. {fmt(totalVenta)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            {/* ── Footer fijo ── */}
            <div className="flex-none px-5 py-3 border-t border-outline-variant/30 bg-surface-lowest flex items-center justify-end gap-3 z-10">
              <button type="button" onClick={() => setShowCreate(false)} className={pillBtnGhost}>
                Cancelar
              </button>
              <button form="venta-form" type="submit" disabled={saving || detalles.length === 0 || (!formData.precio_global && !formData.precio_por_libra)}
                className={pillBtnPrimary}>
                <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                {saving ? 'Procesando...' : 'Confirmar Venta'}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}