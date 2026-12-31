import type { Icon } from '@phosphor-icons/react';
import { Package, Star, Target, Books } from '@phosphor-icons/react';
import { useTranslation } from '../../i18n/translations';

type Key = 'featuredComparisons' | 'browseByCategoryTitle' | 'allCuratedComparisons' | 'recommendedComparisons' | 'librariesBySubcategory';

interface SectionHeaderProps {
    translationKey: Key;
}

const ICONS: Record<Key, Icon> = {
    featuredComparisons: Star,
    browseByCategoryTitle: Books,
    allCuratedComparisons: Target,
    recommendedComparisons: Target,
    librariesBySubcategory: Package
};

export const SectionHeader = ({ translationKey }: SectionHeaderProps) => {
    const t = useTranslation();
    const Cmp = ICONS[translationKey];

    return (
        <h2 className="flex items-center gap-3 text-2xl font-bold text-ink mb-6">
            <Cmp className="w-7 h-7 shrink-0 text-accent" weight="duotone" aria-hidden="true" />
            {t[translationKey]}
        </h2>
    );
};
