import { useState } from 'react';
import CrudTable from '../components/CrudTable';

const tabs = [
  {
    id: 'especies',
    label: 'Especies',
    endpoint: '/especies',
    title: 'Especies Ganaderas',
    columns: [
      { key: 'id_especie', label: 'Código' },
      { key: 'nombre_especie', label: 'Especie' },
      { key: 'estado_especie', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_especie', label: 'Nombre de la Especie', required: true, placeholder: 'Ej: Bovino, Equino, Porcino' },
    ],
  },
  {
    id: 'razas',
    label: 'Razas',
    endpoint: '/razas',
    title: 'Razas por Especie',
    columns: [
      { key: 'id_raza', label: 'Código' },
      { key: 'nombre_raza', label: 'Raza' },
      { key: 'id_especie', label: 'Especie (ID)' },
      { key: 'estado_raza', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_raza', label: 'Nombre de la Raza', required: true, placeholder: 'Ej: Brahman, Holstein, Angus' },
      { name: 'id_especie', label: 'Especie (ID)', type: 'number', required: true },
    ],
  },
  {
    id: 'categorias-animales',
    label: 'Categorías',
    endpoint: '/categorias-animales',
    title: 'Categorías de Ganado',
    columns: [
      { key: 'id_categoria', label: 'Código' },
      { key: 'nombre_categoria', label: 'Categoría' },
      { key: 'edad_min_meses', label: 'Edad Mín.' },
      { key: 'edad_max_meses', label: 'Edad Máx.' },
      { key: 'sexo_aplicable', label: 'Sexo', render: (v) => <SexoBadge value={v} /> },
      { key: 'estado_categoria', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_categoria', label: 'Nombre de la Categoría', required: true, placeholder: 'Ej: Ternero, Novilla, Vaca adulta' },
      { name: 'id_especie', label: 'Especie (ID)', type: 'number', required: true },
      { name: 'edad_min_meses', label: 'Edad Mínima (meses)', type: 'number', required: true, default: '0' },
      { name: 'edad_max_meses', label: 'Edad Máxima (meses)', type: 'number', required: false },
      { name: 'sexo_aplicable', label: 'Sexo Aplicable', type: 'select', required: true, options: [
        { value: 'macho', label: 'Macho' }, { value: 'hembra', label: 'Hembra' }, { value: 'ambos', label: 'Ambos' },
      ]},
    ],
  },
  {
    id: 'propositos',
    label: 'Propósitos',
    endpoint: '/propositos',
    title: 'Propósito Productivo',
    columns: [
      { key: 'id_proposito', label: 'Código' },
      { key: 'nombre_proposito', label: 'Propósito' },
      { key: 'estado_proposito', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_proposito', label: 'Nombre del Propósito', required: true, placeholder: 'Ej: Lechería, Engorde, Doble propósito' },
    ],
  },
  {
    id: 'lotes',
    label: 'Potreros / Lotes',
    endpoint: '/lotes',
    title: 'Potreros y Lotes Operativos',
    columns: [
      { key: 'id_lote', label: 'Código' },
      { key: 'nombre_lote', label: 'Nombre' },
      { key: 'ubicacion', label: 'Ubicación' },
      { key: 'capacidad', label: 'Capacidad', render: (v) => v ? `${v} cab.` : '—' },
      { key: 'tipo_lote', label: 'Tipo', render: (v) => <TipoBadge value={v} /> },
      { key: 'estado_lote', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_lote', label: 'Nombre del Potrero', required: true, placeholder: 'Ej: Potrero Norte, Corral de Engorde' },
      { name: 'ubicacion', label: 'Ubicación', required: false, placeholder: 'Ej: Sector norte' },
      { name: 'capacidad', label: 'Capacidad (cabezas)', type: 'number', required: false },
      { name: 'tipo_lote', label: 'Tipo', type: 'select', required: true, options: [
        { value: 'produccion', label: 'Producción' }, { value: 'engorde', label: 'Engorde' }, { value: 'cria', label: 'Cría' }, { value: 'cuarentena', label: 'Cuarentena' }, { value: 'venta', label: 'Venta' },
      ]},
    ],
  },
  {
    id: 'cargos',
    label: 'Cargos',
    endpoint: '/cargos',
    title: 'Cargos del Personal',
    columns: [
      { key: 'id_cargo', label: 'Código' },
      { key: 'nombre_cargo', label: 'Cargo' },
      { key: 'salario_base', label: 'Salario Base', render: (v) => `L ${Number(v || 0).toLocaleString('es-HN', { minimumFractionDigits: 2 })}` },
      { key: 'estado_cargo', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_cargo', label: 'Nombre del Cargo', required: true, placeholder: 'Ej: Capataz, Ordeñador' },
      { name: 'salario_base', label: 'Salario Base (L)', type: 'number', required: true, default: '0.00' },
    ],
  },
  {
    id: 'roles',
    label: 'Roles',
    endpoint: '/roles',
    title: 'Roles del Sistema',
    columns: [
      { key: 'id_rol', label: 'Código' },
      { key: 'nombre_rol', label: 'Rol' },
      { key: 'descripcion_rol', label: 'Descripción' },
      { key: 'estado_rol', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_rol', label: 'Nombre del Rol', required: true, placeholder: 'Ej: Administrador, Supervisor' },
      { name: 'descripcion_rol', label: 'Descripción', required: false },
    ],
  },
  {
    id: 'categorias-insumos',
    label: 'Cat. Insumos',
    endpoint: '/categorias-insumos',
    title: 'Categorías de Insumos',
    columns: [
      { key: 'id_categoria_insumo', label: 'Código' },
      { key: 'nombre_categoria_insumo', label: 'Categoría' },
      { key: 'estado_categoria_insumo', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_categoria_insumo', label: 'Nombre', required: true, placeholder: 'Ej: Alimentos, Medicamentos' },
    ],
  },
  {
    id: 'insumos',
    label: 'Insumos',
    endpoint: '/insumos',
    title: 'Insumos y Suministros',
    columns: [
      { key: 'id_insumo', label: 'Código' },
      { key: 'nombre_insumo', label: 'Insumo' },
      { key: 'stock_actual', label: 'Stock' },
      { key: 'stock_minimo', label: 'Mínimo' },
      { key: 'costo_unitario_promedio', label: 'Costo Unit.', render: (v) => `L ${Number(v || 0).toLocaleString('es-HN', { minimumFractionDigits: 2 })}` },
      { key: 'estado_insumo', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_insumo', label: 'Nombre', required: true, placeholder: 'Ej: Ivermectina, Sal mineral' },
      { name: 'id_categoria_insumo', label: 'Categoría (ID)', type: 'number', required: true },
      { name: 'id_unidad_medida', label: 'Unidad de Medida (ID)', type: 'number', required: true },
      { name: 'stock_minimo', label: 'Stock Mínimo', type: 'number', required: true, default: '0' },
      { name: 'costo_unitario_promedio', label: 'Costo Unitario (L)', type: 'number', required: true, default: '0' },
    ],
  },
  {
    id: 'unidades-medida',
    label: 'Unidades',
    endpoint: '/unidades-medida',
    title: 'Unidades de Medida',
    columns: [
      { key: 'id_unidad_medida', label: 'Código' },
      { key: 'nombre_unidad', label: 'Unidad' },
      { key: 'abreviatura', label: 'Abreviatura' },
      { key: 'estado_unidad_medida', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_unidad', label: 'Nombre', required: true, placeholder: 'Ej: Litro, Kilogramo' },
      { name: 'abreviatura', label: 'Abreviatura', required: true, placeholder: 'Ej: L, kg' },
    ],
  },
  {
    id: 'tipos-venta',
    label: 'Tipos Venta',
    endpoint: '/tipos-venta',
    title: 'Tipos de Venta',
    columns: [
      { key: 'id_tipo_venta', label: 'Código' },
      { key: 'nombre_tipo_venta', label: 'Tipo' },
      { key: 'estado_tipo_venta', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_tipo_venta', label: 'Nombre', required: true, placeholder: 'Ej: Venta en pie, Subasta' },
    ],
  },
  {
    id: 'clientes',
    label: 'Compradores',
    endpoint: '/clientes',
    title: 'Compradores',
    columns: [
      { key: 'id_cliente', label: 'Código' },
      { key: 'nombre_cliente', label: 'Nombre' },
      { key: 'dni_rtn', label: 'Identidad / RTN' },
      { key: 'telefono', label: 'Teléfono' },
      { key: 'estado_cliente', label: 'Estado', render: (v) => <StatusBadge value={v} /> },
    ],
    formFields: [
      { name: 'nombre_cliente', label: 'Nombre', required: true },
      { name: 'dni_rtn', label: 'Identidad / RTN', required: false },
      { name: 'telefono', label: 'Teléfono', required: false },
      { name: 'direccion', label: 'Dirección', required: false },
    ],
  },
];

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

function SexoBadge({ value }) {
  const styles = {
    macho: 'bg-primary-fixed text-primary',
    hembra: 'bg-secondary-fixed text-secondary',
    ambos: 'bg-surface-highest text-on-surface-variant',
  };
  const labels = { macho: 'Macho ♂', hembra: 'Hembra ♀', ambos: 'Ambos ♂♀' };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-caption font-medium ${styles[value] || ''}`}>
      {labels[value] || value}
    </span>
  );
}

function TipoBadge({ value }) {
  const labels = { produccion: 'Producción', engorde: 'Engorde', cria: 'Cría', cuarentena: 'Cuarentena', venta: 'Venta' };
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-caption font-medium bg-primary-fixed text-primary">
      {labels[value] || value}
    </span>
  );
}

export default function Catalogos() {
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const currentTab = tabs.find((t) => t.id === activeTab);

  return (
    <div>
      <header className="mb-8">
        <h2 className="text-headline-lg text-on-surface tracking-tight">Parámetros de Finca</h2>
        <p className="text-body-lg text-on-surface-variant mt-1">
          Administre las tablas maestras y configuraciones base del sistema ganadero.
        </p>
      </header>

      <div className="w-full border-b border-outline-variant/30 mb-8 overflow-hidden">
        <div className="flex gap-6 overflow-x-auto pb-2 pt-1 px-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`text-label-md whitespace-nowrap transition-all px-1 py-2.5 border-b-2 ${
                activeTab === tab.id
                  ? 'text-primary font-semibold border-primary bg-primary-fixed/30 rounded-t-sm'
                  : 'text-on-surface-variant border-transparent hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <section className="bg-surface-lowest rounded-xl p-6 border border-outline-variant/30 shadow-sm">
        <CrudTable
          key={currentTab.id}
          endpoint={currentTab.endpoint}
          columns={currentTab.columns}
          formFields={currentTab.formFields}
          title={currentTab.title}
        />
      </section>
    </div>
  );
}
