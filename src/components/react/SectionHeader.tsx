import { useTranslation } from '../../i18n/translations';

interface SectionHeaderProps {
    translationKey: 'featuredComparisons' | 'browseByCategoryTitle' | 'allCuratedComparisons' | 'recommendedComparisons' | 'librariesBySubcategory';
}

export const SectionHeader = ({ translationKey }: SectionHeaderProps) => {
    const t = useTranslation();

    return (
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
            {t[translationKey]}
        </h2>
    );
};
