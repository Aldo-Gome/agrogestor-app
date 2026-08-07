import { useEffect, useState, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../config/roles';
import api from '../services/api';
import SearchableSelect from '../components/SearchableSelect';

const detalleVacio = () => ({ id_animal: '', litros_producidos: '' });

export default function ProduccionLechera() {
  const { usuario } = useAuth();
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
  const [modoEdicionId, setModoEdicionId] = useState(null);

  // Formulario de nuevo corte
  const [formCorte, setFormCorte] = useState({
    precio_por_litro: '',
    id_usuario: '',
  });
  const [enviandoCorte, setEnviandoCorte] = useState(false);
  const [errorCorte, setErrorCorte] = useState('');

  // Filtros para el historial de entregas
  const [filtros, setFiltros] = useState({
    id_lote: '',
    id_empleado_responsable: '',
    estado: '',
    fecha_inicio: '',
    fecha_fin: '',
  });

  const [pagina, setPagina] = useState(1);
  const [paginacion, setPaginacion] = useState({ lastPage: 1, total: 0 });

  function handleFiltroChange(campo, valor) {
    setFiltros(prev => ({ ...prev, [campo]: valor }));
    setPagina(1);
  }

  function limpiarFiltros() {
    setFiltros({
      id_lote: '',
      id_empleado_responsable: '',
      estado: '',
      fecha_inicio: '',
      fecha_fin: '',
    });
    setPagina(1);
  }

  // Estado para modal de detalle
  const [modalAbierto, setModalAbierto] = useState(false);
  const [entregaDetalle, setEntregaDetalle] = useState(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);

  const esOrdenador = usuario?.rol === ROLES.ORDENADOR;

  useEffect(() => {
    fetchTodo();
  }, [filtros, pagina]);

  // Bug 1: Auto-seleccionar al ordeñador logueado como responsable
  useEffect(() => {
    if (esOrdenador && empleados.length > 0 && !formEntrega.id_empleado_responsable) {
      const empleadoOrdenador = empleados.find(
        (e) => `${e.nombres} ${e.apellidos}`.toLowerCase().includes(usuario.nombres?.toLowerCase())
      );
      if (empleadoOrdenador) {
        setFormEntrega((prev) => ({ ...prev, id_empleado_responsable: empleadoOrdenador.id_empleado }));
      }
    }
  }, [empleados]);

  // Bug 2: Auto-seleccionar al usuario logueado en cortes de pago
  useEffect(() => {
    if (usuario?.id_usuario && !formCorte.id_usuario) {
      setFormCorte((prev) => ({ ...prev, id_usuario: usuario.id_usuario }));
    }
  }, [usuario]);

  async function fetchTodo() {
    setLoading(true);
    try {
      const filtrosLimpios = Object.fromEntries(
        Object.entries(filtros).filter(([_, v]) => v !== '')
      );

      const [rEntregas, rCortes, rLotes, rEmpleados, rAnimales] =
        await Promise.allSettled([
          api.get('/entregas-leche', { params: { ...filtrosLimpios, page: pagina } }),
          api.get('/cortes-pago-leche'),
          api.get('/lotes'),
          api.get('/empleados'),
          api.get('/animales'),
        ]);

      if (rEntregas.status === 'fulfilled') {
        const data = rEntregas.value.data;
        setEntregas(data?.data ?? []);
        setPaginacion({ lastPage: data?.last_page ?? 1, total: data?.total ?? 0 });
      }
      if (rCortes.status === 'fulfilled') setCortes(rCortes.value.data?.data ?? []);
      if (rLotes.status === 'fulfilled') setLotes(rLotes.value.data?.data ?? []);
      if (rEmpleados.status === 'fulfilled') setEmpleados(rEmpleados.value.data?.data ?? []);
      if (rAnimales.status === 'fulfilled') setAnimales(rAnimales.value.data?.data ?? []);
    } finally {
      setLoading(false);
    }
  }

  // ----- Manejo de filas de detalle (por animal) -----
  function handleLoteChange(nuevoLoteId) {
    // Si ya hay datos cargados, confirmar
    const tieneLitros = detalles.some((d) => d.litros_producidos !== '');
    if (tieneLitros) {
      if (!window.confirm('Si cambias de lote se perderán los litros ya registrados. ¿Continuar?')) {
        return; // cancelar el cambio
      }
    }

    setFormEntrega({ ...formEntrega, id_lote: nuevoLoteId });

    if (nuevoLoteId) {
      const animalesDelLote = animales.filter((a) => String(a.id_lote_actual) === String(nuevoLoteId));
      if (animalesDelLote.length > 0) {
        setDetalles(animalesDelLote.map((a) => ({ id_animal: a.id_animal, litros_producidos: '' })));
      } else {
        setDetalles([detalleVacio()]);
      }
    } else {
      setDetalles([detalleVacio()]);
    }
  }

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

  // Filtro de lotes que tienen animales actualmente
  const lotesConAnimales = lotes.filter((l) =>
    animales.some((a) => String(a.id_lote_actual) === String(l.id_lote))
  );

  // Lista de opciones para el combobox, incluyendo el lote de la entrega si está en edición
  const opcionesLote = lotesConAnimales.some((l) => String(l.id_lote) === String(formEntrega.id_lote))
    || !formEntrega.id_lote
    ? lotesConAnimales
    : [...lotesConAnimales, lotes.find((l) => String(l.id_lote) === String(formEntrega.id_lote))].filter(Boolean);

  // Animales filtrados por el lote seleccionado actualmente
  const animalesDelLoteSeleccionado = formEntrega.id_lote
    ? animales.filter((a) => String(a.id_lote_actual) === String(formEntrega.id_lote))
    : [];

  const entregaDuplicada = !modoEdicionId && formEntrega.fecha && formEntrega.id_lote
    ? entregas.find((e) =>
        e.fecha === formEntrega.fecha &&
        String(e.id_lote ?? e.lote?.id_lote) === String(formEntrega.id_lote) &&
        e.estado === 'registrado'
      )
    : null;

  const totalLitrosPreview = detalles.reduce(
    (acc, d) => acc + (parseFloat(String(d.litros_producidos).replace(',', '.')) || 0),
    0
  );

  // ----- Enviar nueva/editar entrega -----
  async function handleSubmitEntrega(e) {
    e.preventDefault();
    setErrorEntrega('');
    setEnviandoEntrega(true);
    
    const payload = {
      ...formEntrega,
      id_lote: Number(formEntrega.id_lote),
      id_empleado_responsable: Number(formEntrega.id_empleado_responsable),
      detalles: detalles.map((d) => ({
        id_animal: Number(d.id_animal),
        litros_producidos: parseFloat(String(d.litros_producidos).replace(',', '.')) || 0,
      })),
    };

    try {
      if (modoEdicionId) {
        delete payload.turno;
        await api.put(`/entregas-leche/${modoEdicionId}`, payload);
      } else {
        await api.post('/entregas-leche', payload);
      }
      
      setFormEntrega({ fecha: '', id_lote: '', turno: 'manana', id_empleado_responsable: '' });
      setDetalles([detalleVacio()]);
      setModoEdicionId(null);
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

  // ----- Ver detalle de entrega -----
  async function handleVerDetalle(id) {
    setCargandoDetalle(true);
    setModalAbierto(true);
    try {
      const { data } = await api.get(`/entregas-leche/${id}`);
      setEntregaDetalle(data.data ?? data);
    } catch (err) {
      setModalAbierto(false);
      alert(err.response?.data?.message ?? 'No se pudo cargar el detalle de la entrega.');
    } finally {
      setCargandoDetalle(false);
    }
  }

  function cerrarModal() {
    setModalAbierto(false);
    setEntregaDetalle(null);
  }

  // ----- Iniciar edición de entrega -----
  async function handleIniciarEdicion(id) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const { data } = await api.get(`/entregas-leche/${id}`);
      const entrega = data.data ?? data;

      setFormEntrega({
        fecha: entrega.fecha,
        id_lote: entrega.lote?.id_lote || entrega.id_lote,
        id_empleado_responsable: entrega.empleado_responsable?.id_empleado || entrega.id_empleado_responsable,
        turno: entrega.turno,
      });

      if (entrega.detalles && entrega.detalles.length > 0) {
        setDetalles(
          entrega.detalles.map((d) => ({
            id_animal: d.animal?.id_animal || d.id_animal,
            litros_producidos: d.litros_producidos,
          }))
        );
      } else {
        setDetalles([detalleVacio()]);
      }

      setModoEdicionId(id);
    } catch (err) {
      alert(err.response?.data?.message ?? 'No se pudo cargar la entrega para editar.');
    }
  }

  function handleCancelarEdicion() {
    setModoEdicionId(null);
    setFormEntrega({ fecha: '', id_lote: '', turno: 'manana', id_empleado_responsable: '' });
    setDetalles([detalleVacio()]);
    setErrorEntrega('');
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
      setFormCorte({ precio_por_litro: '', id_usuario: '' });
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
            className={`px-4 py-2.5 text-label-md font-bold uppercase tracking-wider border-b-2 transition-colors ${tab === t.key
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
              {modoEdicionId ? 'Editar Entrega' : 'Registrar Entrega'}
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
                <SearchableSelect
                  options={opcionesLote}
                  value={formEntrega.id_lote}
                  onChange={handleLoteChange}
                  getOptionLabel={(l) => l.nombre_lote}
                  getOptionValue={(l) => l.id_lote}
                  placeholder="Selecciona un lote"
                />
                {lotesConAnimales.length === 0 && (
                  <p className="text-xs text-on-surface-variant mt-1 italic">
                    No hay lotes con animales asignados todavía.
                  </p>
                )}
                {entregaDuplicada && (
                  <div className="mt-2 flex items-start gap-2 bg-secondary-container/30 border border-secondary/20 rounded-lg p-3">
                    <span className="material-symbols-outlined text-secondary text-lg shrink-0">warning</span>
                    <p className="text-sm text-on-surface">
                      Ya existe una entrega registrada para este lote el {formEntrega.fecha}.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>Empleado Responsable</label>
                {esOrdenador ? (
                  <input
                    type="text"
                    readOnly
                    className={inputClass + ' bg-surface-high cursor-not-allowed'}
                    value={
                      empleados.find((e) => String(e.id_empleado) === String(formEntrega.id_empleado_responsable))
                        ? `${empleados.find((e) => String(e.id_empleado) === String(formEntrega.id_empleado_responsable)).nombres} ${empleados.find((e) => String(e.id_empleado) === String(formEntrega.id_empleado_responsable)).apellidos}`
                        : usuario?.nombres || 'Cargando...'
                    }
                  />
                ) : (
                  <SearchableSelect
                    options={empleados.filter((e) => e.cargo?.nombre_cargo?.toLowerCase().includes('ordeñador') || e.cargo?.nombre_cargo?.toLowerCase().includes('ordenador')  || true)}
                    value={formEntrega.id_empleado_responsable}
                    onChange={(valor) => setFormEntrega({ ...formEntrega, id_empleado_responsable: valor })}
                    getOptionLabel={(emp) => `${emp.nombres} ${emp.apellidos}`}
                    getOptionValue={(emp) => emp.id_empleado}
                    placeholder="Selecciona un empleado"
                  />
                )}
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
                      <SearchableSelect
                        options={animalesDelLoteSeleccionado}
                        value={d.id_animal}
                        onChange={(valor) => handleDetalleChange(i, 'id_animal', valor)}
                        getOptionLabel={(a) => a.arete ?? a.alias ?? `#${a.id_animal}`}
                        getOptionValue={(a) => a.id_animal}
                        placeholder={!formEntrega.id_lote ? "Selecciona un lote primero" : "Animal"}
                        disabled={!formEntrega.id_lote}
                      />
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
                
                <div className="mt-4 pt-4 flex items-center justify-between border-t border-outline-variant/30">
                  <h4 className="text-title-md font-bold text-on-surface">Litros Totales</h4>
                  <span className="text-headline-md font-bold text-primary">
                    {totalLitrosPreview.toFixed(2)} L
                  </span>
                </div>
              </div>

              <div className="flex gap-2 mt-2">
                <button
                  type="submit"
                  disabled={enviandoEntrega}
                  className="flex-1 bg-primary-container text-on-primary-container font-bold text-label-md py-2.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {enviandoEntrega 
                    ? (modoEdicionId ? 'Guardando cambios...' : 'Guardando...') 
                    : (modoEdicionId ? 'Guardar Cambios' : 'Registrar Entrega')}
                </button>
                {modoEdicionId && (
                  <button
                    type="button"
                    onClick={handleCancelarEdicion}
                    disabled={enviandoEntrega}
                    className="flex-1 bg-transparent border border-outline-variant/40 text-on-surface-variant font-bold text-label-md py-2.5 rounded-lg hover:bg-surface-container/40 transition-colors disabled:opacity-50"
                  >
                    Cancelar edición
                  </button>
                )}
              </div>
            </div>
          </form>

          {/* Listado de entregas */}
          <div className="lg:col-span-3 bg-surface-lowest rounded-xl border border-outline-variant/30 shadow-sm overflow-hidden">
            <h3 className="text-label-md font-bold text-on-surface uppercase tracking-wider p-6 pb-4 border-b border-outline-variant/30">
              Historial de Entregas
            </h3>

            {/* Barra de Filtros */}
            <div className="p-4 border-b border-outline-variant/30 bg-surface-container/20">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3 items-end">
                <div>
                  <label className={labelClass}>Lote</label>
                  <SearchableSelect
                    options={lotes}
                    value={filtros.id_lote}
                    onChange={(valor) => handleFiltroChange('id_lote', valor)}
                    getOptionLabel={(l) => l.nombre_lote}
                    getOptionValue={(l) => l.id_lote}
                    placeholder="Todos"
                  />
                </div>
                <div>
                  <label className={labelClass}>Empleado</label>
                  <SearchableSelect
                    options={empleados}
                    value={filtros.id_empleado_responsable}
                    onChange={(valor) => handleFiltroChange('id_empleado_responsable', valor)}
                    getOptionLabel={(emp) => `${emp.nombres} ${emp.apellidos}`}
                    getOptionValue={(emp) => emp.id_empleado}
                    placeholder="Todos"
                  />
                </div>
                <div>
                  <label className={labelClass}>Estado</label>
                  <select
                    className={inputClass}
                    value={filtros.estado}
                    onChange={(e) => handleFiltroChange('estado', e.target.value)}
                  >
                    <option value="">Todos</option>
                    <option value="registrado">Registrado</option>
                    <option value="anulado">Anulado</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Desde</label>
                  <input
                    type="date"
                    className={inputClass}
                    value={filtros.fecha_inicio}
                    onChange={(e) => handleFiltroChange('fecha_inicio', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass}>Hasta</label>
                  <input
                    type="date"
                    className={inputClass}
                    value={filtros.fecha_fin}
                    onChange={(e) => handleFiltroChange('fecha_fin', e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  onClick={limpiarFiltros}
                  className="text-sm text-primary font-semibold hover:underline flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-sm">clear_all</span>
                  Limpiar filtros
                </button>
              </div>
            </div>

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
                      className={`border-t border-outline-variant/20 ${i % 2 === 1 ? 'bg-surface-container/40' : ''
                        }`}
                    >
                      <td className="px-4 py-3">{e.fecha}</td>
                      <td className="px-4 py-3">{e.lote?.nombre_lote ?? '—'}</td>
                      <td className="px-4 py-3 capitalize">{e.turno}</td>
                      <td className="px-4 py-3 text-right font-semibold">{e.litros_totales}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-bold px-2 py-1 rounded-full ${e.estado === 'anulado'
                              ? 'bg-error/10 text-error'
                              : 'bg-primary-fixed/40 text-primary'
                            }`}
                        >
                          {e.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleVerDetalle(e.id)}
                          className="text-on-surface-variant hover:text-primary"
                          title="Ver detalle"
                        >
                          <span className="material-symbols-outlined text-lg">visibility</span>
                        </button>
                        {(e.estado !== 'anulado' && e.id_corte_pago_leche === null) && (
                          <button
                            onClick={() => handleIniciarEdicion(e.id)}
                            className="text-on-surface-variant hover:text-primary"
                            title="Editar"
                          >
                            <span className="material-symbols-outlined text-lg">edit</span>
                          </button>
                        )}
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
            
            {/* Paginación */}
            {paginacion.lastPage > 1 && (
              <div className="p-4 border-t border-outline-variant/30 bg-surface-container/10 flex items-center justify-between text-sm">
                <span className="text-on-surface-variant">
                  Mostrando página {pagina} de {paginacion.lastPage} (total: {paginacion.total} entregas)
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPagina((p) => Math.max(1, p - 1))}
                    disabled={pagina <= 1}
                    className="px-3 py-1.5 rounded-lg border border-outline-variant/40 text-on-surface-variant hover:bg-surface-container/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed font-medium"
                  >
                    Anterior
                  </button>
                  <button
                    onClick={() => setPagina((p) => Math.min(paginacion.lastPage, p + 1))}
                    disabled={pagina >= paginacion.lastPage}
                    className="px-3 py-1.5 rounded-lg border border-outline-variant/40 text-on-surface-variant hover:bg-surface-container/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed font-medium"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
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
                <input
                  type="text"
                  readOnly
                  className={inputClass + ' bg-surface-high cursor-not-allowed'}
                  value={usuario?.nombres ? `${usuario.nombres} ${usuario.apellidos || ''}`.trim() : usuario?.username || 'Usuario'}
                />
                <input type="hidden" value={formCorte.id_usuario} />
              </div>

              <button
                type="submit"
                disabled={enviandoCorte}
                className="w-full mt-2 bg-primary-container text-on-primary-container font-bold text-label-md py-2.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {enviandoCorte ? 'Generando...' : 'Generar Corte'}
              </button>
              <p className="text-xs text-on-surface-variant italic">
                Se agruparán automáticamente todas las entregas registradas desde el sábado anterior al viernes de esta semana.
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
                      className={`border-t border-outline-variant/20 ${i % 2 === 1 ? 'bg-surface-container/40' : ''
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
                          className={`text-xs font-bold px-2 py-1 rounded-full ${c.estado_corte === 'cerrado'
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

      {/* Modal Detalle de Entrega */}
      <Transition appear show={modalAbierto} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={cerrarModal}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-xl bg-surface-lowest p-6 text-left align-middle shadow-xl transition-all border border-outline-variant/30">
                  <div className="flex items-center justify-between border-b border-outline-variant/30 pb-4 mb-4">
                    <Dialog.Title as="h3" className="text-headline-sm font-bold text-on-surface">
                      Detalle de Entrega
                    </Dialog.Title>
                    <button
                      type="button"
                      onClick={cerrarModal}
                      className="text-on-surface-variant hover:text-on-surface transition-colors"
                    >
                      <span className="material-symbols-outlined">close</span>
                    </button>
                  </div>

                  {cargandoDetalle ? (
                    <div className="py-12 text-center text-on-surface-variant text-label-md">
                      Cargando...
                    </div>
                  ) : entregaDetalle ? (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-surface-container/20 p-4 rounded-lg border border-outline-variant/20">
                        <div>
                          <p className="text-label-sm text-on-surface-variant">Fecha</p>
                          <p className="font-semibold text-on-surface">{entregaDetalle.fecha}</p>
                        </div>
                        <div>
                          <p className="text-label-sm text-on-surface-variant">Lote</p>
                          <p className="font-semibold text-on-surface">{entregaDetalle.lote?.nombre_lote}</p>
                        </div>
                        <div>
                          <p className="text-label-sm text-on-surface-variant">Turno</p>
                          <p className="font-semibold text-on-surface capitalize">{entregaDetalle.turno}</p>
                        </div>
                        <div>
                          <p className="text-label-sm text-on-surface-variant">Estado</p>
                          <span
                            className={`inline-block mt-1 text-xs font-bold px-2 py-0.5 rounded-full ${entregaDetalle.estado === 'anulado'
                                ? 'bg-error/10 text-error'
                                : 'bg-primary-fixed/40 text-primary'
                              }`}
                          >
                            {entregaDetalle.estado}
                          </span>
                        </div>
                        <div className="col-span-2 md:col-span-4">
                          <p className="text-label-sm text-on-surface-variant">Empleado Responsable</p>
                          <p className="font-semibold text-on-surface">
                            {entregaDetalle.empleado_responsable?.nombres} {entregaDetalle.empleado_responsable?.apellidos}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <h4 className="text-title-md font-bold text-on-surface">Litros Totales</h4>
                        <span className="text-headline-md font-bold text-primary">
                          {entregaDetalle.litros_totales} L
                        </span>
                      </div>

                      {entregaDetalle.corte_pago_leche && (
                        <div className="bg-secondary-container/30 border border-secondary/20 p-4 rounded-lg flex items-start gap-3">
                          <span className="material-symbols-outlined text-secondary mt-0.5">info</span>
                          <div>
                            <p className="text-sm font-semibold text-on-surface">Incluido en corte de pago</p>
                            <p className="text-xs text-on-surface-variant">
                              Período: {entregaDetalle.corte_pago_leche.fecha_inicio} al {entregaDetalle.corte_pago_leche.fecha_fin}
                              <span className="mx-2">•</span>
                              Estado: <span className="capitalize font-medium">{entregaDetalle.corte_pago_leche.estado_corte}</span>
                            </p>
                          </div>
                        </div>
                      )}

                      <div>
                        <h4 className="text-label-md font-bold text-on-surface uppercase tracking-wider border-b border-outline-variant/30 pb-2 mb-3">
                          Desglose por Animal
                        </h4>
                        <div className="max-h-60 overflow-y-auto rounded-lg border border-outline-variant/20">
                          <table className="w-full text-sm">
                            <thead className="bg-surface-high text-on-surface-variant sticky top-0">
                              <tr>
                                <th className="text-left px-4 py-2 font-medium">Animal</th>
                                <th className="text-right px-4 py-2 font-medium">Litros Producidos</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-outline-variant/20">
                              {entregaDetalle.detalles?.map((d) => (
                                <tr key={d.id} className="hover:bg-surface-container/40">
                                  <td className="px-4 py-2">
                                    {d.animal?.arete ?? d.animal?.alias ?? `#${d.animal?.id_animal}`}
                                  </td>
                                  <td className="px-4 py-2 text-right font-medium">
                                    {d.litros_producidos} L
                                  </td>
                                </tr>
                              ))}
                              {!entregaDetalle.detalles?.length && (
                                <tr>
                                  <td colSpan={2} className="px-4 py-4 text-center text-on-surface-variant italic">
                                    No hay desglose disponible.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
}
