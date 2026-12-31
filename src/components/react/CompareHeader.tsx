import { useTranslation } from '../../i18n/translations';
import { PackageSearch } from './PackageSearch';

interface CompareHeaderProps {
    packages: string[];
}

export const CompareHeader = ({ packages }: CompareHeaderProps) => {
    const t = useTranslation();

    return (
        <div className="flex flex-col gap-4 mb-6">
            <h1 className="text-3xl font-bold text-ink">
                {t.comparing} <span className="text-primary">{packages.join(', ')}</span>
            </h1>
            <div className="w-full max-w-2xl">
                <PackageSearch mode="add" existingPackages={packages} />
            </div>
        </div>
    );
};
