import { ArrowUpRight, Flame, Star } from 'lucide-react';
import { useTranslation } from '../../i18n/translations';
import { compareUrl } from '../../lib/packages';
import type { TrendingItem } from '../../lib/data/types';

interface TrendingSectionProps {
    items: TrendingItem[];
    /** Muestra solo los primeros N (bloque resumido). */
    limit?: number;
    generatedAt?: string | null;
}

const nf = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export const TrendingSection = ({ items, limit, generatedAt }: TrendingSectionProps) => {
    const t = useTranslation();
    const shown = limit ? items.slice(0, limit) : items;
    if (shown.length === 0) return null;

    return (
        <section className="mb-12">
            <div className="flex items-center gap-2 mb-2">
                <Flame className="w-6 h-6 text-orange-500" />
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t.trendingNow}</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                {t.trendingSubtitle}
                {generatedAt ? ` (${generatedAt.slice(0, 10)})` : ''}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {shown.map((item) => (
                    <a
                        key={item.name}
                        href={compareUrl([item.name])}
                        className="group flex flex-col gap-2 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 transition-all hover:shadow-md"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <span className="font-mono text-sm font-medium text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                                {item.name}
                            </span>
                            <span
                                className={`shrink-0 text-xs font-semibold ${item.growth >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
                                title={`${t.trendingDownloadsGrowth}`}
                            >
                                {item.growth >= 0 ? '+' : ''}
                                {Math.round(item.growth * 100)}% {t.trendingDownloadsGrowth}
                            </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 min-h-8">{item.description}</p>
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                            <span>
                                {nf.format(item.weeklyDownloads)} {t.trendingWeekly}
                            </span>
                            {item.starsDelta !== null && (
                                <span className="inline-flex items-center gap-1" title={t.trendingStarsDelta}>
                                    <Star className="w-3 h-3" />
                                    {item.starsDelta >= 0 ? '+' : ''}
                                    {nf.format(item.starsDelta)}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                                {t.trendingCompare} <ArrowUpRight className="w-3 h-3" />
                            </span>
                        </div>
                    </a>
                ))}
            </div>
        </section>
    );
};
