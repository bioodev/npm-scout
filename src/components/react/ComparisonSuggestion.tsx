import { useLanguage, useTranslation } from '../../i18n/translations';
import { ArrowRight } from '@phosphor-icons/react';

interface ComparisonSuggestionProps {
    id: string;
    title: {
        en: string;
        es: string;
    };
    description: {
        en: string;
        es: string;
    };
    packages: string[];
    featured?: boolean;
}

export const ComparisonSuggestion = ({ id, title, description, packages, featured }: ComparisonSuggestionProps) => {
    const t = useTranslation();
    const lang = useLanguage();

    const comparisonUrl = `/compare/${packages.join("+")}/`; // curadas: con barra final (prerender con canonical y OG propios)

    return (
        <div className={`group relative p-6 bg-surface rounded-xl border transition-[box-shadow,border-color] duration-300 hover:shadow-lg ${featured
            ? 'border-primary bg-surface ring-1 ring-primary/30'
            : 'border-line hover:border-primary'
            }`}>
            {featured && (
                <div className="absolute top-3 right-3">
                    <span className="px-2 py-1 text-xs font-semibold bg-accent text-on-accent rounded-full">
                        Featured
                    </span>
                </div>
            )}

            <h3 className="text-lg font-semibold text-ink mb-2">
                {title[lang]}
            </h3>

            <p className="text-sm text-muted mb-4">
                {description[lang]}
            </p>

            <div className="flex flex-wrap gap-2 mb-4">
                {packages.map((pkg) => (
                    <span
                        key={pkg}
                        className="px-3 py-1 text-xs font-mono bg-sunken text-ink rounded-md"
                    >
                        {pkg}
                    </span>
                ))}
            </div>

            <a
                href={comparisonUrl}
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary transition-colors"
            >
                {t.viewComparison}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
        </div>
    );
};
