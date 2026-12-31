import { CategoryIcon } from './CategoryIcon';
import { useLanguage, useTranslation } from '../../i18n/translations';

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
    const lang = useLanguage();

    return (
        <a
            href={`/explore/${id}`}
            className="group block p-6 bg-surface rounded-xl border border-line hover:border-primary transition-[box-shadow,border-color,transform] duration-300 hover:shadow-lg motion-safe:hover:scale-105"
        >
            <div className="flex items-start gap-4">
                <CategoryIcon name={icon} className="w-10 h-10 shrink-0 text-primary" />
                <div className="flex-1">
                    <h3 className="text-lg font-semibold text-ink mb-2 group-hover:text-primary transition-colors">
                        {name[lang]}
                    </h3>
                    <p className="text-sm text-muted mb-3">
                        {description[lang]}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted">
                        <span className="px-2 py-1 bg-sunken rounded-full">
                            {subcategoryCount} {t.subcategories.toLowerCase()}
                        </span>
                    </div>
                </div>
            </div>
        </a>
    );
};
