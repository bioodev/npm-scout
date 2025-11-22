import { useTranslation } from '../../i18n/translations';
import { PackageSearch } from './PackageSearch';

interface CompareHeaderProps {
    packages: string[];
}

export const CompareHeader = ({ packages }: CompareHeaderProps) => {
    const t = useTranslation();

    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                {t.comparing} <span className="text-indigo-600 dark:text-indigo-400">{packages.join(', ')}</span>
            </h1>
            <div className="w-full md:w-96">
                <PackageSearch
                    existingPackages={packages}
                />
            </div>
        </div>
    );
};
