import { useState } from 'react';
import BitacoraAlimentacionView from '../components/BitacoraAlimentacionView';
import BitacoraSanidadView from '../components/BitacoraSanidadView';

export default function AlimentacionSanidad() {
  const [activeTab, setActiveTab] = useState('alimentacion');

  return (
    <div className="h-full flex flex-col">
      <header className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-headline-lg text-on-surface tracking-tight">Alimentación y Sanidad</h2>
          <p className="text-body-lg text-on-surface-variant mt-1">Gestión de bitácoras de consumo y eventos sanitarios</p>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-outline-variant/30 mb-6">
        <button
          className={`px-6 py-3 text-label-lg font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'alimentacion'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
          onClick={() => setActiveTab('alimentacion')}
        >
          <span className="material-symbols-outlined text-[20px]">agriculture</span>
          Alimentación
        </button>
        <button
          className={`px-6 py-3 text-label-lg font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'sanidad'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
          onClick={() => setActiveTab('sanidad')}
        >
          <span className="material-symbols-outlined text-[20px]">medical_services</span>
          Sanidad
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 min-h-0 bg-surface-lowest rounded-xl border border-outline-variant/30 p-6 shadow-sm flex flex-col">
        {activeTab === 'alimentacion' ? <BitacoraAlimentacionView /> : <BitacoraSanidadView />}
      </div>
    </div>
  );
}
