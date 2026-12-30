import { useRef, useState } from 'react';
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Download, Star, Calendar, Activity, Cloud, Package, Tag, Globe, Github, ArrowUpRight, TrendingUp, BookOpen, X,
    Trophy, Zap, Clock, ExternalLink, FileText, Upload, Scale, Bug, ShieldCheck, AlertCircle, RefreshCw
} from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';

import { withQuery } from './withQuery';
import { ReadmeModal } from './ReadmeModal';
import { Sparkline } from './Sparkline';
import { TrendChart } from './TrendChart';
import { useTranslation } from '../../i18n/translations';
import { fetchReadme, getPackageData, getTrends, type PackageData } from '../../lib/data';
import { snapshot } from '../../lib/snapshot';
import { compareUrl } from '../../lib/packages';

const STALE_TIME = 5 * 60 * 1000;
const NA = <span className="text-gray-400 text-sm">N/A</span>;

const formatBytes = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(2)} MB` : `${(n / 1024).toFixed(1)} kB`);

const WinnerBadge = ({ label, color, icon: Icon }: { label: string; color: string; icon?: ComponentType<{ className?: string }> }) => (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${color} ml-2`}>
        {Icon && <Icon className="w-3 h-3" />}
        {label}
    </span>
);

const GREEN = 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
const EMERALD = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';

/** Índice del ganador (mayor o menor valor); ignora null/NaN. -1 si no hay datos. */
const winnerOf = (pkgs: PackageData[], get: (p: PackageData) => number | null | undefined, preferLower = false) => {
    const values = pkgs.map(get);
    const valid = values.filter((v): v is number => typeof v === 'number' && !isNaN(v));
    if (valid.length < 2) return -1;
    const target = preferLower ? Math.min(...valid) : Math.max(...valid);
    return values.findIndex((v) => v === target);
};

interface RowProps {
    icon: ComponentType<{ className?: string }>;
    label: string;
    tooltip?: string;
    children: ReactNode;
}

const Row = ({ icon: Icon, label, tooltip, children }: RowProps) => (
    <tr>
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
            <div className="flex items-center gap-2" title={tooltip}>
                <Icon className="w-4 h-4 shrink-0" />
                {label}
            </div>
        </td>
        {children}
    </tr>
);

const Cell = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
    <td className={`p-3 sm:p-4 ${className}`}>{children}</td>
);

const ComparisonTableBase = ({ packages }: { packages: string[] }) => {
    const t = useTranslation();
    const queryClient = useQueryClient();
    const forceRef = useRef(false);
    const [refreshing, setRefreshing] = useState(false);
    const [removed, setRemoved] = useState<string[]>([]);
    const [readme, setReadme] = useState<{ isOpen: boolean; content: string; packageName: string }>({
        isOpen: false,
        content: '',
        packageName: ''
    });

    const results = useQueries({
        queries: packages.map((name) => ({
            queryKey: ['pkg', name],
            // Si todas las fuentes fallan se conserva el dato de la instantánea (si existe).
            queryFn: async () => (await getPackageData(name, { force: forceRef.current })) ?? snapshot.packages[name] ?? null,
            initialData: snapshot.packages[name],
            // La instantánea se muestra de inmediato pero siempre se revalida (caché local de 24 h).
            initialDataUpdatedAt: 0,
            staleTime: STALE_TIME
        }))
    });

    const names = packages.filter((n, i) => !removed.includes(n) && !!results[i]?.data);
    const trendsQuery = useQuery({
        queryKey: ['trends', names],
        queryFn: () => getTrends(names),
        enabled: names.length > 0,
        staleTime: STALE_TIME
    });

    const entries = packages.map((name, i) => ({ name, data: (results[i]?.data ?? null) as PackageData | null, pending: results[i]?.isPending }));
    if (entries.some((e) => e.pending && !e.data)) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const visible = entries.filter((e) => !removed.includes(e.name));
    const missing = visible.filter((e) => !e.data).map((e) => e.name);
    const pkgs = visible.map((e) => e.data).filter((d): d is PackageData => !!d);

    const handleRemove = (name: string) => {
        const rest = packages.filter((p) => p !== name);
        window.location.href = rest.length > 0 ? compareUrl(rest) : '/';
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        forceRef.current = true;
        try {
            await Promise.all([...results.map((r) => r.refetch()), queryClient.invalidateQueries({ queryKey: ['trends'] })]);
        } finally {
            forceRef.current = false;
            setRefreshing(false);
        }
    };

    const openReadme = async (pkg: PackageData) => {
        setReadme({ isOpen: true, content: t.readmeLoading, packageName: pkg.name });
        const text = await fetchReadme(pkg.name, pkg.version);
        setReadme({ isOpen: true, content: text ?? '', packageName: pkg.name });
    };

    const sparkOf = (name: string, kind: 'downloads' | 'cdn') => trendsQuery.data?.find((x) => x.name === name)?.[kind];

    const missingBanner = missing.length > 0 && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-200">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
                {t.packageUnavailable} <strong>{missing.join(', ')}</strong>
            </span>
        </div>
    );

    if (pkgs.length === 0) {
        return (
            <div>
                {missingBanner}
                <div className="text-center py-12">
                    <p className="text-gray-500 dark:text-gray-400">{t.noPackages}</p>
                    <a href="/" className="text-indigo-600 dark:text-indigo-400 hover:underline mt-2 inline-block">
                        {t.goBack}
                    </a>
                </div>
            </div>
        );
    }

    const best = (get: (p: PackageData) => number | null | undefined, lower = false) => winnerOf(pkgs, get, lower);
    const now = Date.now();
    const time = (p: PackageData) => (p.lastUpdate ? new Date(p.lastUpdate).getTime() : null);
    const starsWinner = best((p) => p.stars);
    const dlWinner = best((p) => p.downloads?.yearly);
    const cdnWinner = best((p) => p.jsDelivrHits);
    const recentWinner = best(time);
    const gzipWinner = best((p) => p.bundle?.gzip, true);
    const sizeWinner = best((p) => p.unpackedSize, true);
    const vulnWinner = best((p) => p.vulnerabilities, true);
    const scoreWinner = best((p) => p.scorecard);

    return (
        <>
            {missingBanner}
            <div className="mb-3 flex justify-end">
                <button
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 disabled:opacity-50 transition-colors"
                >
                    <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
                    {refreshing ? t.refreshing : t.refreshData}
                </button>
            </div>
            <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
                <table className="w-full text-left border-collapse table-fixed">
                    <thead>
                        <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-800">
                            <th className="p-3 sm:p-4 w-48 font-semibold text-gray-600 dark:text-gray-300 shrink-0">{t.metric}</th>
                            {pkgs.map((pkg) => (
                                <th key={pkg.name} className="p-3 sm:p-4 w-auto">
                                    <div className="flex items-start justify-between">
                                        <div className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 break-all">
                                            {pkg.name}
                                            <a
                                                href={pkg.npmUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-gray-400 hover:text-[#CB3837] transition-colors"
                                                title={t.viewOnNpm}
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                            </a>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => openReadme(pkg)}
                                                className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
                                                title={t.viewReadme}
                                            >
                                                <BookOpen className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleRemove(pkg.name)}
                                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                title={t.removePackage}
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                        <Row icon={FileText} label={t.description}>
                            {pkgs.map((p) => (
                                <Cell key={p.name}>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 font-normal text-balance">{p.description}</p>
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Scale} label={t.metrics.license}>
                            {pkgs.map((p) => (
                                <Cell key={p.name}>
                                    {p.license ? (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700">
                                            {p.license}
                                        </span>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Star} label={t.metrics.stars} tooltip={`${t.tooltips.stars}. ${t.githubQuotaNote}`}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.stars !== null ? (
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-medium text-gray-900 dark:text-gray-100">{p.stars.toLocaleString()}</span>
                                            {i === starsWinner && <WinnerBadge label={t.badges.mostStarred} color="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" icon={Star} />}
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Download} label={t.metrics.downloads} tooltip={t.tooltips.downloads}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.downloads ? (
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-gray-900 dark:text-gray-100">{p.downloads.yearly.toLocaleString()}</span>
                                                <span className="text-xs text-gray-500">{t.perYear}</span>
                                                {i === dlWinner && <WinnerBadge label={t.badges.mostPopular} color={GREEN} icon={Trophy} />}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-gray-700 dark:text-gray-300">{p.downloads.monthly.toLocaleString()}</span>
                                                <span className="text-xs text-gray-500">{t.perMonth}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-gray-700 dark:text-gray-300">{p.downloads.weekly.toLocaleString()}</span>
                                                <span className="text-xs text-gray-500">{t.perWeek}</span>
                                            </div>
                                            {sparkOf(p.name, 'downloads') && (
                                                <div className="mt-2">
                                                    <Sparkline data={sparkOf(p.name, 'downloads')!} width={120} height={30} color="auto" />
                                                </div>
                                            )}
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Cloud} label={t.metrics.cdnHits} tooltip={t.tooltips.cdnHits}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.jsDelivrHits !== null ? (
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-gray-900 dark:text-gray-100">{p.jsDelivrHits.toLocaleString()}</span>
                                                <span className="text-xs text-gray-500">{t.perYear}</span>
                                                {i === cdnWinner && p.jsDelivrHits > 0 && <WinnerBadge label={t.badges.mostUsed} color={GREEN} icon={Cloud} />}
                                            </div>
                                            {sparkOf(p.name, 'cdn') && (
                                                <div className="mt-2">
                                                    <Sparkline data={sparkOf(p.name, 'cdn')!} width={120} height={30} color="auto" />
                                                </div>
                                            )}
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Activity} label={t.metrics.maintenance} tooltip={t.tooltips.maintenance}>
                            {pkgs.map((p, i) => {
                                const ts = time(p);
                                if (ts === null) return <Cell key={p.name}>{NA}</Cell>;
                                const days = (now - ts) / 86400000;
                                let status = { text: t.status.active, color: GREEN };
                                if (days > 365) status = { text: t.status.inactive, color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' };
                                else if (days > 180) status = { text: t.status.stable, color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' };
                                else if (days < 30) status = { text: t.status.recentUpdate, color: EMERALD };
                                return (
                                    <Cell key={p.name}>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.color}`}>{status.text}</span>
                                            {i === recentWinner && <WinnerBadge label={t.badges.mostRecent} color={EMERALD} icon={Clock} />}
                                        </div>
                                    </Cell>
                                );
                            })}
                        </Row>

                        <Row icon={Calendar} label={t.metrics.lastUpdate}>
                            {pkgs.map((p) => (
                                <Cell key={p.name} className="whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                    {p.lastUpdate ? new Date(p.lastUpdate).toLocaleDateString() : t.notAvailable}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Tag} label={t.metrics.version}>
                            {pkgs.map((p) => (
                                <Cell key={p.name}>
                                    <span className="font-medium">{p.version}</span>
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Zap} label={t.metrics.minGzip} tooltip={t.tooltips.minGzip}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.bundle ? (
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-gray-900 dark:text-gray-100">{formatBytes(p.bundle.gzip)}</span>
                                                <span className="text-xs text-gray-500">{t.gzip}</span>
                                                {i === gzipWinner && <WinnerBadge label={t.badges.smallest} color="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" icon={Zap} />}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {formatBytes(p.bundle.min)} {t.minified}
                                            </div>
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Upload} label={t.metrics.publishedSize} tooltip={t.tooltips.publishedSize}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.unpackedSize ? (
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-gray-900 dark:text-gray-100">{formatBytes(p.unpackedSize)}</span>
                                                {i === sizeWinner && <WinnerBadge label={t.badges.smallest} color={GREEN} icon={Zap} />}
                                            </div>
                                            {p.fileCount ? (
                                                <div className="text-xs text-gray-500">
                                                    {p.fileCount.toLocaleString()} {t.totalFiles.toLowerCase()}
                                                </div>
                                            ) : null}
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={AlertCircle} label={t.metrics.openIssues}>
                            {pkgs.map((p) => (
                                <Cell key={p.name} className="font-medium text-gray-900 dark:text-gray-100">
                                    {p.openIssues !== null ? p.openIssues.toLocaleString() : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Bug} label={t.metrics.vulnerabilities} tooltip={t.tooltips.vulnerabilities}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.vulnerabilities !== null ? (
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`font-medium ${p.vulnerabilities === 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                {p.vulnerabilities === 0 ? t.noVulnerabilities : `${p.vulnerabilities} ${t.vulnerabilitiesCount}`}
                                            </span>
                                            {i === vulnWinner && p.vulnerabilities === 0 && pkgs.some((o) => (o.vulnerabilities ?? 0) > 0) && (
                                                <WinnerBadge label={t.badges.safest} color={GREEN} icon={ShieldCheck} />
                                            )}
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={ShieldCheck} label={t.metrics.scorecard} tooltip={t.tooltips.scorecard}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.scorecard !== null ? (
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`font-medium ${p.scorecard >= 7 ? 'text-green-600 dark:text-green-400' : p.scorecard >= 4 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                                                {p.scorecard.toFixed(1)}
                                            </span>
                                            <span className="text-xs text-gray-500">/ 10</span>
                                            {i === scoreWinner && <WinnerBadge label={t.badges.safest} color={GREEN} icon={ShieldCheck} />}
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Trophy} label={t.metrics.jsr}>
                            {pkgs.map((p) => (
                                <Cell key={p.name}>
                                    {p.jsr ? (
                                        <a
                                            href={`https://jsr.io/@${p.jsr.scope}/${p.jsr.name}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-blue-600 hover:underline"
                                        >
                                            @{p.jsr.scope}/{p.jsr.name}
                                            {p.jsr.score !== null && <span className="ml-2 text-xs text-gray-500">{p.jsr.score}%</span>}
                                        </a>
                                    ) : (
                                        <span className="text-gray-400">-</span>
                                    )}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={ExternalLink} label={t.metrics.links}>
                            {pkgs.map((p) => {
                                const links: { href: string | null; label: string; icon: ComponentType<{ className?: string }> }[] = [
                                    { href: p.homepage, label: 'Website', icon: Globe },
                                    { href: p.repositoryUrl, label: 'Repository', icon: Github },
                                    { href: p.npmUrl, label: 'npm', icon: Package },
                                    { href: `https://npmtrends.com/${p.name}`, label: 'Trends', icon: TrendingUp },
                                    { href: `https://www.jsdelivr.com/package/npm/${p.name}`, label: 'jsDelivr', icon: Cloud },
                                    { href: `https://osv.dev/list?q=${encodeURIComponent(p.name)}&ecosystem=npm`, label: 'OSV', icon: Bug }
                                ];
                                return (
                                    <Cell key={p.name}>
                                        <div className="flex flex-col gap-2 text-sm">
                                            {links.filter((l) => l.href).map((l) => (
                                                <a key={l.label} href={l.href!} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-2">
                                                    <l.icon className="w-4 h-4 text-gray-500" /> {l.label} <ArrowUpRight className="w-3 h-3" />
                                                </a>
                                            ))}
                                        </div>
                                    </Cell>
                                );
                            })}
                        </Row>

                        <Row icon={Tag} label={t.tags}>
                            {pkgs.map((p) => (
                                <Cell key={p.name}>
                                    {p.keywords.length > 0 ? (
                                        <div className="flex flex-wrap gap-1">
                                            {p.keywords.slice(0, 5).map((tag, idx) => (
                                                <span
                                                    key={idx}
                                                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                            {p.keywords.length > 5 && <span className="text-xs text-gray-500">+{p.keywords.length - 5}</span>}
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>
                    </tbody>
                </table>
            </div>

            <TrendChart packages={pkgs.map((p) => p.name)} />

            <ReadmeModal
                isOpen={readme.isOpen}
                onClose={() => setReadme((prev) => ({ ...prev, isOpen: false }))}
                content={readme.content}
                packageName={readme.packageName}
            />
        </>
    );
};

export const ComparisonTable = withQuery(ComparisonTableBase);
