import { ArrowUpRight, Flame, Star } from '@phosphor-icons/react';
import { useLanguage, useTranslation } from '../../i18n/translations';
import { compareUrl } from '../../lib/packages';
import type { TrendingItem } from '../../lib/data/types';

interface TrendingSectionProps {
    items: TrendingItem[];
    /** Muestra solo los primeros N (bloque resumido). */
    limit?: number;
    generatedAt?: string | null;
}


export const TrendingSection = ({ items, limit, generatedAt }: TrendingSectionProps) => {
    const t = useTranslation();
    const lang = useLanguage();
    const nf = new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 });
    const shown = limit ? items.slice(0, limit) : items;
    if (shown.length === 0) return null;

    return (
        <section className="mb-12">
            <div className="flex items-center gap-2 mb-2">
                <Flame className="w-6 h-6 text-accent" weight="duotone" />
                <h2 className="text-2xl font-bold text-ink">{t.trendingNow}</h2>
            </div>
            <p className="text-sm text-muted mb-6">
                {t.trendingSubtitle}
                {generatedAt ? ` (${generatedAt.slice(0, 10)})` : ''}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {shown.map((item) => (
                    <a
                        key={item.name}
                        href={compareUrl([item.name])}
                        className="group flex flex-col gap-2 p-4 bg-surface rounded-lg border border-line hover:border-primary transition-shadow hover:shadow-md"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <span className="font-mono text-sm font-medium text-ink truncate group-hover:text-primary">
                                {item.name}
                            </span>
                            <span
                                className={`shrink-0 text-xs font-semibold ${item.growth >= 0 ? 'text-ok' : 'text-bad'}`}
                                title={`${t.trendingDownloadsGrowth}`}
                            >
                                {item.growth >= 0 ? '+' : ''}
                                {Math.round(item.growth * 100)}% {t.trendingDownloadsGrowth}
                            </span>
                        </div>
                        <p className="text-xs text-muted line-clamp-2 min-h-8">{item.description}</p>
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted">
                            <span>
                                {nf.format(item.weeklyDownloads)} {t.trendingWeekly}
                            </span>
                            {item.starsDelta !== null && item.starsDelta !== 0 && (
                                <span className="inline-flex items-center gap-1" title={t.trendingStarsDelta}>
                                    <Star className="w-3 h-3" />
                                    {item.starsDelta >= 0 ? '+' : ''}
                                    {nf.format(item.starsDelta)}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-primary">
                                {t.trendingCompare} <ArrowUpRight className="w-3 h-3" />
                            </span>
                        </div>
                    </a>
                ))}
            </div>
        </section>
    );
};
