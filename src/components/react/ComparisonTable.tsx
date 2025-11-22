import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Star, GitPullRequest, Calendar, Shield, Activity, Cloud, Box, Package, ShieldCheck, GitCommit, AlertCircle, Users, Tag, Globe, Github, ArrowUpRight, TrendingUp, BookOpen, X, Trophy, Zap, Clock, ExternalLink, FileText, HardDrive, Upload, FolderOpen, Scale } from 'lucide-react';

interface ComparisonTableProps {
    packages: string[];
}

import { withQuery } from './withQuery';
import { ReadmeModal } from './ReadmeModal';
import { Sparkline } from './Sparkline';
import { TrendChart } from './TrendChart';
import { useTranslation } from '../../i18n/translations';
import { CACHE_STALE_TIME } from '../../config/cache';

const ComparisonTableBase = ({ packages }: { packages: string[] }) => {
    const t = useTranslation();
    const { data, isLoading, error } = useQuery({
        queryKey: ['compare', packages],
        queryFn: async () => {
            // Get current language from localStorage
            const language = localStorage.getItem('language') || 'en';

            const res = await fetch('/api/compare', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ packages, language })
            });
            if (!res.ok) throw new Error('Failed to fetch comparison data');
            return res.json();
        },
        enabled: packages.length > 0,
        staleTime: CACHE_STALE_TIME
    });
    const [removedPackages, setRemovedPackages] = useState<string[]>([]);
    const [selectedReadme, setSelectedReadme] = useState<string | null>(null);
    const [readmeState, setReadmeState] = useState<{ isOpen: boolean; content: string; packageName: string }>({
        isOpen: false,
        content: '',
        packageName: ''
    });

    const handleRemovePackage = (pkgName: string) => {
        const currentUrl = new URL(window.location.href);
        const pathParts = currentUrl.pathname.split('/').filter(Boolean);

        if (pathParts[0] === 'compare' && pathParts[1]) {
            // Parse packages from URL - they are separated by +
            const currentPackages = pathParts[1].split('+');
            // Filter out the package being removed
            const newPackages = currentPackages.filter(p => p !== pkgName);

            if (newPackages.length > 0) {
                window.location.href = `/ compare / ${newPackages.join('+')} `;
            } else {
                window.location.href = '/';
            }
        }
    };

    const openReadme = (pkg: any) => {
        setReadmeState({
            isOpen: true,
            content: pkg.readme || '',
            packageName: pkg.name
        });
    };

    // Helper component for winner badges
    const WinnerBadge = ({ label, color, icon: Icon }: { label: string; color: string; icon?: any }) => (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${color} ml-2`}>
            {Icon && <Icon className="w-3 h-3" />}
            {label}
        </span>
    );

    // Helper functions to determine winners
    const getWinnerIndex = (packages: any[], getValue: (pkg: any) => number, preferLower = false) => {
        if (packages.length === 0) return -1;
        const values = packages.map(getValue);
        const validValues = values.filter(v => v !== null && v !== undefined && !isNaN(v));
        if (validValues.length === 0) return -1;

        const targetValue = preferLower ? Math.min(...validValues) : Math.max(...validValues);
        return values.findIndex(v => v === targetValue);
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <p className="text-red-500">Error loading comparison data. Please try again.</p>
            </div>
        );
    }

    if (!data?.comparison?.packages) return null;

    const visiblePackages = data.comparison.packages.filter((pkg: any) => !removedPackages.includes(pkg.name));

    if (visiblePackages.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">{t.noPackages}</p>
                <a href="/" className="text-indigo-600 dark:text-indigo-400 hover:underline mt-2 inline-block">
                    {t.goBack}
                </a>
            </div>
        );
    }

    return (
        <>
            <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
                <table className="w-full text-left border-collapse table-fixed">
                    <thead>
                        <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-800">
                            <th className="p-3 sm:p-4 w-48 font-semibold text-gray-600 dark:text-gray-300 shrink-0">{t.metric}</th>
                            {visiblePackages.map((pkg: any) => (
                                <th key={pkg.name} className="p-3 sm:p-4 w-auto">
                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <div className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                                    {pkg.name}
                                                    <a
                                                        href={pkg.links?.npm || '#'}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-gray-400 hover:text-[#CB3837] transition-colors"
                                                        title={t.viewOnNpm}
                                                    >
                                                        <ExternalLink className="w-4 h-4" />
                                                    </a>
                                                </div>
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
                                                    onClick={() => handleRemovePackage(pkg.name)}
                                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                    title={t.removePackage}
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                        {/* Description */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <FileText className="w-4 h-4" />
                                    {t.description}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any) => (
                                <td key={pkg.name} className="p-3 sm:p-4">
                                    <p className="text-sm text-gray-600 dark:text-gray-400 font-normal text-balance">
                                        {pkg.description}
                                    </p>
                                </td>
                            ))}
                        </tr>

                        {/* License */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Scale className="w-4 h-4" />
                                    {t.metrics.license}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any) => (
                                <td key={pkg.name} className="p-3 sm:p-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700">
                                        {pkg.license}
                                    </span>
                                </td>
                            ))}
                        </tr>

                        {/* GitHub Stars */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Star className="w-4 h-4" />
                                    {t.metrics.stars}
                                </div>
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                                    {t.tooltips.stars}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any, idx: number) => {
                                const winnerIdx = getWinnerIndex(visiblePackages, (p: any) => p.stars);
                                const isWinner = idx === winnerIdx;
                                return (
                                    <td key={pkg.name} className="p-3 sm:p-4">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-medium text-gray-900 dark:text-gray-100">{pkg.stars.toLocaleString()}</span>
                                            {isWinner && <WinnerBadge label={t.badges.mostStarred} color="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" icon={Star} />}
                                        </div>
                                    </td>
                                );
                            })}
                        </tr>

                        {/* Downloads - Most Important */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Download className="w-4 h-4" />
                                    {t.metrics.downloads}
                                </div>
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                                    {t.tooltips.downloads}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any, idx: number) => {
                                const winnerIdx = getWinnerIndex(visiblePackages, (p: any) => p.downloads.yearly);
                                return (
                                    <td key={pkg.name} className="p-3 sm:p-4">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-gray-900 dark:text-gray-100">{(pkg.downloads?.yearly || 0).toLocaleString()}</span>
                                                <span className="text-xs text-gray-500">{t.perYear}</span>
                                                {idx === winnerIdx && <WinnerBadge label={t.badges.mostPopular} color="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" icon={Trophy} />}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-gray-700 dark:text-gray-300">{(pkg.downloads?.monthly || 0).toLocaleString()}</span>
                                                <span className="text-xs text-gray-500">{t.perMonth}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-gray-700 dark:text-gray-300">{(pkg.downloads?.weekly || 0).toLocaleString()}</span>
                                                <span className="text-xs text-gray-500">{t.perWeek}</span>
                                            </div>
                                            {pkg.downloads?.trends && (
                                                <div className="mt-2">
                                                    <Sparkline data={pkg.downloads.trends} width={120} height={30} color="auto" />
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                );
                            })}
                        </tr>
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Cloud className="w-4 h-4" />
                                    {t.metrics.cdnHits}
                                </div>
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                                    {t.tooltips.cdnHits}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any, idx: number) => {
                                const winnerIdx = getWinnerIndex(visiblePackages, (p: any) => p.jsDelivr?.hits?.total || p.jsDelivr?.hits || 0);
                                const isWinner = idx === winnerIdx && (pkg.jsDelivr?.hits?.total || pkg.jsDelivr?.hits || 0) > 0;
                                return (
                                    <td key={pkg.name} className="p-3 sm:p-4">
                                        {pkg.jsDelivr ? (
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="font-medium text-gray-900 dark:text-gray-100">
                                                        {(pkg.jsDelivr.hits?.total || pkg.jsDelivr.hits || 0).toLocaleString()}
                                                    </span>
                                                    <span className="text-xs text-gray-500">{t.perYear}</span>
                                                    {isWinner && <WinnerBadge label={t.badges.mostUsed} color="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" icon={Cloud} />}
                                                </div>
                                                {pkg.jsDelivr.trends && (
                                                    <div className="mt-2">
                                                        <Sparkline data={pkg.jsDelivr.trends} width={120} height={30} color="auto" />
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 text-sm">N/A</span>
                                        )}
                                    </td>
                                );
                            })}
                        </tr>


                        {/* Maintenance */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Activity className="w-4 h-4" />
                                    {t.metrics.maintenance}
                                </div>
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                                    {t.tooltips.maintenance}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any, idx: number) => {
                                const daysSinceUpdate = (Date.now() - new Date(pkg.lastUpdate).getTime()) / (1000 * 60 * 60 * 24);
                                let status = { text: t.status.active, color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' };

                                if (daysSinceUpdate > 365) {
                                    status = { text: t.status.inactive, color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' };
                                } else if (daysSinceUpdate > 180) {
                                    status = { text: t.status.stable, color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' };
                                } else if (daysSinceUpdate < 30) {
                                    status = { text: t.status.recentUpdate, color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' };
                                }

                                const winnerIdx = getWinnerIndex(visiblePackages, (p: any) => -(Date.now() - new Date(p.lastUpdate).getTime()));
                                const isWinner = idx === winnerIdx;

                                return (
                                    <td key={pkg.name} className="p-3 sm:p-4">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`inline - flex items - center px - 2.5 py - 0.5 rounded - full text - xs font - medium ${status.color} `}>
                                                {status.text}
                                            </span>
                                            {isWinner && <WinnerBadge label={t.badges.mostRecent} color="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" icon={Clock} />}
                                        </div>
                                    </td>
                                );
                            })}
                        </tr>

                        {/* Last Update */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    {t.metrics.lastUpdate}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any, idx: number) => {
                                const date = pkg.lastUpdate ? new Date(pkg.lastUpdate) : null;
                                const winnerIdx = getWinnerIndex(visiblePackages, (p: any) => p.lastUpdate ? new Date(p.lastUpdate).getTime() : 0);
                                const isWinner = idx === winnerIdx && date;
                                return (
                                    <td key={pkg.name} className="p-3 sm:p-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        <div className="flex items-center gap-2">
                                            <span>{date ? date.toLocaleDateString() : t.notAvailable}</span>
                                            {isWinner && <WinnerBadge label={t.badges.mostRecent} color="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" icon={Clock} />}
                                        </div>
                                    </td>
                                );
                            })}
                        </tr>

                        {/* Latest Release */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Tag className="w-4 h-4" />
                                    {t.metrics.version}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any) => (
                                <td key={pkg.name} className="p-3 sm:p-4">
                                    <div className="flex flex-col">
                                        <span className="font-medium">{pkg.version}</span>
                                    </div>
                                </td>
                            ))}
                        </tr>

                        {/* Bundle Size */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Zap className="w-4 h-4" />
                                    {t.metrics.bundleSize}
                                </div>
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 bg-gray-900 text-white text-xs rounded py-2 px-3 whitespace-normal w-64">
                                    <strong>Bundle Size (min+gzip):</strong> Tamaño agregado al bundle frontend. Útil para optimizar la carga en navegadores.
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any, idx: number) => {
                                const winnerIdx = getWinnerIndex(visiblePackages, (p: any) => p.bundleSize?.gzip || Infinity, true);
                                const isWinner = idx === winnerIdx && pkg.bundleSize;
                                return (
                                    <td key={pkg.name} className="p-3 sm:p-4">
                                        {pkg.bundleSize ? (
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="font-medium text-gray-900 dark:text-gray-100">{(pkg.bundleSize.gzip / 1024).toFixed(1)} kB</span>
                                                    <span className="text-xs text-gray-500">{t.gzip}</span>
                                                    {isWinner && <WinnerBadge label={t.badges.smallest} color="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" icon={Zap} />}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {(pkg.bundleSize.size / 1024).toFixed(1)} kB {t.minified}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 text-sm">N/A</span>
                                        )}
                                    </td>
                                );
                            })}
                        </tr>

                        {/* Unpacked Size */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Package className="w-4 h-4" />
                                    {t.unpackedSize}
                                </div>
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 bg-gray-900 text-white text-xs rounded py-2 px-3 whitespace-normal w-64">
                                    <strong>Unpacked Size:</strong> Tamaño de archivos publicados en NPM sin dependencias. Información básica del paquete.
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any, idx: number) => {
                                const winnerIdx = getWinnerIndex(visiblePackages, (p: any) => p.unpackedSize || 0, true);
                                const isWinner = idx === winnerIdx && pkg.unpackedSize;
                                return (
                                    <td key={pkg.name} className="p-3 sm:p-4">
                                        {pkg.unpackedSize ? (
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-gray-900 dark:text-gray-100">
                                                    {(pkg.unpackedSize / 1024).toFixed(2)} KB
                                                </span>
                                                {isWinner && <WinnerBadge label={t.badges.smallest} color="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" icon={Zap} />}
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 text-sm">N/A</span>
                                        )}
                                    </td>
                                );
                            })}
                        </tr>

                        {/* Publish Size (PackagePhobia) */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Upload className="w-4 h-4" />
                                    {t.publishSize}
                                </div>
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 bg-gray-900 text-white text-xs rounded py-2 px-3 whitespace-normal w-64">
                                    <strong>Publish Size:</strong> Tamaño del paquete publicado (sin dependencias). Similar a Unpacked Size pero medido por PackagePhobia.
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any, idx: number) => {
                                const winnerIdx = getWinnerIndex(visiblePackages, (p: any) => p.packagePhobia?.publishSize || 0, true);
                                const isWinner = idx === winnerIdx && pkg.packagePhobia?.publishSize;
                                return (
                                    <td key={pkg.name} className="p-3 sm:p-4">
                                        {pkg.packagePhobia?.publishSizePretty ? (
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-gray-900 dark:text-gray-100">
                                                    {pkg.packagePhobia.publishSizePretty}
                                                </span>
                                                {isWinner && <WinnerBadge label={t.badges.smallest} color="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" icon={Zap} />}
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 text-sm">N/A</span>
                                        )}
                                    </td>
                                );
                            })}
                        </tr>

                        {/* Install Size (PackagePhobia) */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <HardDrive className="w-4 h-4" />
                                    {t.installSize}
                                </div>
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 bg-gray-900 text-white text-xs rounded py-2 px-3 whitespace-normal w-64">
                                    <strong>Install Size:</strong> Tamaño total instalado CON todas las dependencias. Muestra el costo real en disco al instalar el paquete.
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any, idx: number) => {
                                const winnerIdx = getWinnerIndex(visiblePackages, (p: any) => p.packagePhobia?.installSize || 0, true);
                                const isWinner = idx === winnerIdx && pkg.packagePhobia?.installSize;
                                return (
                                    <td key={pkg.name} className="p-3 sm:p-4">
                                        {pkg.packagePhobia?.installSizePretty ? (
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-gray-900 dark:text-gray-100">
                                                    {pkg.packagePhobia.installSizePretty}
                                                </span>
                                                {isWinner && <WinnerBadge label={t.badges.smallest} color="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" icon={Zap} />}
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 text-sm">N/A</span>
                                        )}
                                    </td>
                                );
                            })}
                        </tr>







                        {/* Total Files */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <FolderOpen className="w-4 h-4" />
                                    {t.totalFiles}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any) => (
                                <td key={pkg.name} className="p-3 sm:p-4">
                                    {pkg.fileCount ? (
                                        <span className="font-medium text-gray-900 dark:text-gray-100">
                                            {pkg.fileCount.toLocaleString()}
                                        </span>
                                    ) : (
                                        <span className="text-gray-400 text-sm">N/A</span>
                                    )}
                                </td>
                            ))}
                        </tr>



                        {/* Open Issues */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    {t.metrics.openIssues}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any) => (
                                <td key={pkg.name} className="p-3 sm:p-4 font-medium text-gray-900 dark:text-gray-100">
                                    {pkg.openIssues.toLocaleString()}
                                </td>
                            ))}
                        </tr>

                        {/* Supply Chain Security */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Shield className="w-4 h-4" />
                                    {t.metrics.security}
                                </div>
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                                    {t.tooltips.security}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any) => (
                                <td key={pkg.name} className="p-3 sm:p-4">
                                    {typeof pkg.snykScore === 'number' ? (
                                        <div className="flex items-center gap-2">
                                            <span className={`font - medium ${pkg.snykScore >= 90 ? 'text-green-600 dark:text-green-400' :
                                                pkg.snykScore >= 70 ? 'text-yellow-600 dark:text-yellow-400' :
                                                    'text-red-600 dark:text-red-400'
                                                } `}>
                                                {pkg.snykScore}
                                            </span>
                                            <span className="text-xs text-gray-500">/ 100</span>
                                        </div>
                                    ) : (
                                        <span className="text-gray-400 text-sm">N/A</span>
                                    )}
                                </td>
                            ))}
                        </tr >


                        {/* JSR Score */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Trophy className="w-4 h-4" />
                                    {t.metrics.jsr}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any) => (
                                <td key={pkg.name} className="p-3 sm:p-4">
                                    {pkg.jsr?.score ? (
                                        <div className="flex flex-col">
                                            <span className="font-medium">{pkg.jsr.score.toFixed(2)}</span>
                                            <span className="text-xs text-gray-500">
                                                {pkg.jsr.rank} / {pkg.jsr.totalPackages}
                                            </span>
                                        </div>
                                    ) : <span className="text-gray-400">-</span>}
                                </td>
                            ))}
                        </tr>
                        {/* Links */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <ExternalLink className="w-4 h-4" />
                                    {t.metrics.links}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any) => (
                                <td key={pkg.name} className="p-3 sm:p-4">
                                    <div className="flex flex-col gap-2 text-sm">
                                        {pkg.links?.homepage && (
                                            <a href={pkg.links.homepage} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-2">
                                                <Globe className="w-4 h-4 text-gray-500" /> Website <ArrowUpRight className="w-3 h-3" />
                                            </a>
                                        )}
                                        {pkg.links?.repository && (
                                            <a href={pkg.links.repository} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-2">
                                                <Github className="w-4 h-4 text-gray-500" /> Repository <ArrowUpRight className="w-3 h-3" />
                                            </a>
                                        )}
                                        {pkg.links?.npm && (
                                            <a href={pkg.links.npm} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-2">
                                                <Package className="w-4 h-4 text-gray-500" /> NPM <ArrowUpRight className="w-3 h-3" />
                                            </a>
                                        )}
                                        {pkg.links?.snyk && (
                                            <a href={pkg.links.snyk} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-2">
                                                <Shield className="w-4 h-4 text-gray-500" /> Security (Snyk) <ArrowUpRight className="w-3 h-3" />
                                            </a>
                                        )}
                                        {pkg.links?.npmtrends && (
                                            <a href={pkg.links.npmtrends} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-2">
                                                <TrendingUp className="w-4 h-4 text-gray-500" /> Trends <ArrowUpRight className="w-3 h-3" />
                                            </a>
                                        )}
                                        {pkg.links?.bundlephobia && (
                                            <a href={pkg.links.bundlephobia} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-2">
                                                <Box className="w-4 h-4 text-gray-500" /> Bundlephobia <ArrowUpRight className="w-3 h-3" />
                                            </a>
                                        )}
                                        {pkg.links?.jsdelivr && (
                                            <a href={pkg.links.jsdelivr} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-2">
                                                <Cloud className="w-4 h-4 text-gray-500" /> jsDelivr <ArrowUpRight className="w-3 h-3" />
                                            </a>
                                        )}
                                        {pkg.links?.jsr && (
                                            <a href={pkg.links.jsr} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-2">
                                                <Package className="w-4 h-4 text-gray-500" /> JSR <ArrowUpRight className="w-3 h-3" />
                                            </a>
                                        )}
                                    </div>
                                </td>
                            ))}
                        </tr>
                        {/* Tags/Keywords */}
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 sticky left-0 bg-white dark:bg-gray-900 z-10 group">
                                <div className="flex items-center gap-2">
                                    <Tag className="w-4 h-4" />
                                    {t.tags}
                                </div>
                            </td>
                            {visiblePackages.map((pkg: any) => (
                                <td key={pkg.name} className="p-3 sm:p-4">
                                    {pkg.keywords && pkg.keywords.length > 0 ? (
                                        <div className="flex flex-wrap gap-1">
                                            {pkg.keywords.slice(0, 5).map((tag: string, idx: number) => (
                                                <span
                                                    key={idx}
                                                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800"
                                                    title={t.exploreTag}
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                            {pkg.keywords.length > 5 && (
                                                <span className="text-xs text-gray-500">+{pkg.keywords.length - 5}</span>
                                            )}
                                        </div>
                                    ) : (
                                        <span className="text-gray-400 text-sm">N/A</span>
                                    )}
                                </td>
                            ))}
                        </tr>
                    </tbody >
                </table >
            </div >

            {/* Related Packages Section */}
            {visiblePackages.some((pkg: any) => pkg.relatedPackages?.packages?.length > 0) && (
                <div className="mt-8 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Package className="w-5 h-5" />
                        {t.relatedPackages}
                    </h3>
                    <div className="space-y-6">
                        {visiblePackages.filter((pkg: any) => pkg.relatedPackages?.packages?.length > 0).map((pkg: any) => (
                            <div key={pkg.name} className="border-l-4 border-indigo-500 pl-4">
                                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                                    {t.alternatives} {t.and.toLowerCase()} {pkg.name}
                                </h4>
                                <div className="flex flex-wrap gap-2 mb-3">
                                    {pkg.relatedPackages.packages.map((relatedPkg: string) => {
                                        // Get all current package names
                                        const currentPackages = visiblePackages.map((p: any) => p.name);
                                        // Add the related package if not already in comparison
                                        const newPackages = currentPackages.includes(relatedPkg)
                                            ? currentPackages
                                            : [...currentPackages, relatedPkg];

                                        return (
                                            <a
                                                key={relatedPkg}
                                                href={`/ compare / ${newPackages.join('+')} `}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors text-sm font-medium"
                                            >
                                                {relatedPkg}
                                                <ArrowUpRight className="w-3 h-3" />
                                            </a>
                                        );
                                    })}
                                </div>
                                {pkg.relatedPackages.description && (
                                    <div
                                        className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed prose prose-sm dark:prose-invert max-w-none prose-a:text-indigo-600 dark:prose-a:text-indigo-400 prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900 dark:prose-strong:text-white"
                                        dangerouslySetInnerHTML={{
                                            __html: pkg.relatedPackages.description
                                                .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
                                                .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs">$1</code>')
                                                .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
                                                .replace(/\n\n/g, '</p><p class="mt-2">')
                                                .replace(/^(.+)$/, '<p>$1</p>')
                                        }}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <TrendChart packages={visiblePackages.map((p: any) => p.name)} />

            <ReadmeModal
                isOpen={readmeState.isOpen}
                onClose={() => setReadmeState(prev => ({ ...prev, isOpen: false }))}
                content={readmeState.content}
                packageName={readmeState.packageName}
            />
        </>
    );
}

export const ComparisonTable = withQuery(ComparisonTableBase);
