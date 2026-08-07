import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';

export default function CrudTable({ endpoint, columns, formFields, title }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(endpoint);
      const data = res.data?.data ?? res.data ?? [];
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error de conexión');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  function getPrimaryKey(record) {
    if (record.id) return record.id;
    const pkField = Object.keys(record).find((k) => k.startsWith('id_'));
    return pkField ? record[pkField] : null;
  }

  function openCreate() {
    setEditing(null);
    setFormErrors({});
    const empty = {};
    formFields.forEach((f) => (empty[f.name] = f.default ?? ''));
    setFormData(empty);
    setShowModal(true);
  }

  function openEdit(record) {
    setEditing(record);
    setFormErrors({});
    const data = {};
    formFields.forEach((f) => (data[f.name] = record[f.name] ?? ''));
    setFormData(data);
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setFormErrors({});
    try {
      if (editing) {
        await api.put(`${endpoint}/${getPrimaryKey(editing)}`, formData);
      } else {
        await api.post(endpoint, formData);
      }
      setShowModal(false);
      fetchRecords();
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        setFormErrors(err.response.data.errors);
      } else {
        alert(err.response?.data?.message || 'Error al guardar');
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(record) {
    if (!confirm('¿Desactivar este registro?')) return;
    try {
      await api.delete(`${endpoint}/${getPrimaryKey(record)}`);
      fetchRecords();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al desactivar');
    }
  }

  async function handleReactivate(record) {
    if (!confirm('¿Reactivar este registro?')) return;
    try {
      const statusField = Object.keys(record).find((k) => k.startsWith('estado_'));
      if (statusField) {
        await api.put(`${endpoint}/${getPrimaryKey(record)}`, {
          [statusField]: 'activo'
        });
        fetchRecords();
      } else {
        alert('Este registro no tiene un campo de estado compatible.');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error al reactivar');
    }
  }

  async function handleDeactivate(record) {
    if (!confirm('¿Desactivar este registro?')) return;
    try {
      const statusField = Object.keys(record).find((k) => k.startsWith('estado_'));
      if (statusField) {
        await api.put(`${endpoint}/${getPrimaryKey(record)}`, {
          [statusField]: 'inactivo'
        });
        fetchRecords();
      } else {
        alert('Este registro no tiene un campo de estado compatible.');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error al desactivar');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-headline-md text-on-surface font-semibold">{title}</h3>
          <p className="text-caption text-on-surface-variant mt-1">{records.length} registro(s)</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary text-label-md font-semibold rounded-lg hover:bg-primary/90 shadow-md transition-all duration-200"
        >
          <span className="material-symbols-outlined text-lg">add_circle</span>
          Registrar
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-10 h-10 border-4 border-primary-fixed border-t-primary rounded-full animate-spin"></div>
          <p className="text-sm text-on-surface-variant mt-4">Consultando registros...</p>
        </div>
      ) : error ? (
        <div className="text-center py-12 bg-error-container/30 rounded-xl border border-error/20">
          <span className="material-symbols-outlined text-error text-4xl mb-3 block">cloud_off</span>
          <p className="text-sm font-medium text-on-error-container mb-1">Sin conexión al servidor</p>
          <p className="text-caption text-on-surface-variant mb-4">{error}</p>
          <button onClick={fetchRecords} className="px-4 py-2 text-sm font-medium text-error bg-error-container rounded-lg hover:bg-error-container/80 transition-colors">
            Reintentar
          </button>
        </div>
      ) : records.length === 0 ? (
        <div className="text-center py-16 bg-surface-container rounded-xl border border-outline-variant/30">
          <span className="material-symbols-outlined text-outline text-5xl mb-3 block">inbox</span>
          <p className="text-sm font-medium text-on-surface-variant mb-1">Sin registros</p>
          <p className="text-caption text-outline">Presione "Registrar" para agregar el primero</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-outline-variant/30 shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-surface-high border-b border-outline-variant/30">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="px-4 py-3.5 text-left text-label-md font-semibold text-on-surface-variant uppercase tracking-wider">
                    {col.label}
                  </th>
                ))}
                <th className="px-4 py-3.5 text-center text-label-md font-semibold text-on-surface-variant uppercase tracking-wider w-36">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {records.map((record, idx) => (
                <tr key={getPrimaryKey(record) || idx} className={`transition-colors hover:bg-surface-container/50 ${idx % 2 === 0 ? 'bg-surface-lowest' : 'bg-surface-low/50'}`}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-on-surface">
                      {col.render ? col.render(record[col.key], record) : (record[col.key] ?? '—')}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-center">
                    <div className="inline-flex gap-1">
                      <button onClick={() => openEdit(record)} className="p-1.5 rounded-lg text-secondary hover:bg-secondary-container/50 transition-colors" title="Editar">
                        <span className="material-symbols-outlined text-lg">edit</span>
                      </button>
                      {(() => {
                        const statusField = Object.keys(record).find((k) => k.startsWith('estado_'));
                        const isActive = statusField ? record[statusField] === 'activo' : true;
                        return isActive ? (
                          <button onClick={() => handleDeactivate(record)} className="p-1.5 rounded-lg text-error hover:bg-error-container/50 transition-colors" title="Desactivar">
                            <span className="material-symbols-outlined text-lg">block</span>
                          </button>
                        ) : (
                          <button onClick={() => handleReactivate(record)} className="p-1.5 rounded-lg text-secondary hover:bg-secondary-container/50 transition-colors" title="Reactivar">
                            <span className="material-symbols-outlined text-lg">check_circle</span>
                          </button>
                        );
                      })()}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
          <div className="relative bg-surface-lowest rounded-xl shadow-2xl w-full max-w-lg p-7 max-h-[90vh] overflow-y-auto border border-outline-variant/30">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-headline-md text-on-surface font-semibold">
                {editing ? 'Editar Registro' : 'Nuevo Registro'}
              </h4>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              {formFields.map((field) => (
                <div key={field.name}>
                  <label className="block text-label-md font-medium text-on-surface mb-2">
                    {field.label}
                    {field.required && <span className="text-error ml-0.5">*</span>}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      value={formData[field.name] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
                      required={field.required}
                    >
                      <option value="">— Seleccionar —</option>
                      {(field.options || []).map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type || 'text'}
                      value={formData[field.name] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="w-full px-4 py-2.5 bg-surface-container border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-outline"
                      required={field.required}
                      step={field.type === 'number' ? '0.01' : undefined}
                      placeholder={field.placeholder || ''}
                    />
                  )}
                  {formErrors[field.name] && (
                    <p className="mt-1 text-caption text-error">{formErrors[field.name][0]}</p>
                  )}
                </div>
              ))}
              <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/30">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-label-md font-medium text-on-surface bg-surface-container border border-outline-variant rounded-lg hover:bg-surface-high transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 text-label-md font-semibold text-on-primary bg-primary rounded-lg hover:bg-primary/90 disabled:opacity-50 shadow-md transition-all">
                  {saving ? 'Guardando...' : editing ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
