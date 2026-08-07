import { Fragment, useState } from 'react';
import { Combobox, Transition } from '@headlessui/react';

/**
 * Select con búsqueda, para reemplazar <select> nativos cuando la lista
 * de opciones puede crecer (lotes, empleados, animales, etc.).
 * Filtrado del lado del cliente: recibe la lista completa ya cargada
 * y filtra en el navegador mientras el usuario escribe.
 *
 * Props:
 * - options: array de objetos (ej. lista de lotes)
 * - value: valor actualmente seleccionado (ej. id_lote)
 * - onChange: fn(nuevoValor) — recibe el valor "plano" (id), no el objeto
 * - getOptionLabel: fn(item) => string a mostrar
 * - getOptionValue: fn(item) => valor a guardar en el estado (normalmente el id)
 * - placeholder: texto cuando no hay nada escrito/seleccionado
 * - disabled: deshabilita el campo (ej. mientras no se ha elegido un lote)
 */
export default function SearchableSelect({
    options,
    value,
    onChange,
    getOptionLabel,
    getOptionValue,
    placeholder = 'Buscar...',
    disabled = false,
}) {
    const [query, setQuery] = useState('');

    const selected = options.find((o) => String(getOptionValue(o)) === String(value)) ?? null;

    const filtrados =
        query === ''
            ? options
            : options.filter((o) =>
                getOptionLabel(o).toLowerCase().includes(query.toLowerCase())
            );

    return (
        <Combobox
            value={selected}
            onChange={(item) => onChange(item ? getOptionValue(item) : '')}
            disabled={disabled}
        >
            <div className="relative">
                <div className="relative w-full">
                    <Combobox.Input
                        className="w-full rounded-lg border border-outline-variant/40 bg-surface-container px-3 py-2 pr-9 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50 disabled:cursor-not-allowed"
                        displayValue={(item) => (item ? getOptionLabel(item) : '')}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={placeholder}
                    />
                    <Combobox.Button className="absolute inset-y-0 right-0 flex items-center pr-2">
                        <span className="material-symbols-outlined text-on-surface-variant text-lg">
                            expand_more
                        </span>
                    </Combobox.Button>
                </div>

                <Transition
                    as={Fragment}
                    leave="transition ease-in duration-100"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                    afterLeave={() => setQuery('')}
                >
                    <Combobox.Options className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-lg bg-surface-lowest border border-outline-variant/30 shadow-lg py-1 text-sm">
                        {filtrados.length === 0 ? (
                            <div className="px-3 py-2 text-on-surface-variant italic">
                                Sin resultados
                            </div>
                        ) : (
                            filtrados.map((item) => (
                                <Combobox.Option
                                    key={getOptionValue(item)}
                                    value={item}
                                    className={({ active }) =>
                                        `cursor-pointer select-none px-3 py-2 ${active ? 'bg-primary-fixed/40 text-primary' : 'text-on-surface'
                                        }`
                                    }
                                >
                                    {getOptionLabel(item)}
                                </Combobox.Option>
                            ))
                        )}
                    </Combobox.Options>
                </Transition>
            </div>
        </Combobox>
    );
}