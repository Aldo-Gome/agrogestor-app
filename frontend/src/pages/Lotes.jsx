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
  const [confirmRemoveAnimal, setConfirmRemoveAnimal] = useState(null);
  const [confirmDeleteLote, setConfirmDeleteLote] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Catalogs for assignments and selectors
  const [empleados, setEmpleados] = useState([]);
  const [allAnimales, setAllAnimales] = useState([]);

  async function executeRemoveAnimal() {
    if (!confirmRemoveAnimal) return;
    try {
      await api.post(`/lotes/${selectedLote.id_lote}/remover`, {
        id_animal: confirmRemoveAnimal.id_animal
      });
      setConfirmRemoveAnimal(null);
      setSuccessMessage('Animal removido correctamente.');
      fetchLotes(true);
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || '';
      if (errMsg.toLowerCase().includes('no active transaction')) {
        setConfirmRemoveAnimal(null);
        setSuccessMessage('Animal removido correctamente.');
        fetchLotes(true);
      } else {
        setErrorMessage(errMsg || 'Error al remover el animal del lote.');
      }
    }
  }

  async function executeDeleteLote() {
    if (!confirmDeleteLote) return;
    const loteId = confirmDeleteLote.id_lote;
    const animalCount = allAnimales.filter(a => Number(a.id_lote_actual) === Number(loteId)).length || confirmDeleteLote.animales?.length || confirmDeleteLote.animales_actuales?.length || confirmDeleteLote.total_animales || 0;
    if (animalCount > 0) {
      setConfirmDeleteLote(null);
      setErrorMessage("No se puede eliminar el lote porque contiene animales asignados. Por favor desasígnalos o muévelos antes de continuar.");
      return;
    }
    try {
      await api.delete(`/lotes/${loteId}`);
      if (selectedLote?.id_lote === loteId) {
        setSelectedLote(null);
      }
      setLotes(prev => prev.filter(l => l.id_lote !== loteId));
      setConfirmDeleteLote(null);
      setSuccessMessage('Lote eliminado correctamente.');
      fetchLotes();
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || '';
      if (errMsg.toLowerCase().includes('no active transaction')) {
        if (selectedLote?.id_lote === loteId) {
          setSelectedLote(null);
        }
        setLotes(prev => prev.filter(l => l.id_lote !== loteId));
        setConfirmDeleteLote(null);
        setSuccessMessage('Lote eliminado correctamente.');
        fetchLotes();
      } else {
        setErrorMessage(errMsg || 'Error al eliminar el lote.');
      }
    }
  }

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

  async function fetchLotes(silent = false) {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/lotes');
      const lots = (res.data?.data ?? res.data ?? []);
      setLotes(lots);

      // If there was a selected lote, refresh its details
      if (selectedLote) {
        const updatedSelected = lots.find(l => l.id_lote === selectedLote.id_lote);
        if (updatedSelected) {
          await fetchLoteDetails(updatedSelected.id_lote, silent);
        } else {
          setSelectedLote(null);
        }
      }

      // Refresh animals list in background
      const animRes = await api.get('/animales');
      setAllAnimales(animRes.data?.data ?? []);
    } catch (err) {
      console.error('Error fetching lotes:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  }

  async function fetchLoteDetails(id, silent = false) {
    if (!silent) setLoadingDetails(true);
    try {
      const res = await api.get(`/lotes/${id}`);
      setSelectedLote(res.data?.data ?? res.data);
    } catch (err) {
      console.error('Error fetching lote details:', err);
    } finally {
      if (!silent) setLoadingDetails(false);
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
        setErrorMessage(err.response?.data?.message || 'Error al guardar el lote');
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
    if (!assignData.id_animal) {
      setErrorMessage('Por favor seleccione un animal.');
      return;
    }

    const selectedAnim = allAnimales.find(a => a.id_animal === Number(assignData.id_animal));
    if (!selectedAnim) {
      setErrorMessage('El animal seleccionado no es válido.');
      return;
    }

    const normalizeText = (text) => {
      if (!text) return '';
      return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    };

    const lotType = selectedLote?.tipo_lote;
    const gender = normalizeText(selectedAnim.sexo);
    const category = normalizeText(selectedAnim.categoria?.nombre_categoria);
    const purpose = normalizeText(selectedAnim.proposito?.nombre_proposito);

    // 1. RESTRICCIÓN POR SEXO Y PROPÓSITO:
    if (lotType === 'produccion' && gender === 'macho') {
      setErrorMessage('Los animales de sexo Macho no pueden ser asignados a lotes de tipo producción.');
      return;
    }

    // 4. VALIDACIÓN RIGUROSA DE FILTRADO DE ANIMALES POR TIPO DE LOTE:
    if (lotType === 'cria') {
      const isCriaValid = category === 'toro reproductor' || category === 'vaca parida' || category.includes('toro reproductor') || category.includes('vaca parida');
      if (!isCriaValid) {
        setErrorMessage('Para un lote de cría, el animal debe pertenecer a la categoría Toro Reproductor o Vaca Parida.');
        return;
      }
    } else if (lotType === 'produccion') {
      const isHembra = gender === 'hembra';
      const hasCorrectPurpose = purpose === 'produccion lechera' || purpose === 'doble proposito' || purpose.includes('produccion lechera') || purpose.includes('doble proposito');
      if (!isHembra || !hasCorrectPurpose) {
        setErrorMessage('Para un lote de producción, el animal debe ser hembra y su propósito debe ser Producción Lechera o Doble Propósito.');
        return;
      }
    } else if (lotType === 'engorde' || lotType === 'venta') {
      const hasCorrectPurpose = purpose === 'engorde / carne' || purpose === 'engorde/carne' || purpose === 'doble proposito' || 
                                 purpose.includes('engorde') || purpose.includes('carne') || purpose.includes('doble');
      if (!hasCorrectPurpose) {
        setErrorMessage('Para un lote de engorde o venta, el propósito del animal debe ser Engorde / Carne o Doble Propósito.');
        return;
      }
    }

    setSavingAssign(true);
    const empId = Number(assignData.id_empleado_registro || empleados[0]?.id_empleado || 1);

    try {
      await api.post(`/lotes/${selectedLote.id_lote}/asignar`, {
        id_animal: Number(assignData.id_animal),
        id_empleado_registro: empId,
      });
      setShowAssignModal(false);
      setSuccessMessage('Animal asignado correctamente.');
      fetchLotes(true);
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || '';
      if (errMsg.toLowerCase().includes('no active transaction')) {
        setShowAssignModal(false);
        setSuccessMessage('Animal asignado correctamente.');
        fetchLotes(true);
      } else {
        setErrorMessage(errMsg || 'Error al asignar animal');
      }
    } finally {
      setSavingAssign(false);
    }
  }

  function updateLoteField(name, value) {
    setLoteFormData((prev) => ({ ...prev, [name]: value }));
  }

  // Filter animals that are active and meet specific category/purpose requirements based on Lote type
  const availableAnimals = allAnimales.filter((anim) => {
    if (anim.estado_actual !== 'activo') return false;
    if (Number(anim.id_lote_actual) === Number(selectedLote?.id_lote)) return false;

    const lotType = selectedLote?.tipo_lote;
    const normalizeText = (text) => {
      if (!text) return '';
      return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    };

    const gender = normalizeText(anim.sexo);
    const category = normalizeText(anim.categoria?.nombre_categoria);
    const purpose = normalizeText(anim.proposito?.nombre_proposito);

    // Sex constraint for production lots (Macho excluded)
    if (lotType === 'produccion' && gender === 'macho') {
      return false;
    }

    if (lotType === 'cria') {
      // Cria: category must be 'Toro Reproductor' or 'Vaca Parida'
      return category === 'toro reproductor' || category === 'vaca parida' || category.includes('toro reproductor') || category.includes('vaca parida');
    }
    if (lotType === 'produccion') {
      // Produccion: ONLY female and purpose 'Producción Lechera' or 'Doble Propósito'
      const isHembra = gender === 'hembra';
      if (!isHembra) return false;
      return purpose === 'produccion lechera' || purpose === 'doble proposito' || purpose.includes('produccion lechera') || purpose.includes('doble proposito');
    }
    if (lotType === 'engorde' || lotType === 'venta') {
      // Engorde / Venta: purpose 'Engorde / Carne' or 'Doble Propósito'
      return purpose === 'engorde / carne' || purpose === 'engorde/carne' || purpose === 'doble proposito' || 
             purpose.includes('engorde') || purpose.includes('carne') || purpose.includes('doble');
    }
    if (lotType === 'cuarentena') {
      // Cuarentena: all active available animals
      return true;
    }
    return true;
  });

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
              const animalCount = allAnimales.filter(a => Number(a.id_lote_actual) === Number(lote.id_lote)).length || lote.animales?.length || lote.animales_actuales?.length || lote.total_animales || 0;
              const capacity = lote.capacidad || 0;
              const percent = capacity > 0 ? Math.min(100, (animalCount / capacity) * 100) : 0;

              return (
                <div
                  key={lote.id_lote}
                  onClick={() => handleSelectLote(lote)}
                  className={`relative p-5 bg-surface-lowest border rounded-xl shadow-sm hover:shadow-md cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/20'
                      : 'border-outline-variant/30 hover:border-primary/40'
                  } ${lote.estado_lote === 'inactivo' ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="text-base font-bold text-on-surface">{lote.nombre_lote}</h4>
                      <p className="text-xs text-outline flex items-center gap-1 mt-0.5">
                        <span className="material-symbols-outlined text-sm">location_on</span>
                        {lote.ubicacion || 'Sin ubicación especificada'}
                      </p>
                    </div>
                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide border ${
                      lote.tipo_lote === 'cria' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                      lote.tipo_lote === 'engorde' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                      lote.tipo_lote === 'cuarentena' ? 'bg-red-100 text-red-800 border-red-200' :
                      lote.tipo_lote === 'venta' ? 'bg-purple-100 text-purple-800 border-purple-200' :
                      'bg-emerald-100 text-emerald-800 border-emerald-200'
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

                  <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-outline-variant/10 text-xs pointer-events-auto">
                    <button
                      onClick={(e) => openEditLote(lote, e)}
                      className="p-1 hover:bg-surface-container text-on-surface-variant hover:text-primary rounded transition-colors cursor-pointer"
                      title="Editar Lote"
                    >
                      <span className="material-symbols-outlined text-base">edit</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const animalCount = allAnimales.filter(a => Number(a.id_lote_actual) === Number(lote.id_lote)).length || lote.animales?.length || lote.animales_actuales?.length || lote.total_animales || 0;
                        if (animalCount > 0) {
                          setErrorMessage("No se puede eliminar el lote porque contiene animales asignados. Por favor desasígnalos o muévelos antes de continuar.");
                        } else {
                          setConfirmDeleteLote(lote);
                        }
                      }}
                      className="p-1 hover:bg-error-container text-on-surface-variant hover:text-error rounded transition-colors cursor-pointer"
                      title="Eliminar Lote"
                    >
                      <span className="material-symbols-outlined text-base">delete</span>
                    </button>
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
                      onClick={() => setConfirmRemoveAnimal(animal)}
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

      {/* Modal Confirmación de Remover Animal */}
      {confirmRemoveAnimal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-primary/20 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-surface-lowest border border-outline-variant/40 rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <header className="px-5 py-4 bg-error text-on-error flex items-center justify-between">
              <h3 className="text-headline-md font-bold text-white">Remover Animal del Lote</h3>
              <button
                onClick={() => setConfirmRemoveAnimal(null)}
                className="p-1 hover:bg-white/10 rounded-full text-white transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </header>
            <div className="p-6">
              <p className="text-sm text-on-surface mb-4">
                ¿Está seguro de remover al animal <strong>{confirmRemoveAnimal.arete ? `[${confirmRemoveAnimal.arete}]` : ''} {confirmRemoveAnimal.alias || 'Sin nombre'}</strong> del lote actual?
              </p>
              <p className="text-xs text-on-surface-variant bg-surface-low border border-outline-variant/30 rounded-lg p-3 leading-relaxed mb-6">
                El animal será liberado y quedará disponible para ser reasignado a otro lote operativo.
              </p>
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmRemoveAnimal(null)}
                  className="px-5 py-2.5 border border-outline-variant/80 text-on-surface text-label-md font-semibold rounded-lg hover:bg-surface-low transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={executeRemoveAnimal}
                  className="px-5 py-2.5 bg-error text-white text-label-md font-semibold rounded-lg hover:bg-error/90 transition-all shadow-md cursor-pointer"
                >
                  Confirmar Remover
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmación de Eliminar Lote */}
      {confirmDeleteLote && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-primary/20 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-surface-lowest border border-outline-variant/40 rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <header className="px-5 py-4 bg-error text-on-error flex items-center justify-between">
              <h3 className="text-headline-md font-bold text-white">Eliminar Lote</h3>
              <button
                onClick={() => setConfirmDeleteLote(null)}
                className="p-1 hover:bg-white/10 rounded-full text-white transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </header>
            <div className="p-6">
              <p className="text-sm text-on-surface mb-4">
                ¿Está seguro de eliminar el lote <strong>{confirmDeleteLote.nombre_lote}</strong>?
              </p>
              <p className="text-xs text-on-surface-variant bg-surface-low border border-outline-variant/30 rounded-lg p-3 leading-relaxed mb-6">
                Al eliminar este lote, se borrará definitivamente del sistema. Esta acción no se puede deshacer.
              </p>
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteLote(null)}
                  className="px-5 py-2.5 border border-outline-variant/80 text-on-surface text-label-md font-semibold rounded-lg hover:bg-surface-low transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={executeDeleteLote}
                  className="px-5 py-2.5 bg-error text-white text-label-md font-semibold rounded-lg hover:bg-error/90 transition-all shadow-md cursor-pointer"
                >
                  Eliminar Lote
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Éxito Personalizado */}
      {successMessage && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-primary/20 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm bg-surface-lowest border border-outline-variant/40 rounded-2xl shadow-xl p-6 text-center animate-scale-up">
            <span className="material-symbols-outlined text-emerald-600 text-5xl mb-3 block">check_circle</span>
            <h3 className="text-lg font-bold text-on-surface mb-2">Operación Exitosa</h3>
            <p className="text-sm text-on-surface-variant mb-6">{successMessage}</p>
            <button
              onClick={() => setSuccessMessage(null)}
              className="w-full px-4 py-2.5 bg-primary text-on-primary text-label-md font-semibold rounded-lg hover:bg-primary/95 transition-all shadow-md cursor-pointer"
            >
              Aceptar
            </button>
          </div>
        </div>
      )}

      {/* Modal Error Personalizado */}
      {errorMessage && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-primary/20 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm bg-surface-lowest border border-outline-variant/40 rounded-2xl shadow-xl p-6 text-center animate-scale-up">
            <span className="material-symbols-outlined text-error text-5xl mb-3 block">error</span>
            <h3 className="text-lg font-bold text-on-surface mb-2">Error Operacional</h3>
            <p className="text-sm text-on-surface-variant mb-6">{errorMessage}</p>
            <button
              onClick={() => setErrorMessage(null)}
              className="w-full px-4 py-2.5 bg-primary text-on-primary text-label-md font-semibold rounded-lg hover:bg-primary/95 transition-all shadow-md cursor-pointer"
            >
              Aceptar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
