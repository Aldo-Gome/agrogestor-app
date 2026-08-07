import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../config/roles';
import api from '../services/api';

export default function BitacoraAlimentacionView() {
  const { usuario } = useAuth();
  const [view, setView] = useState('list'); // 'list' or 'form'
  const [bitacoras, setBitacoras] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [idLote, setIdLote] = useState('');
  const [idEmpleado, setIdEmpleado] = useState('');
  const [observacion, setObservacion] = useState('');
  const [detalles, setDetalles] = useState([]);

  // Catalogs
  const [empleados, setEmpleados] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [animales, setAnimales] = useState([]);
  const [insumos, setInsumos] = useState([]);

  const esSanidad = usuario?.rol === ROLES.SANIDAD;

  useEffect(() => {
    if (view === 'list') {
      fetchBitacoras();
    } else {
      fetchCatalogs();
    }
  }, [view]);

  // Bug 4: Auto-seleccionar al responsable logueado
  useEffect(() => {
    if (esSanidad && empleados.length > 0 && !idEmpleado) {
      const emp = empleados.find(
        (e) => e.nombres?.toLowerCase().includes(usuario.nombres?.toLowerCase())
      );
      if (emp) setIdEmpleado(String(emp.id_empleado));
    }
  }, [empleados]);

  // Bug 3: Auto-llenar animales del lote seleccionado
  useEffect(() => {
    if (idLote && animales.length > 0) {
      const animalesDelLote = animales.filter(
        (a) => String(a.id_lote_actual) === String(idLote)
      );
      if (animalesDelLote.length > 0) {
        setDetalles(
          animalesDelLote.map((a) => ({ id_animal: String(a.id_animal), id_insumo: '', cantidad_suministrada: '' }))
        );
      } else {
        setDetalles([]);
      }
    } else if (!idLote) {
      setDetalles([]);
    }
  }, [idLote]);

  const fetchBitacoras = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bitacoras-alimentacion');
      setBitacoras(res.data.data || res.data || []);
    } catch (error) {
      console.error('Error fetching bitacoras', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCatalogs = async () => {
    try {
      const [empRes, lotRes, aniRes, insRes] = await Promise.all([
        api.get('/empleados'),
        api.get('/lotes'),
        api.get('/animales'),
        api.get('/insumos')
      ]);
      setEmpleados(empRes.data.data || empRes.data || []);
      setLotes(lotRes.data.data || lotRes.data || []);
      setAnimales(aniRes.data.data || aniRes.data || []);
      setInsumos(insRes.data.data || insRes.data || []);
    } catch (error) {
      console.error('Error fetching catalogs', error);
    }
  };

  const addDetalle = () => {
    setDetalles([...detalles, { id_animal: '', id_insumo: '', cantidad_suministrada: '' }]);
  };

  const updateDetalle = (index, field, value) => {
    const newDetalles = [...detalles];
    newDetalles[index][field] = value;
    setDetalles(newDetalles);
  };

  const removeDetalle = (index) => {
    setDetalles(detalles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!idEmpleado || detalles.length === 0) {
      alert("Complete los campos obligatorios y agregue al menos un detalle.");
      return;
    }
    try {
      const payload = {
        fecha,
        id_lote: idLote || null,
        id_empleado_responsable: idEmpleado,
        observacion,
        detalles
      };
      await api.post('/bitacoras-alimentacion', payload);
      alert('Bitácora guardada correctamente');
      resetForm();
      setView('list');
    } catch (error) {
      console.error('Error saving', error);
      alert('Error al guardar la bitácora');
    }
  };

  const resetForm = () => {
    setFecha(new Date().toISOString().split('T')[0]);
    setIdLote('');
    setIdEmpleado('');
    setObservacion('');
    setDetalles([]);
  };

  if (view === 'form') {
    return (
      <div className="flex flex-col h-full overflow-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-title-lg font-bold text-on-surface">Nueva Bitácora de Alimentación</h3>
          <button type="button" onClick={() => setView('list')} className="text-primary font-bold hover:underline">
            ← Volver al listado
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 flex-1">
          {/* Maestro */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 border border-outline-variant/30 rounded-xl bg-surface-container-lowest shadow-sm">
            <div>
              <label className="block text-label-sm font-bold text-on-surface-variant mb-1">Fecha *</label>
              <input type="date" value={fecha} onChange={e => setFecha(e.target.value)} required className="w-full p-2.5 border border-outline-variant/50 rounded bg-surface focus:border-primary outline-none transition-colors" />
            </div>
            <div>
              <label className="block text-label-sm font-bold text-on-surface-variant mb-1">Responsable *</label>
              {esSanidad ? (
                <input
                  type="text"
                  readOnly
                  className="w-full p-2.5 border border-outline-variant/50 rounded bg-surface-high cursor-not-allowed"
                  value={
                    empleados.find((e) => String(e.id_empleado) === String(idEmpleado))
                      ? `${empleados.find((e) => String(e.id_empleado) === String(idEmpleado)).nombres} ${empleados.find((e) => String(e.id_empleado) === String(idEmpleado)).apellidos}`
                      : usuario?.nombres || 'Cargando...'
                  }
                />
              ) : (
                <select value={idEmpleado} onChange={e => setIdEmpleado(e.target.value)} required className="w-full p-2.5 border border-outline-variant/50 rounded bg-surface focus:border-primary outline-none transition-colors">
                  <option value="">Seleccione...</option>
                  {empleados.map(e => <option key={e.id_empleado} value={e.id_empleado}>{e.nombres} {e.apellidos}</option>)}
                </select>
              )}
            </div>
            <div>
              <label className="block text-label-sm font-bold text-on-surface-variant mb-1">Lote (Opcional)</label>
              <select value={idLote} onChange={e => setIdLote(e.target.value)} className="w-full p-2.5 border border-outline-variant/50 rounded bg-surface focus:border-primary outline-none transition-colors">
                <option value="">Ninguno</option>
                {lotes.map(l => <option key={l.id_lote} value={l.id_lote}>{l.nombre_lote}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-label-sm font-bold text-on-surface-variant mb-1">Observación</label>
              <input type="text" value={observacion} onChange={e => setObservacion(e.target.value)} placeholder="Ej. Turno mañana..." className="w-full p-2.5 border border-outline-variant/50 rounded bg-surface focus:border-primary outline-none transition-colors" />
            </div>
          </div>

          {/* Detalles */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-title-md font-bold text-on-surface">Detalle de Consumo</h4>
              <button type="button" onClick={addDetalle} className="bg-primary/10 text-primary px-4 py-2.5 rounded-lg font-bold hover:bg-primary/20 transition-colors flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">add</span> Agregar Animal
              </button>
            </div>

            {detalles.length === 0 ? (
              <div className="p-10 text-center border-2 border-dashed border-outline-variant/40 rounded-xl text-on-surface-variant bg-surface-container-lowest">
                No hay animales agregados a esta bitácora. Haga clic en "Agregar Animal".
              </div>
            ) : (
              <div className="overflow-x-auto border border-outline-variant/30 rounded-xl shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-low text-on-surface text-label-md uppercase">
                    <tr>
                      <th className="p-3 border-b border-outline-variant/30 pl-4">Animal</th>
                      <th className="p-3 border-b border-outline-variant/30">Insumo (Alimento)</th>
                      <th className="p-3 border-b border-outline-variant/30">Cantidad (Kg/Lbs)</th>
                      <th className="p-3 border-b border-outline-variant/30 w-16"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {detalles.map((det, idx) => (
                      <tr key={idx} className="hover:bg-surface-container-lowest transition-colors border-b border-outline-variant/20 last:border-0">
                        <td className="p-2 pl-4">
                          <select value={det.id_animal} onChange={e => updateDetalle(idx, 'id_animal', e.target.value)} required className="w-full p-2 border border-outline-variant/50 rounded bg-surface outline-none focus:border-primary">
                            <option value="">Seleccione...</option>
                            {animales.map(a => <option key={a.id_animal} value={a.id_animal}>{a.alias || a.arete || `#${a.id_animal}`}</option>)}
                          </select>
                        </td>
                        <td className="p-2">
                          <select value={det.id_insumo} onChange={e => updateDetalle(idx, 'id_insumo', e.target.value)} required className="w-full p-2 border border-outline-variant/50 rounded bg-surface outline-none focus:border-primary">
                            <option value="">Seleccione...</option>
                            {insumos.map(i => <option key={i.id_insumo} value={i.id_insumo}>{i.nombre_insumo}</option>)}
                          </select>
                        </td>
                        <td className="p-2">
                          <input type="number" step="0.01" min="0.01" value={det.cantidad_suministrada} onChange={e => updateDetalle(idx, 'cantidad_suministrada', e.target.value)} required className="w-full p-2 border border-outline-variant/50 rounded bg-surface outline-none focus:border-primary" />
                        </td>
                        <td className="p-2 text-center">
                          <button type="button" onClick={() => removeDetalle(idx)} className="text-error hover:bg-error/10 p-1.5 rounded-lg transition-colors" title="Eliminar fila">
                            <span className="material-symbols-outlined text-[20px]">delete</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex justify-end border-t border-outline-variant/30 pt-6">
            <button type="submit" className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold hover:bg-primary/90 transition-all shadow-md hover:shadow-lg flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">save</span>
              Guardar Bitácora
            </button>
          </div>
        </form>
      </div>
    );
  }

  // List View
  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-title-lg font-bold text-on-surface">Historial de Alimentación</h3>
        <button onClick={() => setView('form')} className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-bold hover:bg-primary/90 transition-all shadow-sm hover:shadow-md flex items-center gap-2">
          <span className="material-symbols-outlined text-[20px]">add</span>
          Nueva Bitácora
        </button>
      </div>

      <div className="flex-1 overflow-auto border border-outline-variant/30 rounded-xl shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-on-surface-variant animate-pulse">Cargando bitácoras...</div>
        ) : bitacoras.length === 0 ? (
          <div className="p-12 text-center text-on-surface-variant bg-surface-container-lowest">
            <span className="material-symbols-outlined text-4xl text-outline-variant mb-2 block">agriculture</span>
            No hay bitácoras de alimentación registradas.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low text-on-surface text-label-md uppercase sticky top-0">
              <tr>
                <th className="p-4 border-b border-outline-variant/30">ID</th>
                <th className="p-4 border-b border-outline-variant/30">Fecha</th>
                <th className="p-4 border-b border-outline-variant/30">Lote</th>
                <th className="p-4 border-b border-outline-variant/30">Responsable</th>
                <th className="p-4 border-b border-outline-variant/30">Estado</th>
              </tr>
            </thead>
            <tbody>
              {bitacoras.map(b => (
                <tr key={b.id} className="hover:bg-surface-container-lowest transition-colors border-b border-outline-variant/20 last:border-0">
                  <td className="p-4 text-body-md font-bold text-on-surface">#{b.id}</td>
                  <td className="p-4 text-body-md text-on-surface">{b.fecha}</td>
                  <td className="p-4 text-body-md text-on-surface-variant">{b.lote?.nombre_lote || 'N/A'}</td>
                  <td className="p-4 text-body-md text-on-surface">{b.empleado_responsable?.nombres || `Emp ID ${b.id_empleado_responsable}`}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-label-sm font-bold ${b.estado === 'registrado' ? 'bg-secondary/20 text-secondary' : 'bg-error/20 text-error'}`}>
                      {b.estado?.toUpperCase() || 'REGISTRADO'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
