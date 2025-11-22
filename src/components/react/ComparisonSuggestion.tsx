import { useTranslation } from '../../i18n/translations';
import { ArrowRight } from 'lucide-react';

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
    const lang = typeof window !== 'undefined' ? (localStorage.getItem('language') as 'en' | 'es' || 'en') : 'en';

    const comparisonUrl = `/compare/${packages.join('+')}`;

    return (
        <div className={`group relative p-6 bg-white dark:bg-slate-800 rounded-xl border transition-all duration-300 hover:shadow-lg ${featured
            ? 'border-indigo-500 dark:border-indigo-400 bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-950/20 dark:to-slate-800'
            : 'border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400'
            }`}>
            {featured && (
                <div className="absolute top-3 right-3">
                    <span className="px-2 py-1 text-xs font-semibold bg-indigo-600 text-white rounded-full">
                        Featured
                    </span>
                </div>
            )}

            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                {title[lang]}
            </h3>

            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                {description[lang]}
            </p>

            <div className="flex flex-wrap gap-2 mb-4">
                {packages.map((pkg) => (
                    <span
                        key={pkg}
                        className="px-3 py-1 text-xs font-mono bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-md"
                    >
                        {pkg}
                    </span>
                ))}
            </div>

            <a
                href={comparisonUrl}
                className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
            >
                {t.viewComparison}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
        </div>
    );
};
