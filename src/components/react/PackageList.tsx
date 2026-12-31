import { useState } from 'react';
import { useTranslation } from '../../i18n/translations';
import { Flame, TrendUp, Star, Package } from '@phosphor-icons/react';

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
                        <Flame className="w-5 h-5 text-accent" weight="duotone" />
                    ) : (
                        <Star className="w-5 h-5 text-accent" weight="duotone" />
                    )}
                    <h4 className="text-lg font-semibold text-ink">
                        {type === 'trending' ? t.trendingLibraries : t.consolidatedLibraries}
                    </h4>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {packages.map((pkg) => (
                    <a
                        key={pkg}
                        href={getPackageUrl(pkg)}
                        className="group flex items-center gap-3 p-4 bg-surface rounded-lg border border-line hover:border-primary transition-[box-shadow,border-color] duration-200 hover:shadow-md"
                    >
                        <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-sunken rounded-lg flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                                <Package className="w-5 h-5 text-muted group-hover:text-primary" />
                            </div>
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="font-mono text-sm font-medium text-ink truncate group-hover:text-primary transition-colors">
                                {pkg}
                            </div>
                            {type === 'trending' && (
                                <div className="flex items-center gap-1 mt-1">
                                    <TrendUp className="w-3 h-3 text-ok" />
                                    <span className="text-xs text-ok font-medium">
                                        {t.trendingNow}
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
