import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Animales() {
  const [animales, setAnimales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  // Catalogs
  const [especies, setEspecies] = useState([]);
  const [razas, setRazas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [propositos, setPropositos] = useState([]);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEspecie, setFilterEspecie] = useState('');
  const [filterRaza, setFilterRaza] = useState('');
  const [filterCategoria, setFilterCategoria] = useState('');
  const [filterSexo, setFilterSexo] = useState('');
  const [filterEstado, setFilterEstado] = useState('activo');
  const [filterProposito, setFilterProposito] = useState('');
  const [bajaAnimal, setBajaAnimal] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    arete: '',
    alias: '',
    id_especie: '',
    id_raza: '',
    id_proposito: '',
    id_categoria: '',
    sexo: 'hembra',
    fecha_nacimiento: '',
    peso_inicial: '',
    id_madre: '',
    id_padre: '',
  });

  useEffect(() => {
    fetchAnimales();
    fetchCatalogos();
  }, []);

  async function fetchAnimales() {
    setLoading(true);
    try {
      const res = await api.get('/animales');
      setAnimales(res.data?.data ?? res.data ?? []);
    } catch (err) {
      console.error(err);
      setAnimales([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchCatalogos() {
    try {
      const [espRes, razRes, catRes, propRes] = await Promise.all([
        api.get('/especies'),
        api.get('/razas'),
        api.get('/categorias-animales'),
        api.get('/propositos'),
      ]);
      setEspecies(espRes.data?.data ?? []);
      setRazas(razRes.data?.data ?? []);
      setCategorias(catRes.data?.data ?? []);
      setPropositos(propRes.data?.data ?? []);
    } catch (err) {
      console.error('Error fetching catalogs:', err);
    }
  }

  function openCreate() {
    setEditingAnimal(null);
    setFormData({
      arete: '',
      alias: '',
      id_especie: especies[0]?.id_especie?.toString() || '',
      id_raza: '',
      id_proposito: propositos[0]?.id_proposito?.toString() || '',
      id_categoria: '',
      sexo: 'hembra',
      fecha_nacimiento: new Date().toISOString().split('T')[0],
      peso_inicial: '',
      id_madre: '',
      id_padre: '',
    });
    setFormErrors({});
    setShowModal(true);
  }

  function openEdit(animal) {
    setEditingAnimal(animal);
    setFormData({
      arete: animal.arete || '',
      alias: animal.alias || '',
      id_especie: animal.id_especie?.toString() || '',
      id_raza: animal.id_raza?.toString() || '',
      id_proposito: animal.id_proposito?.toString() || '',
      id_categoria: animal.id_categoria?.toString() || '',
      sexo: animal.sexo || 'hembra',
      fecha_nacimiento: animal.fecha_nacimiento || '',
      peso_inicial: animal.peso_inicial?.toString() || '',
      id_madre: animal.id_madre?.toString() || '',
      id_padre: animal.id_padre?.toString() || '',
    });
    setFormErrors({});
    setShowModal(true);
  }

  function isFormInvalid() {
    if (!formData.arete || !formData.arete.trim()) return true;
    if (!formData.id_categoria) return true;
    if (!formData.peso_inicial || Number(formData.peso_inicial) <= 0) return true;

    if (!editingAnimal) {
      if (!formData.id_especie) return true;
      if (!formData.id_raza) return true;
      if (!formData.id_proposito) return true;
      if (!formData.sexo) return true;
      if (!formData.fecha_nacimiento) return true;
    }
    return false;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setFormErrors({});

    // Frontend validation
    const errors = {};
    if (!formData.arete || !formData.arete.trim()) {
      errors.arete = ['El arete es obligatorio.'];
    }
    if (!formData.id_categoria) {
      errors.id_categoria = ['La categoría es obligatoria.'];
    }
    if (!formData.peso_inicial || Number(formData.peso_inicial) <= 0) {
      errors.peso_inicial = ['El peso inicial debe ser mayor a 0.'];
    }

    if (!editingAnimal) {
      if (!formData.id_especie) {
        errors.id_especie = ['La especie es obligatoria.'];
      }
      if (!formData.id_raza) {
        errors.id_raza = ['La raza es obligatoria.'];
      }
      if (!formData.id_proposito) {
        errors.id_proposito = ['El propósito es obligatorio.'];
      }
      if (!formData.sexo) {
        errors.sexo = ['El sexo es obligatorio.'];
      }
      if (!formData.fecha_nacimiento) {
        errors.fecha_nacimiento = ['La fecha de nacimiento es obligatoria.'];
      }
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setSaving(false);
      return;
    }

    try {
      if (editingAnimal) {
        // DB Stored procedure only updates arete, alias, id_categoria, peso_inicial
        await api.put(`/animales/${editingAnimal.id_animal}`, {
          arete: formData.arete || null,
          alias: formData.alias || null,
          id_categoria: Number(formData.id_categoria),
          peso_inicial: Number(formData.peso_inicial),
        });
      } else {
        await api.post('/animales', {
          arete: formData.arete || null,
          alias: formData.alias || null,
          id_especie: Number(formData.id_especie),
          id_raza: Number(formData.id_raza),
          id_proposito: Number(formData.id_proposito),
          id_categoria: Number(formData.id_categoria),
          sexo: formData.sexo,
          fecha_nacimiento: formData.fecha_nacimiento,
          peso_inicial: Number(formData.peso_inicial),
          id_madre: formData.id_madre ? Number(formData.id_madre) : null,
          id_padre: formData.id_padre ? Number(formData.id_padre) : null,
        });
      }
      setShowModal(false);
      fetchAnimales();
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        setFormErrors(err.response.data.errors);
      } else {
        alert(err.response?.data?.message || 'Error al guardar el animal');
      }
    } finally {
      setSaving(false);
    }
  }

  function updateField(name, value) {
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // Auto-adjust categories or breeds if species changes
      if (name === 'id_especie') {
        updated.id_raza = '';
        updated.id_categoria = '';
      }

      // Gender-purpose constraint validation
      if (name === 'sexo' && value === 'macho') {
        const selectedPurpose = propositos.find(p => p.id_proposito.toString() === updated.id_proposito);
        if (selectedPurpose && (
          selectedPurpose.nombre_proposito.toLowerCase().includes('leche') ||
          selectedPurpose.nombre_proposito.toLowerCase().includes('lechero')
        )) {
          updated.id_proposito = ''; // reset purpose
        }
      }
      return updated;
    });
  }

  // Filtered breeds based on selected species (for form)
  const availableRazas = razas.filter(
    (r) => r.id_especie.toString() === formData.id_especie
  );

  // Filtered categories based on selected species (for form)
  const availableCategorias = categorias.filter(
    (c) => c.id_especie.toString() === formData.id_especie
  );

  // Lists for mother/father selector (filtering by sex and state active)
  const potentialMadres = animales.filter(
    (a) => a.sexo === 'hembra' && a.estado_actual === 'activo' && a.id_animal !== editingAnimal?.id_animal
  );
  const potentialPadres = animales.filter(
    (a) => a.sexo === 'macho' && a.estado_actual === 'activo' && a.id_animal !== editingAnimal?.id_animal
  );

  // Apply filters to list
  const filteredAnimales = animales.filter((a) => {
    const matchesSearch =
      a.arete?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.alias?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesEspecie = filterEspecie ? a.id_especie.toString() === filterEspecie : true;
    const matchesRaza = filterRaza ? a.id_raza.toString() === filterRaza : true;
    const matchesCategoria = filterCategoria ? a.id_categoria.toString() === filterCategoria : true;
    const matchesSexo = filterSexo ? a.sexo === filterSexo : true;
    const matchesEstado = filterEstado ? a.estado_actual === filterEstado : true;
    const matchesProposito = filterProposito ? a.id_proposito?.toString() === filterProposito : true;

    return matchesSearch && matchesEspecie && matchesRaza && matchesCategoria && matchesSexo && matchesEstado && matchesProposito;
  });

  return (
    <div>
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-headline-lg text-on-surface tracking-tight">Hato y Animales</h2>
          <p className="text-body-lg text-on-surface-variant mt-1">
            Registro central del ganado, genealogía familiar, pesos y estados de semovientes.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary text-label-md font-semibold rounded-lg hover:bg-primary/90 shadow-md transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg">add_circle</span>
          Registrar Animal
        </button>
      </header>

      {/* Filters Section */}
      <section className="bg-surface-lowest border border-outline-variant/30 rounded-xl p-5 mb-6 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Buscar</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg">search</span>
              <input
                type="text"
                placeholder="Arete o alias..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/50 rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Especie</label>
            <select
              value={filterEspecie}
              onChange={(e) => {
                setFilterEspecie(e.target.value);
                setFilterRaza('');
                setFilterCategoria('');
              }}
              className="w-full bg-surface-container border border-outline-variant/50 rounded-lg p-2 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
            >
              <option value="">Todas</option>
              {especies.map((e) => (
                <option key={e.id_especie} value={e.id_especie}>{e.nombre_especie}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Raza</label>
            <select
              value={filterRaza}
              onChange={(e) => setFilterRaza(e.target.value)}
              className="w-full bg-surface-container border border-outline-variant/50 rounded-lg p-2 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
            >
              <option value="">Todas</option>
              {razas
                .filter((r) => (filterEspecie ? r.id_especie.toString() === filterEspecie : true))
                .map((r) => (
                  <option key={r.id_raza} value={r.id_raza}>{r.nombre_raza}</option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Sexo</label>
            <select
              value={filterSexo}
              onChange={(e) => setFilterSexo(e.target.value)}
              className="w-full bg-surface-container border border-outline-variant/50 rounded-lg p-2 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
            >
              <option value="">Todos</option>
              <option value="macho">Macho</option>
              <option value="hembra">Hembra</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Estado</label>
            <select
              value={filterEstado}
              onChange={(e) => setFilterEstado(e.target.value)}
              className="w-full bg-surface-container border border-outline-variant/50 rounded-lg p-2 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
            >
              <option value="">Todos</option>
              <option value="activo">Activo</option>
              <option value="vendido">Vendido</option>
              <option value="baja">De Baja</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Propósito</label>
            <select
              value={filterProposito}
              onChange={(e) => setFilterProposito(e.target.value)}
              className="w-full bg-surface-container border border-outline-variant/50 rounded-lg p-2 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
            >
              <option value="">Todos</option>
              {propositos.map((p) => (
                <option key={p.id_proposito} value={p.id_proposito}>{p.nombre_proposito}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-surface-lowest border border-outline-variant/30 rounded-xl">
          <div className="w-12 h-12 border-4 border-primary-fixed border-t-primary rounded-full animate-spin"></div>
          <p className="text-sm text-on-surface-variant mt-4 font-medium">Cargando animales del hato...</p>
        </div>
      ) : filteredAnimales.length === 0 ? (
        <div className="text-center py-20 bg-surface-lowest border border-outline-variant/30 rounded-xl">
          <span className="material-symbols-outlined text-outline text-6xl mb-4 block">pets</span>
          <p className="text-lg font-bold text-on-surface mb-1">No se encontraron animales</p>
          <p className="text-sm text-on-surface-variant">Prueba ajustando los filtros o registra un nuevo animal.</p>
        </div>
      ) : (
        <div className="bg-surface-lowest border border-outline-variant/30 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/30 bg-surface-low/50">
                  <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">Arete / Identificador</th>
                  <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">Alias / Nombre</th>
                  <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">Especie & Raza</th>
                  <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">Categoría</th>
                  <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">Sexo</th>
                  <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">Peso Inicial</th>
                  <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {filteredAnimales.map((animal) => (
                  <tr key={animal.id_animal} className="hover:bg-surface-low/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary-container text-on-primary-container text-xs font-bold shadow-sm">
                        <span className="material-symbols-outlined text-xs">tag</span>
                        {animal.arete || 'S/N'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-on-surface">
                      {animal.alias || <span className="text-outline italic">Sin nombre</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-on-surface-variant">
                      <div>{animal.especie?.nombre_especie || <span className="text-outline">Cargando...</span>}</div>
                      <div className="text-xs text-outline">{animal.raza?.nombre_raza}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-on-surface-variant">
                      {animal.categoria?.nombre_categoria || <span className="text-outline">Sin categoría</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-on-surface">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        animal.sexo === 'macho' ? 'text-blue-700' : 'text-pink-700'
                      }`}>
                        <span className="material-symbols-outlined text-sm">
                          {animal.sexo === 'macho' ? 'male' : 'female'}
                        </span>
                        {animal.sexo === 'macho' ? 'Macho' : 'Hembra'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-on-surface">
                      <span className="font-mono">{animal.peso_inicial} kg</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${
                        animal.estado_actual === 'activo'
                          ? 'bg-emerald-100 text-emerald-800'
                          : animal.estado_actual === 'vendido'
                          ? 'bg-blue-100 text-blue-800'
                          : animal.estado_actual === 'muerto'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {animal.estado_actual === 'activo' ? 'Activo' :
                         animal.estado_actual === 'vendido' ? 'Vendido' :
                         animal.estado_actual === 'muerto' ? 'Muerto' : 'De Baja'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => openEdit(animal)}
                          className="p-1.5 hover:bg-surface-container rounded-md text-on-surface-variant hover:text-primary transition-all cursor-pointer"
                          title="Editar"
                        >
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </button>
                        {animal.estado_actual === 'activo' && (
                          <button
                            onClick={() => setBajaAnimal(animal)}
                            className="p-1.5 hover:bg-error-container rounded-md text-on-surface-variant hover:text-error transition-all cursor-pointer"
                            title="Dar de Baja"
                          >
                            <span className="material-symbols-outlined text-lg">no_accounts</span>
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

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-primary/20 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-2xl bg-surface-lowest border border-outline-variant/40 rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <header className="px-6 py-4 bg-primary text-on-primary flex items-center justify-between">
              <h3 className="text-headline-md font-bold">
                {editingAnimal ? `Editar Animal: ${editingAnimal.arete || editingAnimal.alias}` : 'Registrar Nuevo Semoviente'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-white/10 rounded-full text-on-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </header>

            <form onSubmit={handleSubmit} className="p-6">
              {Object.keys(formErrors).length > 0 && (
                <div className="bg-error-container border border-error/30 rounded-lg p-4 mb-6 text-xs text-on-error-container flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-error">warning</span>
                  <span>Por favor complete todos los campos obligatorios del formulario.</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                {/* Arete */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Arete / Identificador *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. AR-204"
                    value={formData.arete}
                    onChange={(e) => updateField('arete', e.target.value)}
                    className={`w-full bg-surface-container border ${
                      formErrors.arete ? 'border-error' : 'border-outline-variant/60'
                    } rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface`}
                  />
                  {formErrors.arete && (
                    <p className="text-xs text-error mt-1.5 font-medium">{formErrors.arete[0]}</p>
                  )}
                </div>

                {/* Alias */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Alias / Nombre</label>
                  <input
                    type="text"
                    placeholder="Ej. Campanita"
                    value={formData.alias}
                    onChange={(e) => updateField('alias', e.target.value)}
                    className={`w-full bg-surface-container border ${
                      formErrors.alias ? 'border-error' : 'border-outline-variant/60'
                    } rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface`}
                  />
                  {formErrors.alias && (
                    <p className="text-xs text-error mt-1.5 font-medium">{formErrors.alias[0]}</p>
                  )}
                </div>

                {/* Especie - Immutable on Edit */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Especie *</label>
                  <select
                    required
                    value={formData.id_especie}
                    onChange={(e) => updateField('id_especie', e.target.value)}
                    disabled={!!editingAnimal}
                    className={`w-full bg-surface-container border ${
                      formErrors.id_especie ? 'border-error' : 'border-outline-variant/60'
                    } rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface disabled:opacity-60`}
                  >
                    <option value="">Seleccione Especie</option>
                    {especies.map((e) => (
                      <option key={e.id_especie} value={e.id_especie}>{e.nombre_especie}</option>
                    ))}
                  </select>
                  {formErrors.id_especie && (
                    <p className="text-xs text-error mt-1.5 font-medium">{formErrors.id_especie[0]}</p>
                  )}
                </div>

                {/* Raza - Immutable on Edit */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Raza *</label>
                  <select
                    required
                    value={formData.id_raza}
                    onChange={(e) => updateField('id_raza', e.target.value)}
                    disabled={!!editingAnimal || !formData.id_especie}
                    className={`w-full bg-surface-container border ${
                      formErrors.id_raza ? 'border-error' : 'border-outline-variant/60'
                    } rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface disabled:opacity-60`}
                  >
                    <option value="">Seleccione Raza</option>
                    {availableRazas.map((r) => (
                      <option key={r.id_raza} value={r.id_raza}>{r.nombre_raza}</option>
                    ))}
                  </select>
                  {formErrors.id_raza && (
                    <p className="text-xs text-error mt-1.5 font-medium">{formErrors.id_raza[0]}</p>
                  )}
                </div>

                {/* Categoría */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Categoría *</label>
                  <select
                    required
                    value={formData.id_categoria}
                    onChange={(e) => updateField('id_categoria', e.target.value)}
                    disabled={!formData.id_especie}
                    className={`w-full bg-surface-container border ${
                      formErrors.id_categoria ? 'border-error' : 'border-outline-variant/60'
                    } rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface disabled:opacity-60`}
                  >
                    <option value="">Seleccione Categoría</option>
                    {availableCategorias.map((c) => (
                      <option key={c.id_categoria} value={c.id_categoria}>{c.nombre_categoria}</option>
                    ))}
                  </select>
                  {formErrors.id_categoria && (
                    <p className="text-xs text-error mt-1.5 font-medium">{formErrors.id_categoria[0]}</p>
                  )}
                </div>

                {/* Propósito - Immutable on Edit */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Propósito Productivo *</label>
                  <select
                    required
                    value={formData.id_proposito}
                    onChange={(e) => updateField('id_proposito', e.target.value)}
                    disabled={!!editingAnimal}
                    className={`w-full bg-surface-container border ${
                      formErrors.id_proposito ? 'border-error' : 'border-outline-variant/60'
                    } rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface disabled:opacity-60`}
                  >
                    <option value="">Seleccione Propósito</option>
                    {propositos.map((p) => {
                      const isLechero = p.nombre_proposito.toLowerCase().includes('leche') || p.nombre_proposito.toLowerCase().includes('lechero');
                      if (formData.sexo === 'macho' && isLechero) return null;
                      return (
                        <option key={p.id_proposito} value={p.id_proposito}>{p.nombre_proposito}</option>
                      );
                    })}
                  </select>
                  {formErrors.id_proposito && (
                    <p className="text-xs text-error mt-1.5 font-medium">{formErrors.id_proposito[0]}</p>
                  )}
                </div>

                {/* Sexo - Immutable on Edit */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Sexo *</label>
                  <select
                    required
                    value={formData.sexo}
                    onChange={(e) => updateField('sexo', e.target.value)}
                    disabled={!!editingAnimal}
                    className={`w-full bg-surface-container border ${
                      formErrors.sexo ? 'border-error' : 'border-outline-variant/60'
                    } rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface disabled:opacity-60`}
                  >
                    <option value="hembra">Hembra</option>
                    <option value="macho">Macho</option>
                  </select>
                  {formErrors.sexo && (
                    <p className="text-xs text-error mt-1.5 font-medium">{formErrors.sexo[0]}</p>
                  )}
                </div>

                {/* Peso Inicial */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Peso Inicial (kg) *</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    placeholder="Ej. 135.50"
                    value={formData.peso_inicial}
                    onChange={(e) => updateField('peso_inicial', e.target.value)}
                    className={`w-full bg-surface-container border ${
                      formErrors.peso_inicial ? 'border-error' : 'border-outline-variant/60'
                    } rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface`}
                  />
                  {formErrors.peso_inicial && (
                    <p className="text-xs text-error mt-1.5 font-medium">{formErrors.peso_inicial[0]}</p>
                  )}
                </div>

                {/* Fecha Nacimiento - Immutable on Edit */}
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Fecha de Nacimiento *</label>
                  <input
                    type="date"
                    required
                    value={formData.fecha_nacimiento}
                    onChange={(e) => updateField('fecha_nacimiento', e.target.value)}
                    disabled={!!editingAnimal}
                    className={`w-full bg-surface-container border ${
                      formErrors.fecha_nacimiento ? 'border-error' : 'border-outline-variant/60'
                    } rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface disabled:opacity-60`}
                  />
                  {formErrors.fecha_nacimiento && (
                    <p className="text-xs text-error mt-1.5 font-medium">{formErrors.fecha_nacimiento[0]}</p>
                  )}
                </div>

                {/* Genealogía: Madre/Padre - Hidden or Immutable on Edit */}
                {!editingAnimal && (
                  <>
                    {/* Madre */}
                    <div>
                      <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Madre (Hembra)</label>
                      <select
                        value={formData.id_madre}
                        onChange={(e) => updateField('id_madre', e.target.value)}
                        className="w-full bg-surface-container border border-outline-variant/60 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                      >
                        <option value="">Ninguna</option>
                        {potentialMadres.map((m) => (
                          <option key={m.id_animal} value={m.id_animal}>
                            {m.arete ? `${m.arete} — ` : ''}{m.alias || `Semoviente #${m.id_animal}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Padre */}
                    <div>
                      <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">Padre (Macho)</label>
                      <select
                        value={formData.id_padre}
                        onChange={(e) => updateField('id_padre', e.target.value)}
                        className="w-full bg-surface-container border border-outline-variant/60 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary transition-all text-on-surface"
                      >
                        <option value="">Ninguno</option>
                        {potentialPadres.map((p) => (
                          <option key={p.id_animal} value={p.id_animal}>
                            {p.arete ? `${p.arete} — ` : ''}{p.alias || `Semoviente #${p.id_animal}`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
              </div>

              {editingAnimal && (
                <div className="bg-surface-low border border-outline-variant/30 rounded-lg p-4 mb-6 text-xs text-on-surface-variant leading-relaxed">
                  <span className="material-symbols-outlined text-sm align-middle mr-1.5 text-primary">info</span>
                  Por integridad histórica del animal, los parámetros como especie, raza, sexo, progenitores y fecha de nacimiento son inmutables una vez registrados.
                </div>
              )}

              <footer className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/30">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  className="px-5 py-2.5 border border-outline-variant/80 text-on-surface text-label-md font-semibold rounded-lg hover:bg-surface-low transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || isFormInvalid()}
                  className="px-5 py-2.5 bg-primary text-on-primary text-label-md font-semibold rounded-lg hover:bg-primary/95 transition-all shadow-md cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {saving && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
                  {editingAnimal ? 'Guardar Cambios' : 'Registrar'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Modal Personalizado de Dar de Baja */}
      {bajaAnimal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-primary/20 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-surface-lowest border border-outline-variant/40 rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <header className="px-5 py-4 bg-error text-on-error flex items-center justify-between">
              <h3 className="text-headline-md font-bold text-white">Confirmar Dar de Baja</h3>
              <button
                onClick={() => setBajaAnimal(null)}
                className="p-1 hover:bg-white/10 rounded-full text-white transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </header>

            <div className="p-6">
              <p className="text-sm text-on-surface mb-4">
                ¿Está seguro de que desea dar de baja al animal <strong>{bajaAnimal.arete ? `[${bajaAnimal.arete}]` : ''} {bajaAnimal.alias || 'Sin nombre'}</strong> del hato?
              </p>
              
              <div className="bg-surface-low border border-outline-variant/30 rounded-lg p-4 mb-6 text-xs text-on-surface-variant leading-relaxed">
                <span className="material-symbols-outlined text-sm align-middle mr-1.5 text-error">warning</span>
                El estado del animal cambiará permanentemente a <strong>"De Baja"</strong> (baja). Esta acción no se puede revertir.
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setBajaAnimal(null)}
                  className="px-5 py-2.5 border border-outline-variant/80 text-on-surface text-label-md font-semibold rounded-lg hover:bg-surface-low transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await api.delete(`/animales/${bajaAnimal.id_animal}`);
                      setBajaAnimal(null);
                      fetchAnimales();
                    } catch (err) {
                      alert(err.response?.data?.message || 'Error al dar de baja');
                    }
                  }}
                  className="px-5 py-2.5 bg-error text-white text-label-md font-semibold rounded-lg hover:bg-error/90 transition-all shadow-md cursor-pointer inline-flex items-center gap-2"
                >
                  Confirmar Dar de Baja
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
