export default function PlaceholderPage({ title, description }) {
  return (
    <div>
      <header className="mb-8">
        <h2 className="text-headline-lg text-on-surface tracking-tight">{title}</h2>
        <p className="text-body-lg text-on-surface-variant mt-1">{description}</p>
      </header>
      <div className="bg-surface-lowest rounded-xl border border-outline-variant/30 p-12 shadow-sm text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-fixed/40 mb-5">
          <span className="material-symbols-outlined text-primary text-3xl">construction</span>
        </div>
        <h3 className="text-lg font-semibold text-on-surface mb-2">Módulo en Preparación</h3>
        <p className="text-sm text-on-surface-variant max-w-md mx-auto">
          Este módulo se habilitará en la siguiente fase. La estructura de datos y endpoints ya están listos en el servidor.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-surface-container rounded-full text-caption text-on-surface-variant font-medium border border-outline-variant/30">
          <span className="material-symbols-outlined text-sm">schedule</span>
          Próximamente disponible
        </div>
      </div>
    </div>
  );
}
