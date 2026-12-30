import { useEffect, useState } from 'react';
import { CompareHeader } from './CompareHeader';
import { ComparisonTable } from './ComparisonTable';
import { useTranslation } from '../../i18n/translations';
import { packagesFromLocation } from '../../lib/packages';

/**
 * Página única /compare/: lee los paquetes de la URL en el cliente (tras hidratar, para que el
 * primer render coincida con el HTML estático).
 */
export const CompareApp = () => {
    const t = useTranslation();
    const [packages, setPackages] = useState<string[] | null>(null);

    useEffect(() => {
        const pkgs = packagesFromLocation(window.location);
        setPackages(pkgs);
        document.title = pkgs.length ? `Compare ${pkgs.join(' vs ')} | npm Scout` : 'Compare | npm Scout';
    }, []);

    if (packages === null) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (packages.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">{t.noPackages}</p>
                <a href="/" className="text-indigo-600 dark:text-indigo-400 hover:underline mt-2 inline-block">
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
