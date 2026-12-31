import { useTranslation } from '../../i18n/translations';
import { PackageSearch } from './PackageSearch';
import { ShareMenu } from './ShareMenu';

interface CompareHeaderProps {
    packages: string[];
}

export const CompareHeader = ({ packages }: CompareHeaderProps) => {
    const t = useTranslation();

    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <h1 className="text-3xl font-bold text-ink">
                    {t.comparing} <span className="text-primary">{packages.join(', ')}</span>
                </h1>
                <ShareMenu title={`${t.share.comparing} ${packages.join(' vs ')} | npm Scout`} />
            </div>
            <div className="w-full md:w-96">
                <PackageSearch
                    existingPackages={packages}
                />
            </div>
        </div>
    );
};
