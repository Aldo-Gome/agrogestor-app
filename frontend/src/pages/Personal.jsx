import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Personal() {
  const [empleados, setEmpleados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [cargos, setCargos] = useState([]);
  const [roles, setRoles] = useState([]);

  const [formData, setFormData] = useState({
    nombres: '', apellidos: '', dni: '', telefono: '', direccion: '',
    fecha_nacimiento: '', fecha_ingreso: '', id_cargo: '',
    tipo_contrato: '', salario_pactado: '', fecha_inicio: '', fecha_fin: '',
    username: '', password: '', id_rol: '',
  });

  useEffect(() => {
    fetchEmpleados();
    fetchCatalogos();
  }, []);

  async function fetchEmpleados() {
    setLoading(true);
    try {
      const res = await api.get('/empleados');
      setEmpleados(res.data?.data ?? res.data ?? []);
    } catch {
      setEmpleados([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchCatalogos() {
    try {
      const [cargosRes, rolesRes] = await Promise.all([
        api.get('/cargos'),
        api.get('/roles'),
      ]);
      setCargos(cargosRes.data?.data ?? []);
      setRoles(rolesRes.data?.data ?? []);
    } catch { /* silent */ }
  }

  function openCreate() {
    setFormData({
      nombres: '', apellidos: '', dni: '', telefono: '', direccion: '',
      fecha_nacimiento: '', fecha_ingreso: '', id_cargo: '',
      tipo_contrato: '', salario_pactado: '', fecha_inicio: '', fecha_fin: '',
      username: '', password: '', id_rol: '',
    });
    setFormErrors({});
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setFormErrors({});

    try {
      const empleadoRes = await api.post('/empleados', {
        nombres: formData.nombres,
        apellidos: formData.apellidos,
        dni: formData.dni,
        telefono: formData.telefono || null,
        direccion: formData.direccion || null,
        fecha_nacimiento: formData.fecha_nacimiento || null,
        fecha_ingreso: formData.fecha_ingreso,
        id_cargo: Number(formData.id_cargo),
      });

      const empleado = empleadoRes.data?.data ?? empleadoRes.data;
      const idEmpleado = empleado.id_empleado || empleado.id;

      if (formData.tipo_contrato && formData.salario_pactado && formData.fecha_inicio) {
        await api.post('/contratos-empleados', {
          id_empleado: idEmpleado,
          tipo_contrato: formData.tipo_contrato,
          salario_pactado: Number(formData.salario_pactado),
          fecha_inicio: formData.fecha_inicio,
          fecha_fin: formData.fecha_fin || null,
        });
      }

      if (formData.username && formData.password && formData.id_rol) {
        await api.post('/usuarios', {
          id_empleado: idEmpleado,
          username: formData.username,
          password_hash: formData.password,
          id_rol: Number(formData.id_rol),
        });
      }

      setShowModal(false);
      fetchEmpleados();
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        setFormErrors(err.response.data.errors);
      } else {
        alert(err.response?.data?.message || 'Error al registrar');
      }
    } finally {
      setSaving(false);
    }
  }

  function updateField(name, value) {
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  return (
    <div>
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-headline-lg text-on-surface tracking-tight">Contratos y Personal</h2>
          <p className="text-body-lg text-on-surface-variant mt-1">
            Gestión unificada de trabajadores, contratos laborales y credenciales de acceso.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary text-label-md font-semibold rounded-lg hover:bg-primary/90 shadow-md transition-all"
        >
          <span className="material-symbols-outlined text-lg">person_add</span>
          Nuevo Trabajador
        </button>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-10 h-10 border-4 border-primary-fixed border-t-primary rounded-full animate-spin"></div>
          <p className="text-sm text-on-surface-variant mt-4">Cargando personal...</p>
        </div>
      ) : empleados.length === 0 ? (
        <div className="text-center py-16 bg-surface-container rounded-xl border border-outline-variant/30">
          <span className="material-symbols-outlined text-outline text-5xl mb-3 block">groups</span>
          <p className="text-sm font-medium text-on-surface-variant mb-1">Sin personal registrado</p>
          <p className="text-caption text-outline">Registre al primer trabajador de la finca</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {empleados.map((emp) => (
            <div key={emp.id_empleado} className="bg-surface-lowest rounded-xl border border-outline-variant/30 p-5 shadow-sm hover:shadow-md hover:border-primary/30 transition-all">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0">
                  <span className="text-on-primary-container font-bold text-sm">
                    {emp.nombres?.[0]}{emp.apellidos?.[0]}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-on-surface truncate">{emp.nombres} {emp.apellidos}</h4>
                  <p className="text-caption text-on-surface-variant mt-0.5">DNI: {emp.dni}</p>
                </div>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-caption font-medium ${
                  emp.estado_empleado === 'activo' ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-highest text-on-surface-variant'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${emp.estado_empleado === 'activo' ? 'bg-secondary' : 'bg-outline'}`}></span>
                  {emp.estado_empleado === 'activo' ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <div className="mt-4 pt-3 border-t border-outline-variant/20 grid grid-cols-2 gap-2 text-caption text-on-surface-variant">
                <div>
                  <span className="block text-outline">Cargo</span>
                  <span className="text-on-surface font-medium">{emp.cargo?.nombre_cargo || `ID: ${emp.id_cargo}`}</span>
                </div>
                <div>
                  <span className="block text-outline">Ingreso</span>
                  <span className="text-on-surface font-medium">{emp.fecha_ingreso}</span>
                </div>
                {emp.telefono && (
                  <div className="col-span-2">
                    <span className="block text-outline">Teléfono</span>
                    <span className="text-on-surface font-medium">{emp.telefono}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
          <div className="relative bg-surface-lowest rounded-xl shadow-2xl w-full max-w-2xl p-7 max-h-[90vh] overflow-y-auto border border-outline-variant/30">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-headline-md text-on-surface font-semibold">Registrar Nuevo Trabajador</h4>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <section>
                <h5 className="text-label-md font-bold text-primary uppercase tracking-wider mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">badge</span>
                  Datos del Trabajador
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="Nombres" name="nombres" value={formData.nombres} onChange={updateField} required errors={formErrors} placeholder="Nombres completos" />
                  <FormField label="Apellidos" name="apellidos" value={formData.apellidos} onChange={updateField} required errors={formErrors} placeholder="Apellidos completos" />
                  <FormField label="No. Identidad (DNI)" name="dni" value={formData.dni} onChange={updateField} required errors={formErrors} placeholder="0801-1990-00000" />
                  <FormField label="Teléfono" name="telefono" value={formData.telefono} onChange={updateField} errors={formErrors} placeholder="9999-9999" />
                  <FormField label="Fecha de Nacimiento" name="fecha_nacimiento" type="date" value={formData.fecha_nacimiento} onChange={updateField} errors={formErrors} />
                  <FormField label="Fecha de Ingreso" name="fecha_ingreso" type="date" value={formData.fecha_ingreso} onChange={updateField} required errors={formErrors} />
                  <div className="md:col-span-2">
                    <FormField label="Dirección" name="direccion" value={formData.direccion} onChange={updateField} errors={formErrors} placeholder="Dirección del trabajador" />
                  </div>
                  <div>
                    <label className="block text-label-md font-medium text-on-surface mb-2">Cargo <span className="text-error">*</span></label>
                    <select value={formData.id_cargo} onChange={(e) => updateField('id_cargo', e.target.value)} required className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all">
                      <option value="">— Seleccionar cargo —</option>
                      {cargos.map((c) => <option key={c.id_cargo} value={c.id_cargo}>{c.nombre_cargo}</option>)}
                    </select>
                    {formErrors.id_cargo && <p className="mt-1 text-caption text-error">{formErrors.id_cargo[0]}</p>}
                  </div>
                </div>
              </section>

              <section className="pt-4 border-t border-outline-variant/30">
                <h5 className="text-label-md font-bold text-primary uppercase tracking-wider mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">description</span>
                  Contrato Laboral
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-label-md font-medium text-on-surface mb-2">Tipo de Contrato</label>
                    <select value={formData.tipo_contrato} onChange={(e) => updateField('tipo_contrato', e.target.value)} className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all">
                      <option value="">— Sin contrato —</option>
                      <option value="indefinido">Indefinido</option>
                      <option value="temporal">Temporal</option>
                      <option value="por_obra">Por obra / Jornalero</option>
                    </select>
                  </div>
                  <FormField label="Salario Pactado (L)" name="salario_pactado" type="number" value={formData.salario_pactado} onChange={updateField} errors={formErrors} placeholder="0.00" />
                  <FormField label="Fecha Inicio Contrato" name="fecha_inicio" type="date" value={formData.fecha_inicio} onChange={updateField} errors={formErrors} />
                  <FormField label="Fecha Fin (si aplica)" name="fecha_fin" type="date" value={formData.fecha_fin} onChange={updateField} errors={formErrors} />
                </div>
              </section>

              <section className="pt-4 border-t border-outline-variant/30">
                <h5 className="text-label-md font-bold text-primary uppercase tracking-wider mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">key</span>
                  Credenciales de Acceso
                </h5>
                <p className="text-caption text-on-surface-variant mb-4">Opcional: asigne usuario y contraseña para acceder al sistema.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField label="Usuario" name="username" value={formData.username} onChange={updateField} errors={formErrors} placeholder="nombre.usuario" />
                  <FormField label="Contraseña" name="password" type="password" value={formData.password} onChange={updateField} errors={formErrors} placeholder="••••••••" />
                  <div>
                    <label className="block text-label-md font-medium text-on-surface mb-2">Rol</label>
                    <select value={formData.id_rol} onChange={(e) => updateField('id_rol', e.target.value)} className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all">
                      <option value="">— Sin acceso —</option>
                      {roles.map((r) => <option key={r.id_rol} value={r.id_rol}>{r.nombre_rol}</option>)}
                    </select>
                  </div>
                </div>
              </section>

              <div className="flex justify-end gap-3 pt-5 border-t border-outline-variant/30">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-label-md font-medium text-on-surface bg-surface-container border border-outline-variant rounded-lg hover:bg-surface-high transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={saving} className="px-6 py-2.5 text-label-md font-semibold text-on-primary bg-primary rounded-lg hover:bg-primary/90 disabled:opacity-50 shadow-md transition-all">
                  {saving ? 'Registrando...' : 'Registrar Trabajador'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function FormField({ label, name, type = 'text', value, onChange, required, errors = {}, placeholder }) {
  return (
    <div>
      <label className="block text-label-md font-medium text-on-surface mb-2">
        {label}
        {required && <span className="text-error ml-0.5">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        required={required}
        placeholder={placeholder}
        step={type === 'number' ? '0.01' : undefined}
        className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-outline"
      />
      {errors[name] && <p className="mt-1 text-caption text-error">{errors[name][0]}</p>}
    </div>
  );
}
