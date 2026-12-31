import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { useTranslation } from '../../i18n/translations';
import { searchPackages } from '../../lib/data';
import { compareUrl } from '../../lib/packages';
import { withQuery } from './withQuery';

interface PackageSearchProps {
    existingPackages?: string[];
}

function PackageSearchBase({ existingPackages = [] }: PackageSearchProps) {
    const [query, setQuery] = useState('');
    const [debounced, setDebounced] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    // El placeholder largo se recorta en pantallas angostas; se decide tras hidratar.
    const [narrow, setNarrow] = useState(false);
    const t = useTranslation();

    useEffect(() => {
        const id = setTimeout(() => setDebounced(query.trim()), 300);
        return () => clearTimeout(id);
    }, [query]);

    useEffect(() => {
        const mq = window.matchMedia('(max-width: 480px)');
        const update = () => setNarrow(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);

    const { data, isFetching } = useQuery({
        queryKey: ['search', debounced],
        queryFn: () => searchPackages(debounced),
        enabled: debounced.length >= 2,
        staleTime: 60 * 60 * 1000
    });
    const results = debounced.length >= 2 ? (data ?? []) : [];

    const handleSelect = (pkgName: string) => {
        if (existingPackages.includes(pkgName)) {
            setQuery('');
            setIsOpen(false);
            return;
        }
        window.location.href = compareUrl([...existingPackages, pkgName]);
    };

    useEffect(() => {
        const handleClickOutside = () => setIsOpen(false);
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, []);

    return (
        <div className="relative w-full max-w-2xl mx-auto" onClick={(e) => e.stopPropagation()}>
            <form
                className="relative flex items-stretch gap-2"
                onSubmit={(e) => {
                    e.preventDefault();
                    // Enter / botón: abre el primer resultado, o el nombre escrito si aún no hay lista.
                    const typed = query.trim();
                    if (results[0]) handleSelect(results[0].name);
                    else if (typed.length >= 2) handleSelect(typed.split(/\s+/)[0]);
                }}
            >
                <div className="relative min-w-0 flex-1 h-12">
                    <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle w-5 h-5 pointer-events-none" aria-hidden="true" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setIsOpen(true);
                        }}
                        onFocus={() => setIsOpen(true)}
                        placeholder={narrow ? t.searchPlaceholderShort : t.searchPlaceholder}
                        aria-label={t.searchButton}
                        className="w-full h-full min-w-0 px-4 pl-10 text-base leading-none text-ellipsis bg-surface border border-line rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all shadow-sm"
                    />
                </div>
                <button
                    type="submit"
                    disabled={isFetching || !query.trim()}
                    className="shrink-0 h-12 px-5 sm:px-7 inline-flex items-center justify-center whitespace-nowrap bg-primary hover:bg-primary-hover text-on-primary text-base font-semibold leading-none rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isFetching ? t.loading : t.searchButton}
                </button>
            </form>

            {isOpen && results.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-surface rounded-xl shadow-xl border border-line overflow-y-auto max-h-[min(24rem,40vh)] max-h-[min(24rem,40dvh)] text-left z-50">
                    {results.map((pkg) => (
                        <button
                            key={pkg.name}
                            type="button"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleSelect(pkg.name);
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-sunken transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 group cursor-pointer"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="font-medium text-ink truncate">{pkg.name}</div>
                                <div className="text-sm text-muted truncate">{pkg.description}</div>
                            </div>
                            <div className="flex justify-between items-center gap-3 mt-1 text-xs text-muted shrink-0">
                                <span>{pkg.downloads.weekly == null ? '—' : pkg.downloads.weekly.toLocaleString()} {t.downloadsPerWeek}</span>
                                <span>v{pkg.version}</span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export const PackageSearch = withQuery(PackageSearchBase);
