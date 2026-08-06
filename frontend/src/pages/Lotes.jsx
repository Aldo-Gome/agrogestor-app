import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Lotes() {
  const [lotes, setLotes] = useState([]);
  const [selectedLote, setSelectedLote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [showLoteModal, setShowLoteModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [savingLote, setSavingLote] = useState(false);
  const [savingAssign, setSavingAssign] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Catalogs for assignments and selectors
  const [empleados, setEmpleados] = useState([]);
  const [allAnimales, setAllAnimales] = useState([]);

  // Lote Form State
  const [editingLote, setEditingLote] = useState(null);
  const [loteFormData, setLoteFormData] = useState({
    nombre_lote: '',
    ubicacion: '',
    capacidad: '',
    tipo_lote: 'produccion',
    estado_lote: 'activo',
  });

  // Assign Form State
  const [assignData, setAssignData] = useState({
    id_animal: '',
    id_empleado_registro: '',
  });

  useEffect(() => {
    fetchLotes();
    fetchCatalogos();
  }, []);

  async function fetchLotes() {
    setLoading(true);
    try {
      const res = await api.get('/lotes');
      const lots = res.data?.data ?? res.data ?? [];
      setLotes(lots);

      // If there was a selected lote, refresh its details
      if (selectedLote) {
        const updatedSelected = lots.find(l => l.id_lote === selectedLote.id_lote);
        if (updatedSelected) {
          fetchLoteDetails(updatedSelected.id_lote);
        }
      }
    } catch (err) {
      console.error('Error fetching lotes:', err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchLoteDetails(id) {
    setLoadingDetails(true);
    try {
      const res = await api.get(`/lotes/${id}`);
      setSelectedLote(res.data?.data ?? res.data);
    } catch (err) {
      console.error('Error fetching lote details:', err);
    } finally {
      setLoadingDetails(false);
    }
  }

  async function fetchCatalogos() {
    try {
      const [empRes, animRes] = await Promise.all([
        api.get('/empleados'),
        api.get('/animales'),
      ]);
      setEmpleados(empRes.data?.data ?? []);
      setAllAnimales(animRes.data?.data ?? []);
    } catch (err) {
      console.error('Error fetching catalogs for lotes:', err);
    }
  }

  function handleSelectLote(lote) {
    fetchLoteDetails(lote.id_lote);
  }

  function openCreateLote() {
    setEditingLote(null);
    setLoteFormData({
      nombre_lote: '',
      ubicacion: '',
      capacidad: '',
      tipo_lote: 'produccion',
      estado_lote: 'activo',
    });
    setFormErrors({});
    setShowLoteModal(true);
  }

  function openEditLote(lote, e) {
    e.stopPropagation(); // Avoid selecting the card
    setEditingLote(lote);
    setLoteFormData({
      nombre_lote: lote.nombre_lote || '',
      ubicacion: lote.ubicacion || '',
      capacidad: lote.capacidad?.toString() || '',
      tipo_lote: lote.tipo_lote || 'produccion',
      estado_lote: lote.estado_lote || 'activo',
    });
    setFormErrors({});
    setShowLoteModal(true);
  }

  async function handleSubmitLote(e) {
    e.preventDefault();
    setSavingLote(true);
    setFormErrors({});

    try {
      if (editingLote) {
        await api.put(`/lotes/${editingLote.id_lote}`, {
          nombre_lote: loteFormData.nombre_lote,
          ubicacion: loteFormData.ubicacion || null,
          capacidad: loteFormData.capacidad ? Number(loteFormData.capacidad) : null,
          tipo_lote: loteFormData.tipo_lote,
          estado_lote: loteFormData.estado_lote,
        });
      } else {
        await api.post('/lotes', {
          nombre_lote: loteFormData.nombre_lote,
          ubicacion: loteFormData.ubicacion || null,
          capacidad: loteFormData.capacidad ? Number(loteFormData.capacidad) : null,
          tipo_lote: loteFormData.tipo_lote,
          estado_lote: loteFormData.estado_lote,
        });
      }
      setShowLoteModal(false);
      fetchLotes();
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        setFormErrors(err.response.data.errors);
      } else {
        alert(err.response?.data?.message || 'Error al guardar el lote');
      }
    } finally {
      setSavingLote(false);
    }
  }

  function openAssign() {
    setAssignData({
      id_animal: '',
      id_empleado_registro: empleados[0]?.id_empleado?.toString() || '',
    });
    setFormErrors({});
    setShowAssignModal(true);
    // Refresh animals to get latest lot status
    api.get('/animales').then(res => setAllAnimales(res.data?.data ?? []));
  }

  async function handleAssignAnimal(e) {
    e.preventDefault();
    if (!assignData.id_animal || !assignData.id_empleado_registro) {
      alert('Por favor seleccione un animal y el encargado del registro.');
      return;
    }
    setSavingAssign(true);

    try {
      await api.post(`/lotes/${selectedLote.id_lote}/asignar`, {
        id_animal: Number(assignData.id_animal),
        id_empleado_registro: Number(assignData.id_empleado_registro),
      });
      setShowAssignModal(false);
      fetchLotes(); // Will also refresh details
    } catch (err) {
      alert(err.response?.data?.message || 'Error al asignar animal');
    } finally {
      setSavingAssign(false);
    }
  }

  async function handleRemoveAnimal(animalId) {
    if (!confirm('¿Está seguro de remover este animal de este lote? El animal quedará sin lote asignado.')) return;
    try {
      await api.post(`/lotes/${selectedLote.id_lote}/remover`, {
        id_animal: animalId
      });
      fetchLotes(); // Will also refresh details
    } catch (err) {
      alert(err.response?.data?.message || 'Error al remover animal');
    }
  }

  async function handleDeactivateLote(loteId, e) {
    e.stopPropagation();
    if (!confirm('¿Está seguro de desactivar este lote?')) return;
    try {
      await api.delete(`/lotes/${loteId}`);
      if (selectedLote?.id_lote === loteId) {
        setSelectedLote(null);
      }
      fetchLotes();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al desactivar lote');
    }
  }

  function updateLoteField(name, value) {
    setLoteFormData((prev) => ({ ...prev, [name]: value }));
  }

  // Filter animals that are not currently in the selected lot and are active
  const availableAnimals = allAnimales.filter(
    (a) => a.estado_actual === 'activo' && a.id_lote_actual !== selectedLote?.id_lote
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Lots Grid / Management List */}
      <div className="lg:col-span-2">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-headline-lg text-on-surface tracking-tight">Potreros y Lotes</h2>
            <p className="text-body-md text-on-surface-variant mt-1">
              Organiza potreros, supervisa su ocupación y controla movimientos de ganado.
            </p>
          </div>
          <button
            onClick={openCreateLote}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-on-primary text-label-md font-semibold rounded-lg hover:bg-primary/95 shadow-md transition-all cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-lg">add_circle</span>
            Crear Lote
          </button>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-surface-lowest border border-outline-variant/30 rounded-xl">
            <div className="w-12 h-12 border-4 border-primary-fixed border-t-primary rounded-full animate-spin"></div>
            <p className="text-sm text-on-surface-variant mt-4 font-medium">Cargando lotes y potreros...</p>
          </div>
        ) : lotes.length === 0 ? (
          <div className="text-center py-20 bg-surface-lowest border border-outline-variant/30 rounded-xl">
            <span className="material-symbols-outlined text-outline text-6xl mb-4 block">grass</span>
            <p className="text-lg font-bold text-on-surface mb-1">No hay lotes creados</p>
            <p className="text-sm text-on-surface-variant mb-4">Crea el primer lote/potrero para comenzar a organizar tu ganado.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {lotes.map((lote) => {
              const isSelected = selectedLote?.id_lote === lote.id_lote;
              const animalCount = lote.animales_actuales_count ?? lote.animales_actuales?.length ?? 0;
              const capacity = lote.capacidad || 0;
              const percent = capacity > 0 ? Math.min(100, Math.round((animalCount / capacity) * 100)) : 0;

              return (
                <div
                  key={lote.id_lote}
                  onClick={() => handleSelectLote(lote)}
                  className={`relative p-5 bg-surface-lowest border rounded-xl shadow-sm hover:shadow-md cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/20'
                      : 'border-outline-variant/30 hover:border-primary/40'
                  } ${lote.estado_lote === 'inactivo' ? 'opacity-65' : ''}`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="text-base font-bold text-on-surface">{lote.nombre_lote}</h4>
                      <p className="text-xs text-outline flex items-center gap-1 mt-0.5">
                        <span className="material-symbols-outlined text-sm">location_on</span>
                        {lote.ubicacion || 'Sin ubicación especificada'}
                      </p>
                    </div>
                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide ${
                      lote.tipo_lote === 'cria' ? 'bg-amber-100 text-amber-800' :
                      lote.tipo_lote === 'engorde' ? 'bg-orange-100 text-orange-800' :
                      lote.tipo_lote === 'cuarentena' ? 'bg-red-100 text-red-800' :
                      lote.tipo_lote === 'venta' ? 'bg-blue-100 text-blue-800' :
                      'bg-emerald-100 text-emerald-800'
                    }`}>
                      {lote.tipo_lote === 'cria' ? 'Cría' :
                       lote.tipo_lote === 'engorde' ? 'Engorde' :
                       lote.tipo_lote === 'cuarentena' ? 'Cuarentena' :
                       lote.tipo_lote === 'venta' ? 'Venta' : 'Producción'}
                    </span>
                  </div>

                  {/* Lot capacity details */}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-semibold text-on-surface-variant mb-1">
                      <span>Carga Animal</span>
                      <span>
                        {animalCount} {capacity > 0 ? `/ ${capacity}` : ''} cabezas
                      </span>
                    </div>
                    {capacity > 0 ? (
                      <div className="w-full bg-surface-container rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${
                            percent > 90 ? 'bg-error' : percent > 75 ? 'bg-amber-600' : 'bg-primary'
                          }`}
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    ) : (
                      <p className="text-xs italic text-outline">Capacidad no definida</p>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-outline-variant/10 text-xs">
                    <button
                      onClick={(e) => openEditLote(lote, e)}
                      className="p-1 hover:bg-surface-container text-on-surface-variant hover:text-primary rounded transition-colors cursor-pointer"
                      title="Editar Lote"
                    >
                      <span className="material-symbols-outlined text-base">edit</span>
                    </button>
                    {lote.estado_lote === 'activo' && (
                      <button
                        onClick={(e) => handleDeactivateLote(lote.id_lote, e)}
                        className="p-1 hover:bg-error-container text-on-surface-variant hover:text-error rounded transition-colors cursor-pointer"
                        title="Desactivar Lote"
                      >
                        <span className="material-symbols-outlined text-base">cancel</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lot Details Panel (Assigned Animals list) */}
      <div className="bg-surface-lowest border border-outline-variant/30 rounded-xl p-5 shadow-sm min-h-[400px] flex flex-col">
        {selectedLote ? (
          <div className="flex-1 flex flex-col">
            <header className="pb-4 border-b border-outline-variant/30 mb-5 flex justify-between items-start">
              <div>
                <h3 className="text-headline-md font-bold text-on-surface leading-tight">{selectedLote.nombre_lote}</h3>
                <p className="text-xs text-on-surface-variant mt-1 capitalize">
                  Lote de {selectedLote.tipo_lote === 'cria' ? 'cría' : selectedLote.tipo_lote} • {selectedLote.estado_lote === 'activo' ? 'Activo' : 'Inactivo'}
                </p>
              </div>
              <button
                onClick={openAssign}
                disabled={selectedLote.estado_lote === 'inactivo'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-on-primary text-xs font-bold rounded-lg hover:bg-primary/95 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">person_add</span>
                Asignar
              </button>
            </header>

            {loadingDetails ? (
              <div className="flex-1 flex flex-col items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-primary-fixed border-t-primary rounded-full animate-spin"></div>
                <p className="text-xs text-on-surface-variant mt-3 font-medium">Refrescando ganado...</p>
              </div>
            ) : !selectedLote.animales_actuales || selectedLote.animales_actuales.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                <span className="material-symbols-outlined text-outline text-5xl mb-3 block">sentiment_neutral</span>
                <p className="text-sm font-bold text-on-surface">Potrero Vacío</p>
                <p className="text-xs text-on-surface-variant max-w-[200px] mt-1">No hay animales asignados en este momento.</p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto max-h-[500px] space-y-3 pr-1">
                {selectedLote.animales_actuales.map((animal) => (
                  <div
                    key={animal.id_animal}
                    className="p-3 bg-surface border border-outline-variant/30 rounded-lg flex items-center justify-between shadow-sm hover:border-primary/20 transition-all"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-on-primary-container px-1.5 py-0.5 rounded bg-primary-container">
                          {animal.arete || 'S/N'}
                        </span>
                        <span className="text-sm font-semibold text-on-surface">{animal.alias}</span>
                      </div>
                      <p className="text-caption text-outline mt-1 capitalize">
                        {animal.sexo} • {animal.estado_actual}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveAnimal(animal.id_animal)}
                      className="p-1 hover:bg-error-container text-on-surface-variant hover:text-error rounded transition-colors cursor-pointer"
                      title="Remover de este lote"
                    >
                      <span className="material-symbols-outlined text-base">remove_circle_outline</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
            <span className="material-symbols-outlined text-outline text-6xl mb-4 block">info</span>
            <p className="text-base font-bold text-on-surface">Detalle de Potrero</p>
            <p className="text-sm text-on-surface-variant max-w-[250px] mt-1">Selecciona un lote de la lista para ver sus animales y gestionar ocupación.</p>
          </div>
        )}
      </div>

      {/* Lote Creation/Edit Modal */}
      {showLoteModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-primary/20 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-surface-lowest border border-outline-variant/40 rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <header className="px-5 py-4 bg-primary text-on-primary flex items-center justify-between">
              <h3 className="text-headline-md font-bold">
                {editingLote ? 'Editar Lote' : 'Crear Lote / Potrero'}
              </h3>
              <button
                onClick={() => setShowLoteModal(false)}
                className="p-1 hover:bg-white/10 rounded-full text-on-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </header>

            <form onSubmit={handleSubmitLote} className="p-5">
              <div className="space-y-4 mb-5">
                {/* Nombre */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Nombre del Lote</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Potrero La Ceiba"
                    value={loteFormData.nombre_lote}
                    onChange={(e) => updateLoteField('nombre_lote', e.target.value)}
                    className={`w-full bg-surface-container border ${
                      formErrors.nombre_lote ? 'border-error' : 'border-outline-variant/60'
                    } rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface`}
                  />
                  {formErrors.nombre_lote && (
                    <p className="text-xs text-error mt-1.5 font-medium">{formErrors.nombre_lote[0]}</p>
                  )}
                </div>

                {/* Ubicacion */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Ubicación</label>
                  <input
                    type="text"
                    placeholder="Ej. Sector Norte, junto al río"
                    value={loteFormData.ubicacion}
                    onChange={(e) => updateLoteField('ubicacion', e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/60 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                  />
                </div>

                {/* Capacidad */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Capacidad Máxima (Cabezas)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Ej. 30"
                    value={loteFormData.capacidad}
                    onChange={(e) => updateLoteField('capacidad', e.target.value)}
                    className={`w-full bg-surface-container border ${
                      formErrors.capacidad ? 'border-error' : 'border-outline-variant/60'
                    } rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface`}
                  />
                  {formErrors.capacidad && (
                    <p className="text-xs text-error mt-1.5 font-medium">{formErrors.capacidad[0]}</p>
                  )}
                </div>

                {/* Tipo de Lote */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Tipo de Lote</label>
                  <select
                    value={loteFormData.tipo_lote}
                    onChange={(e) => updateLoteField('tipo_lote', e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/60 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                  >
                    <option value="produccion">Producción</option>
                    <option value="engorde">Engorde</option>
                    <option value="cria">Cría</option>
                    <option value="cuarentena">Cuarentena</option>
                    <option value="venta">Venta</option>
                  </select>
                </div>

                {/* Estado */}
                {editingLote && (
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Estado</label>
                    <select
                      value={loteFormData.estado_lote}
                      onChange={(e) => updateLoteField('estado_lote', e.target.value)}
                      className="w-full bg-surface-container border border-outline-variant/60 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                    >
                      <option value="activo">Activo</option>
                      <option value="inactivo">Inactivo</option>
                    </select>
                  </div>
                )}
              </div>

              <footer className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/30">
                <button
                  type="button"
                  onClick={() => setShowLoteModal(false)}
                  disabled={savingLote}
                  className="px-4 py-2 border border-outline-variant/80 text-on-surface text-label-md font-semibold rounded-lg hover:bg-surface-low transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingLote}
                  className="px-4 py-2 bg-primary text-on-primary text-label-md font-semibold rounded-lg hover:bg-primary/95 transition-all shadow-sm cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {savingLote && <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
                  {editingLote ? 'Guardar' : 'Crear'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Animal Assignment Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-primary/20 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-surface-lowest border border-outline-variant/40 rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <header className="px-5 py-4 bg-primary text-on-primary flex items-center justify-between">
              <h3 className="text-headline-md font-bold">Asignar Animal a Lote</h3>
              <button
                onClick={() => setShowAssignModal(false)}
                className="p-1 hover:bg-white/10 rounded-full text-on-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </header>

            <form onSubmit={handleAssignAnimal} className="p-5">
              <div className="space-y-4 mb-6">
                {/* Seleccionar Encargado */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Encargado de Registro</label>
                  <select
                    required
                    value={assignData.id_empleado_registro}
                    onChange={(e) => setAssignData(prev => ({ ...prev, id_empleado_registro: e.target.value }))}
                    className="w-full bg-surface-container border border-outline-variant/60 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                  >
                    <option value="">Seleccione Empleado</option>
                    {empleados.map((emp) => (
                      <option key={emp.id_empleado} value={emp.id_empleado}>
                        {emp.nombres} {emp.apellidos}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Seleccionar Animal */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Animal a Incorporar</label>
                  <select
                    required
                    value={assignData.id_animal}
                    onChange={(e) => setAssignData(prev => ({ ...prev, id_animal: e.target.value }))}
                    className="w-full bg-surface-container border border-outline-variant/60 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                  >
                    <option value="">Seleccione Animal</option>
                    {availableAnimals.map((anim) => {
                      const currentLotName = lotes.find(l => l.id_lote === anim.id_lote_actual)?.nombre_lote;
                      return (
                        <option key={anim.id_animal} value={anim.id_animal}>
                          {anim.arete ? `[${anim.arete}] ` : ''}{anim.alias || 'Sin nombre'} 
                          {currentLotName ? ` (Actual: ${currentLotName})` : ' (Sin lote)'}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <footer className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/30">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  disabled={savingAssign}
                  className="px-4 py-2 border border-outline-variant/80 text-on-surface text-label-md font-semibold rounded-lg hover:bg-surface-low transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingAssign}
                  className="px-4 py-2 bg-primary text-on-primary text-label-md font-semibold rounded-lg hover:bg-primary/95 transition-all shadow-sm cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {savingAssign && <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
                  Asignar Lote
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
