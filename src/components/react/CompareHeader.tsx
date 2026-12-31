import { useTranslation } from '../../i18n/translations';
import { PackageSearch } from './PackageSearch';
import { ShareMenu } from './ShareMenu';

interface CompareHeaderProps {
    packages: string[];
}

export const CompareHeader = ({ packages }: CompareHeaderProps) => {
    const t = useTranslation();

    return (
        <div className="flex flex-col gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <h1 className="text-3xl font-bold text-ink">
                    {t.comparing} <span className="text-primary">{packages.join(', ')}</span>
                </h1>
                <ShareMenu title={`${t.share.comparing} ${packages.join(' vs ')} | npm Scout`} />
            </div>
            <div className="w-full max-w-2xl">
                <PackageSearch mode="add" existingPackages={packages} />
            </div>
        </div>
    );
};
