import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { navigate } from 'astro:transitions/client';
import { CircleNotch, MagnifyingGlass, Plus, Scales } from '@phosphor-icons/react';
import { useLanguage, useTranslation } from '../../i18n/translations';
import { searchPackages } from '../../lib/data';
import { compareUrl, MAX_PACKAGES } from '../../lib/packages';
import { withQuery } from './withQuery';

interface PackageSearchProps {
    /** Paquetes de la comparación actual; si hay (modo "agregar"), elegir uno lo suma a la URL. */
    existingPackages?: string[];
    /** `compare`: portada, abre la comparación de un paquete. `add`: cabecera, suma a la actual. */
    mode?: 'compare' | 'add';
}

/** Espera mínima antes de mostrar el spinner, para evitar parpadeos en respuestas rápidas. */
const SPINNER_DELAY_MS = 150;

const fill = (text: string, vars: Record<string, string | number>) =>
    text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

function Spinner({ className = 'w-5 h-5' }: { className?: string }) {
    // motion-safe: con prefers-reduced-motion el ícono queda quieto (el estado va en aria-busy).
    return <CircleNotch className={`${className} motion-safe:animate-spin`} aria-hidden="true" />;
}

function PackageSearchBase({ existingPackages = [], mode = 'compare' }: PackageSearchProps) {
    const isAdd = mode === 'add';
    const [query, setQuery] = useState('');
    const [debounced, setDebounced] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [notice, setNotice] = useState('');
    const [showSpinner, setShowSpinner] = useState(false);
    // El placeholder largo se recorta en pantallas angostas; se decide tras hidratar.
    const [narrow, setNarrow] = useState(false);
    const t = useTranslation();
    const lang = useLanguage();
    const queryClient = useQueryClient();

    const typed = query.trim();
    const full = isAdd && existingPackages.length >= MAX_PACKAGES;

    useEffect(() => {
        const id = setTimeout(() => setDebounced(typed), 300);
        return () => clearTimeout(id);
    }, [typed]);

    useEffect(() => {
        const mq = window.matchMedia('(max-width: 480px)');
        const update = () => setNarrow(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);

    const searchKey = (q: string) => ({
        queryKey: ['search', q],
        queryFn: () => searchPackages(q),
        staleTime: 60 * 60 * 1000
    });
    const { data, isFetching } = useQuery({ ...searchKey(debounced), enabled: debounced.length >= 2 });
    const settled = typed.length >= 2 && debounced === typed && !isFetching && data !== undefined;
    const results = debounced.length >= 2 ? (data ?? []) : [];

    // "Ocupado": debounce pendiente, petición en curso o envío del formulario.
    const busy = typed.length >= 2 && (debounced !== typed || isFetching) || submitting;
    useEffect(() => {
        if (!busy) {
            setShowSpinner(false);
            return;
        }
        const id = setTimeout(() => setShowSpinner(true), SPINNER_DELAY_MS);
        return () => clearTimeout(id);
    }, [busy]);

    const go = async (pkgName: string) => {
        if (existingPackages.includes(pkgName)) {
            setNotice(fill(t.alreadyAddedNotice, { q: pkgName }));
            setIsOpen(true);
            return;
        }
        if (full) return;
        setSubmitting(true);
        try {
            await navigate(compareUrl([...existingPackages, pkgName]));
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmit = async () => {
        if (typed.length < 2 || submitting) return;
        setNotice('');
        setIsOpen(true);
        setDebounced(typed);
        setSubmitting(true);
        let found = results;
        try {
            // Enter / botón: espera el resultado real (también si el debounce aún no disparó).
            found = await queryClient.fetchQuery({ ...searchKey(typed) });
        } finally {
            setSubmitting(false);
        }
        if (!found.length) return; // el aviso "No se encontró" se muestra en la lista
        const exact = found.find((r) => r.name.toLowerCase() === typed.toLowerCase());
        await go((exact ?? found[0]).name);
    };

    useEffect(() => {
        const handleClickOutside = () => setIsOpen(false);
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, []);

    const notFound = settled && results.length === 0;
    const message = notice || (notFound && isOpen ? fill(t.notFoundOnNpm, { q: typed }) : '');
    const announce = settled
        ? message || (results.length === 1 ? t.resultsOne : fill(t.resultsCount, { n: results.length }))
        : '';

    const placeholder = isAdd
        ? narrow ? t.addPlaceholderShort : t.addPlaceholder
        : narrow ? t.searchPlaceholderShort : t.searchPlaceholder;
    const buttonLabel = isAdd ? t.addToComparison : t.compareButton;
    const ButtonIcon = isAdd ? Plus : Scales;

    return (
        <div className="relative w-full max-w-2xl mx-auto" onClick={(e) => e.stopPropagation()}>
            <form
                className="relative flex items-stretch gap-2"
                onSubmit={(e) => {
                    e.preventDefault();
                    void handleSubmit();
                }}
            >
                <div className="relative min-w-0 flex-1 h-12">
                    <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle w-5 h-5 pointer-events-none" aria-hidden="true" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setNotice('');
                            setIsOpen(true);
                        }}
                        onFocus={() => setIsOpen(true)}
                        placeholder={placeholder}
                        aria-label={isAdd ? t.addToComparison : t.searchButton}
                        name="package"
                        spellCheck={false}
                        autoCapitalize="none"
                        enterKeyHint="search"
                        autoComplete="off"
                        onKeyDown={(e) => { if (e.key === 'Escape') setIsOpen(false); }}
                        className="w-full h-full min-w-0 pl-10 pr-10 text-base leading-none text-ellipsis bg-surface border border-line rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-shadow shadow-sm"
                    />
                    {showSpinner && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-primary pointer-events-none" data-testid="search-spinner">
                            <Spinner />
                        </span>
                    )}
                </div>
                <button
                    type="submit"
                    disabled={!typed || full}
                    aria-busy={showSpinner}
                    aria-label={buttonLabel}
                    title={full ? fill(t.maxPackagesReached, { n: MAX_PACKAGES }) : undefined}
                    className="shrink-0 h-12 px-4 sm:px-6 gap-2 inline-flex items-center justify-center whitespace-nowrap bg-primary hover:bg-primary-hover text-on-primary text-base font-semibold leading-none rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {showSpinner ? <Spinner /> : <ButtonIcon className="w-5 h-5" weight="bold" aria-hidden="true" />}
                    {isAdd ? (
                        <>
                            <span className="sm:hidden">{t.addShort}</span>
                            <span className="hidden sm:inline">{buttonLabel}</span>
                        </>
                    ) : (
                        <span>{buttonLabel}</span>
                    )}
                </button>
            </form>

            <div role="status" aria-live="polite" className="sr-only">
                {announce}
            </div>

            {isOpen && (results.length > 0 || message) && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-surface rounded-xl shadow-xl border border-line overflow-y-auto max-h-[min(24rem,40vh)] max-h-[min(24rem,40dvh)] text-left z-50">
                    {message && <p className="px-4 py-3 text-sm text-muted">{message}</p>}
                    {results.map((pkg) => {
                        const already = isAdd && existingPackages.includes(pkg.name);
                        const disabled = already || (isAdd && full);
                        return (
                            <button
                                key={pkg.name}
                                type="button"
                                disabled={disabled}
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    void go(pkg.name);
                                }}
                                className="w-full px-4 py-3 text-left hover:bg-sunken transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 group cursor-pointer disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            >
                                <div className={`min-w-0 flex-1 ${disabled ? 'opacity-60' : ''}`}>
                                    <div className="font-medium text-ink truncate">{pkg.name}</div>
                                    <div className="text-sm text-muted truncate">{pkg.description}</div>
                                </div>
                                <div className="flex justify-between items-center gap-3 mt-1 text-xs text-muted shrink-0">
                                    <span>{pkg.downloads.weekly == null ? '—' : pkg.downloads.weekly.toLocaleString(lang)} {t.downloadsPerWeek}</span>
                                    <span>v{pkg.version}</span>
                                    {isAdd && (
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${
                                                disabled ? 'bg-sunken text-muted' : 'bg-primary text-on-primary'
                                            }`}
                                        >
                                            {!disabled && <Plus className="w-3.5 h-3.5" weight="bold" aria-hidden="true" />}
                                            {already ? t.alreadyInComparison : full ? fill(t.maxPackagesReached, { n: MAX_PACKAGES }) : t.addAction}
                                        </span>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export const PackageSearch = withQuery(PackageSearchBase);
