import { useEffect, useState } from 'react';
import { CompareHeader } from './CompareHeader';
import { ComparisonTable, TableSkeleton } from './ComparisonTable';
import { useTranslation } from '../../i18n/translations';
import { packagesFromLocation } from '../../lib/packages';

/**
 * Página única /compare/: lee los paquetes de la URL en el cliente (tras hidratar, para que el
 * primer render coincida con el HTML estático).
 */
export const CompareApp = ({ initialPackages }: { initialPackages?: string[] }) => {
    const t = useTranslation();
    // Curadas: los paquetes llegan por props y el encabezado sale ya en el HTML estático.
    const [packages, setPackages] = useState<string[] | null>(initialPackages ?? null);

    useEffect(() => {
        if (initialPackages) return;
        const pkgs = packagesFromLocation(window.location);
        setPackages(pkgs);
        document.title = pkgs.length ? `Compare ${pkgs.join(' vs ')} | npm Scout` : 'Compare | npm Scout';
    }, [initialPackages]);

    // Genérica: h1 neutro y esqueleto de dimensiones estables hasta leer la URL (sin depender de JS para el LCP).
    if (packages === null) {
        return (
            <div className="mb-8">
                <div className="flex flex-col gap-4 mb-6">
                    <h1 className="text-3xl font-bold text-ink">{t.comparing}</h1>
                    <div className="h-[46px] w-full max-w-2xl rounded-lg bg-sunken" aria-hidden="true"></div>
                </div>
                <TableSkeleton />
            </div>
        );
    }

    if (packages.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-muted">{t.noPackages}</p>
                <a href="/" className="text-primary hover:underline mt-2 inline-block">
                    {t.goBack}
                </a>
            </div>
        );
    }

    return (
        <div className="mb-8">
            <CompareHeader packages={packages} />
            <section>
                <ComparisonTable packages={packages} />
            </section>
        </div>
    );
};
