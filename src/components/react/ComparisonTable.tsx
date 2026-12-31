import { useRef, useState } from 'react';
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    DownloadSimple, Star, Calendar, Pulse, Cloud, Package, Tag, Globe, GithubLogo, ArrowUpRight, TrendUp, BookOpen, X,
    Trophy, Lightning, Clock, ArrowSquareOut, FileText, UploadSimple, Scales, Bug, ShieldCheck, WarningCircle, ArrowsClockwise, TreeStructure, Archive
} from '@phosphor-icons/react';
import type { ComponentType, ReactNode } from 'react';

import { withQuery } from './withQuery';
import { ReadmeModal } from './ReadmeModal';
import { Sparkline } from './Sparkline';
import { TrendChart } from './TrendChart';
import { useLanguage, useTranslation } from '../../i18n/translations';
import { navigate } from 'astro:transitions/client';
import { fetchReadme, getPackageData, getTrends, type PackageData } from '../../lib/data';
import { snapshot } from '../../lib/snapshot';
import { compareUrl } from '../../lib/packages';

const STALE_TIME = 5 * 60 * 1000;
const NA = <span className="text-subtle text-sm">N/A</span>;

const formatBytes = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(2)} MB` : `${(n / 1024).toFixed(1)} kB`);

const WinnerBadge = ({ label, color, icon: Icon }: { label: string; color: string; icon?: ComponentType<{ className?: string }> }) => (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${color} ml-2`}>
        {Icon && <Icon className="w-3 h-3" />}
        {label}
    </span>
);

const GREEN = 'bg-ok/15 text-ok';
const EMERALD = 'bg-ok/15 text-ok';
const WINNER = 'bg-accent text-on-accent';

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
        <td className="px-3 sm:px-6 py-4 whitespace-normal sm:whitespace-nowrap text-sm font-medium text-ink sticky left-0 bg-surface z-10 group">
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

/** Esqueleto con altura estable (tabla + gráfico) mientras llegan los datos: evita saltos de diseño (CLS). */
export const TableSkeleton = () => {
    const t = useTranslation();
    return (
        <div role="status" aria-live="polite" className="animate-pulse motion-reduce:animate-none">
            <span className="sr-only">{t.loading}</span>
            <div className="mb-3 h-[34px]"></div>
            <div className="h-[620px] rounded-xl border border-line bg-surface"></div>
            <div className="mt-8 h-[386px] rounded-xl border border-line bg-surface"></div>
        </div>
    );
};

const ComparisonTableBase = ({ packages }: { packages: string[] }) => {
    const t = useTranslation();
    const lang = useLanguage();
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
        return <TableSkeleton />;
    }

    const visible = entries.filter((e) => !removed.includes(e.name));
    const missing = visible.filter((e) => !e.data).map((e) => e.name);
    const pkgs = visible.map((e) => e.data).filter((d): d is PackageData => !!d);

    const handleRemove = (name: string) => {
        const rest = packages.filter((p) => p !== name);
        void navigate(rest.length > 0 ? compareUrl(rest) : '/');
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
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-accent bg-accent/15 p-3 text-sm text-ink">
            <WarningCircle className="w-4 h-4 mt-0.5 shrink-0" />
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
                    <p className="text-muted">{t.noPackages}</p>
                    <a href="/" className="text-primary hover:underline mt-2 inline-block">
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
    const dependentsWinner = best((p) => p.dependents?.repos);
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
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-primary border border-line rounded-lg hover:bg-primary/10 disabled:opacity-50 transition-colors"
                >
                    <ArrowsClockwise className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
                    {refreshing ? t.refreshing : t.refreshData}
                </button>
            </div>
            <div className="overflow-x-auto rounded-xl border border-line bg-surface shadow-sm">
                {/* En pantallas angostas la tabla no se comprime: mantiene un ancho mínimo por paquete y se desplaza en horizontal. */}
                <table className="w-full text-left border-collapse table-fixed" style={{ minWidth: `${9 + pkgs.length * 15}rem` }}>
                    <thead>
                        <tr className="bg-paper border-b border-line">
                            <th className="p-3 sm:p-4 w-36 sm:w-48 font-semibold text-muted shrink-0 sticky left-0 bg-paper z-20">{t.metric}</th>
                            {pkgs.map((pkg) => (
                                <th key={pkg.name} className="p-3 sm:p-4 w-auto">
                                    <div className="flex items-start justify-between">
                                        <div className="text-lg font-bold text-ink flex items-center gap-2 break-all">
                                            {pkg.name}
                                            <a
                                                href={pkg.npmUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-subtle hover:text-[#CB3837] transition-colors"
                                                title={t.viewOnNpm}
                                                aria-label={`${t.viewOnNpm}: ${pkg.name}`}
                                            >
                                                <ArrowSquareOut className="w-4 h-4" aria-hidden="true" />
                                            </a>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => openReadme(pkg)}
                                                className="p-1.5 text-subtle hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                                title={t.viewReadme}
                                                aria-label={`${t.viewReadme}: ${pkg.name}`}
                                            >
                                                <BookOpen className="w-4 h-4" aria-hidden="true" />
                                            </button>
                                            <button
                                                onClick={() => handleRemove(pkg.name)}
                                                className="p-1.5 text-subtle hover:text-bad hover:bg-bad/10 rounded-lg transition-colors"
                                                title={t.removePackage}
                                                aria-label={`${t.removePackage}: ${pkg.name}`}
                                            >
                                                <X className="w-4 h-4" aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                    {pkg.archived && (
                                        <div
                                            className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-bad/15 text-bad"
                                            title={t.archivedRepoHint}
                                        >
                                            <Archive className="w-3.5 h-3.5 shrink-0" />
                                            {t.archivedRepo}
                                        </div>
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                        <Row icon={FileText} label={t.description}>
                            {pkgs.map((p) => (
                                <Cell key={p.name}>
                                    <p className="text-sm text-muted font-normal text-balance">{p.description}</p>
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Scales} label={t.metrics.license}>
                            {pkgs.map((p) => (
                                <Cell key={p.name}>
                                    {p.license ? (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sunken text-ink border border-line">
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
                                            <span className="font-medium text-ink">{p.stars.toLocaleString(lang)}</span>
                                            {i === starsWinner && <WinnerBadge label={t.badges.mostStarred} color={WINNER} icon={Star} />}
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={DownloadSimple} label={t.metrics.downloads} tooltip={t.tooltips.downloads}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.downloads ? (
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-ink">{p.downloads.yearly.toLocaleString(lang)}</span>
                                                <span className="text-xs text-muted">{t.perYear}</span>
                                                {i === dlWinner && <WinnerBadge label={t.badges.mostPopular} color={WINNER} icon={Trophy} />}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-ink">{p.downloads.monthly.toLocaleString(lang)}</span>
                                                <span className="text-xs text-muted">{t.perMonth}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-ink">{p.downloads.weekly.toLocaleString(lang)}</span>
                                                <span className="text-xs text-muted">{t.perWeek}</span>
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
                                                <span className="font-medium text-ink">{p.jsDelivrHits.toLocaleString(lang)}</span>
                                                <span className="text-xs text-muted">{t.perYear}</span>
                                                {i === cdnWinner && p.jsDelivrHits > 0 && <WinnerBadge label={t.badges.mostUsed} color={WINNER} icon={Cloud} />}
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

                        <Row icon={TreeStructure} label={t.metrics.dependents} tooltip={t.tooltips.dependents}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.dependents ? (
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-ink">{p.dependents.packages.toLocaleString(lang)}</span>
                                                <span className="text-xs text-muted">{t.dependentPackages}</span>
                                                {i === dependentsWinner && <WinnerBadge label={t.badges.mostUsed} color={WINNER} icon={TreeStructure} />}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-ink">{p.dependents.repos.toLocaleString(lang)}</span>
                                                <span className="text-xs text-muted">{t.dependentRepos}</span>
                                            </div>
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Pulse} label={t.metrics.maintenance} tooltip={t.tooltips.maintenance}>
                            {pkgs.map((p, i) => {
                                const ts = time(p);
                                if (ts === null) return <Cell key={p.name}>{NA}</Cell>;
                                const days = (now - ts) / 86400000;
                                let status = { text: t.status.active, color: GREEN };
                                if (days > 365) status = { text: t.status.inactive, color: 'bg-bad/15 text-bad' };
                                else if (days > 180) status = { text: t.status.stable, color: 'bg-info/15 text-info' };
                                else if (days < 30) status = { text: t.status.recentUpdate, color: EMERALD };
                                return (
                                    <Cell key={p.name}>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.color}`}>{status.text}</span>
                                            {i === recentWinner && <WinnerBadge label={t.badges.mostRecent} color={WINNER} icon={Clock} />}
                                        </div>
                                    </Cell>
                                );
                            })}
                        </Row>

                        <Row icon={Calendar} label={t.metrics.lastUpdate}>
                            {pkgs.map((p) => (
                                <Cell key={p.name} className="whitespace-nowrap text-sm text-muted">
                                    {p.lastUpdate ? new Date(p.lastUpdate).toLocaleDateString(lang) : t.notAvailable}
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

                        <Row icon={Lightning} label={t.metrics.minGzip} tooltip={t.tooltips.minGzip}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.bundle ? (
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-ink">{formatBytes(p.bundle.gzip)}</span>
                                                <span className="text-xs text-muted">{t.gzip}</span>
                                                {i === gzipWinner && <WinnerBadge label={t.badges.smallest} color={WINNER} icon={Lightning} />}
                                            </div>
                                            <div className="text-xs text-muted">
                                                {formatBytes(p.bundle.min)} {t.minified}
                                            </div>
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={UploadSimple} label={t.metrics.publishedSize} tooltip={t.tooltips.publishedSize}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.unpackedSize ? (
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-ink">{formatBytes(p.unpackedSize)}</span>
                                                {i === sizeWinner && <WinnerBadge label={t.badges.smallest} color={WINNER} icon={Lightning} />}
                                            </div>
                                            {p.fileCount ? (
                                                <div className="text-xs text-muted">
                                                    {p.fileCount.toLocaleString(lang)} {t.totalFiles.toLowerCase()}
                                                </div>
                                            ) : null}
                                        </div>
                                    ) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={WarningCircle} label={t.metrics.openIssues}>
                            {pkgs.map((p) => (
                                <Cell key={p.name} className="font-medium text-ink">
                                    {p.openIssues !== null ? p.openIssues.toLocaleString(lang) : NA}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={Bug} label={t.metrics.vulnerabilities} tooltip={t.tooltips.vulnerabilities}>
                            {pkgs.map((p, i) => (
                                <Cell key={p.name}>
                                    {p.vulnerabilities !== null ? (
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`font-medium ${p.vulnerabilities === 0 ? 'text-ok' : 'text-bad'}`}>
                                                {p.vulnerabilities === 0 ? t.noVulnerabilities : `${p.vulnerabilities} ${t.vulnerabilitiesCount}`}
                                            </span>
                                            {i === vulnWinner && p.vulnerabilities === 0 && pkgs.some((o) => (o.vulnerabilities ?? 0) > 0) && (
                                                <WinnerBadge label={t.badges.safest} color={WINNER} icon={ShieldCheck} />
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
                                            <span className={`font-medium ${p.scorecard >= 7 ? 'text-ok' : p.scorecard >= 4 ? 'text-warn' : 'text-bad'}`}>
                                                {p.scorecard.toFixed(1)}
                                            </span>
                                            <span className="text-xs text-muted">/ 10</span>
                                            {i === scoreWinner && <WinnerBadge label={t.badges.safest} color={WINNER} icon={ShieldCheck} />}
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
                                            className="text-primary hover:underline"
                                        >
                                            @{p.jsr.scope}/{p.jsr.name}
                                            {p.jsr.score !== null && <span className="ml-2 text-xs text-muted">{p.jsr.score}%</span>}
                                        </a>
                                    ) : (
                                        <span className="text-subtle">-</span>
                                    )}
                                </Cell>
                            ))}
                        </Row>

                        <Row icon={ArrowSquareOut} label={t.metrics.links}>
                            {pkgs.map((p) => {
                                const links: { href: string | null; label: string; icon: ComponentType<{ className?: string }> }[] = [
                                    { href: p.homepage, label: 'Website', icon: Globe },
                                    { href: p.repositoryUrl, label: 'Repository', icon: GithubLogo },
                                    { href: p.npmUrl, label: 'npm', icon: Package },
                                    { href: `https://npmtrends.com/${p.name}`, label: 'Trends', icon: TrendUp },
                                    { href: `https://www.jsdelivr.com/package/npm/${p.name}`, label: 'jsDelivr', icon: Cloud },
                                    { href: `https://osv.dev/list?q=${encodeURIComponent(p.name)}&ecosystem=npm`, label: 'OSV', icon: Bug }
                                ];
                                return (
                                    <Cell key={p.name}>
                                        <div className="flex flex-col gap-2 text-sm">
                                            {links.filter((l) => l.href).map((l) => (
                                                <a key={l.label} href={l.href!} target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-2">
                                                    <l.icon className="w-4 h-4 text-muted" /> {l.label} <ArrowUpRight className="w-3 h-3" />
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
                                                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary border border-primary"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                            {p.keywords.length > 5 && <span className="text-xs text-muted">+{p.keywords.length - 5}</span>}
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
