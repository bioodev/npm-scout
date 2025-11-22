import { useTranslation } from '../../i18n/translations';

interface CategoryCardProps {
    id: string;
    name: {
        en: string;
        es: string;
    };
    description: {
        en: string;
        es: string;
    };
    icon: string;
    subcategoryCount: number;
}

export const CategoryCard = ({ id, name, description, icon, subcategoryCount }: CategoryCardProps) => {
    const t = useTranslation();
    const lang = typeof window !== 'undefined' ? (localStorage.getItem('language') as 'en' | 'es' || 'en') : 'en';

    return (
        <a
            href={`/explore/${id}`}
            className="group block p-6 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 transition-all duration-300 hover:shadow-lg hover:scale-105"
        >
            <div className="flex items-start gap-4">
                <div className="text-4xl">{icon}</div>
                <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {name[lang]}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                        {description[lang]}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-500">
                        <span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-full">
                            {subcategoryCount} {subcategoryCount === 1 ? 'subcategory' : 'subcategories'}
                        </span>
                    </div>
                </div>
            </div>
        </a>
    );
};
