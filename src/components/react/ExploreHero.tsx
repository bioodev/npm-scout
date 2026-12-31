import { useTranslation } from '../../i18n/translations';

interface ExploreHeroProps {
    title: string;
    subtitle: string;
}

export const ExploreHero = ({ title, subtitle }: ExploreHeroProps) => {
    const t = useTranslation();

    return (
        <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-ink mb-4">
                {t.explore} <span className="text-primary" translate="no">npm</span> <span className="text-primary">{t.packagesWord}</span>
            </h1>
            <p className="text-xl text-muted mb-8 max-w-3xl mx-auto">
                {t.exploreSubtitle}
            </p>
        </div>
    );
};
