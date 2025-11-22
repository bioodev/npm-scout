import { useTranslation } from '../../i18n/translations';

interface ExploreHeroProps {
    title: string;
    subtitle: string;
}

export const ExploreHero = ({ title, subtitle }: ExploreHeroProps) => {
    const t = useTranslation();

    return (
        <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
                {t.explore} <span className="text-indigo-600 dark:text-indigo-400">NPM Packages</span>
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 mb-8 max-w-3xl mx-auto">
                {t.exploreSubtitle}
            </p>
        </div>
    );
};
