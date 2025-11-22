import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { useTranslation } from '../../i18n/translations';

interface PackageSearchProps {
    existingPackages?: string[];
}

import { withQuery } from './withQuery';

function PackageSearchBase({ existingPackages = [] }: PackageSearchProps) {
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const t = useTranslation();

    const handleSelect = (pkgName: string) => {
        if (existingPackages.includes(pkgName)) {
            setQuery('');
            setIsOpen(false);
            return;
        }

        const newPackages = [...existingPackages, pkgName];
        window.location.href = `/compare/${newPackages.join('+')}`;
    };

    const { data, isLoading } = useQuery({
        queryKey: ['search', query],
        queryFn: async () => {
            if (query.length < 2) return { packages: [] };
            const res = await fetch(`/api/packages/search?q=${encodeURIComponent(query)}`);
            return res.json();
        },
        enabled: query.length >= 2,
    });

    useEffect(() => {
        const handleClickOutside = () => setIsOpen(false);
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, []);

    return (
        <div className="relative w-full max-w-2xl mx-auto" onClick={e => e.stopPropagation()}>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    placeholder={t.searchPlaceholder}
                    className="w-full px-4 py-3 pl-10 text-base bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent outline-none transition-all shadow-sm"
                />
                <button
                    type="submit"
                    disabled={isLoading || !query.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? t.loading : t.searchButton}
                </button>
            </div>

            {isOpen && data?.packages?.length > 0 && (
                <div className="absolute w-full mt-2 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden z-50">
                    {data.packages.map((pkg: any) => (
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
                                <div className="font-medium text-gray-900 dark:text-gray-100">{pkg.name}</div>
                                <div className="text-sm text-gray-500 dark:text-gray-400 truncate">{pkg.description}</div>
                            </div>
                            <div className="flex justify-between items-center mt-1 text-xs text-gray-500 dark:text-gray-400">
                                <span>{pkg.downloads?.weekly?.toLocaleString() || '0'} {t.downloadsPerWeek}</span>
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
