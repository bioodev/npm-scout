import { useState } from 'react';
import { useTranslation } from '../../i18n/translations';
import { TrendingUp, Star, Package } from 'lucide-react';

interface PackageItem {
    name: string;
    description?: string;
    stars?: number;
    trending?: boolean;
}

interface PackageListProps {
    packages: string[];
    type: 'consolidated' | 'trending';
    title?: string;
}

export const PackageList = ({ packages, type, title }: PackageListProps) => {
    const t = useTranslation();
    const [expandedPackages, setExpandedPackages] = useState<Set<string>>(new Set());

    const togglePackage = (pkg: string) => {
        const newExpanded = new Set(expandedPackages);
        if (newExpanded.has(pkg)) {
            newExpanded.delete(pkg);
        } else {
            newExpanded.add(pkg);
        }
        setExpandedPackages(newExpanded);
    };

    const getPackageUrl = (pkg: string) => `/compare/${pkg}`;

    return (
        <div className="space-y-3">
            {title && (
                <div className="flex items-center gap-2 mb-4">
                    {type === 'trending' ? (
                        <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    ) : (
                        <Star className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    )}
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                        {title}
                    </h3>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {packages.map((pkg) => (
                    <a
                        key={pkg}
                        href={getPackageUrl(pkg)}
                        className="group flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 transition-all duration-200 hover:shadow-md"
                    >
                        <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/30 transition-colors">
                                <Package className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                            </div>
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="font-mono text-sm font-medium text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {pkg}
                            </div>
                            {type === 'trending' && (
                                <div className="flex items-center gap-1 mt-1">
                                    <TrendingUp className="w-3 h-3 text-green-600 dark:text-green-400" />
                                    <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                                        Trending
                                    </span>
                                </div>
                            )}
                        </div>
                    </a>
                ))}
            </div>
        </div>
    );
};
