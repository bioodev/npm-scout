import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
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
                className="relative flex items-center gap-2"
                onSubmit={(e) => {
                    e.preventDefault();
                    // Enter / botón: abre el primer resultado, o el nombre escrito si aún no hay lista.
                    const typed = query.trim();
                    if (results[0]) handleSelect(results[0].name);
                    else if (typed.length >= 2) handleSelect(typed.split(/\s+/)[0]);
                }}
            >
                <div className="relative min-w-0 flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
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
                        className="w-full min-w-0 px-4 py-3 pl-10 text-base text-ellipsis bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent outline-none transition-all shadow-sm"
                    />
                </div>
                <button
                    type="submit"
                    disabled={isFetching || !query.trim()}
                    className="shrink-0 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isFetching ? t.loading : t.searchButton}
                </button>
            </form>

            {isOpen && results.length > 0 && (
                <div className="absolute w-full mt-2 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden z-50">
                    {results.map((pkg) => (
                        <button
                            key={pkg.name}
                            type="button"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleSelect(pkg.name);
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 group cursor-pointer"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="font-medium text-gray-900 dark:text-gray-100 truncate">{pkg.name}</div>
                                <div className="text-sm text-gray-500 dark:text-gray-400 truncate">{pkg.description}</div>
                            </div>
                            <div className="flex justify-between items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400 shrink-0">
                                <span>{pkg.downloads.weekly.toLocaleString()} {t.downloadsPerWeek}</span>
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
