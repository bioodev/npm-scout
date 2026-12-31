import React, { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, LineSeries } from 'lightweight-charts';
import { useQuery } from '@tanstack/react-query';
import { DownloadSimple, CaretDown } from '@phosphor-icons/react';
import { useTranslation } from '../../i18n/translations';
import { getTrends } from '../../lib/data';

interface TrendChartProps {
    packages: string[];
}

export const TrendChart: React.FC<TrendChartProps> = ({ packages }) => {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartWrapperRef = useRef<HTMLDivElement>(null);
    const [metric, setMetric] = useState<'downloads' | 'cdn'>('downloads');
    const [isDark, setIsDark] = useState(false);
    const [showExportMenu, setShowExportMenu] = useState(false);
    const t = useTranslation();

    const { data, isLoading } = useQuery({
        queryKey: ['trends', packages],
        queryFn: () => getTrends(packages),
        enabled: packages.length > 0,
        staleTime: 5 * 60 * 1000
    });

    // Detect dark mode
    useEffect(() => {
        const checkDark = () => document.documentElement.classList.contains('dark');
        setIsDark(checkDark());

        const observer = new MutationObserver(() => setIsDark(checkDark()));
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

        return () => observer.disconnect();
    }, []);

    // Export functions
    const exportPNG = () => {
        if (!chartContainerRef.current) return;

        try {
            // Get the canvas from the chart
            const canvas = chartContainerRef.current.querySelector('canvas');
            if (!canvas) return;

            // Create a temporary link to download
            const link = document.createElement('a');
            link.download = `trend-chart-${metric}-${new Date().toISOString().split('T')[0]}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            setShowExportMenu(false);
        } catch (error) {
            console.error('Error exporting PNG:', error);
        }
    };

    const exportSVG = async () => {
        if (!chartContainerRef.current) return;

        try {
            // Get the canvas from the chart
            const canvas = chartContainerRef.current.querySelector('canvas');
            if (!canvas) return;

            // Convert canvas to data URL
            const dataUrl = canvas.toDataURL('image/png');

            // Create SVG with embedded image
            const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
     width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}">
    <image width="${canvas.width}" height="${canvas.height}" xlink:href="${dataUrl}"/>
</svg>`;

            const blob = new Blob([svgContent], { type: 'image/svg+xml' });
            const link = document.createElement('a');
            link.download = `trend-chart-${metric}-${new Date().toISOString().split('T')[0]}.svg`;
            link.href = URL.createObjectURL(blob);
            link.click();
            URL.revokeObjectURL(link.href);
            setShowExportMenu(false);
        } catch (error) {
            console.error('Error exporting SVG:', error);
        }
    };

    const exportCSV = () => {
        if (!data) return;

        try {
            // Prepare CSV data
            const allDates = new Set<string>();
            const packageData: Record<string, Record<string, number>> = {};

            // Collect all dates and organize data by package
            data.forEach((pkg: any) => {
                const trendData = metric === 'downloads'
                    ? pkg.downloads
                    : pkg.cdn;

                packageData[pkg.name] = {};
                trendData.forEach((item: any) => {
                    allDates.add(item.date);
                    packageData[pkg.name][item.date] = item.count;
                });
            });

            // Sort dates
            const sortedDates = Array.from(allDates).sort();

            // Build CSV
            const headers = ['Date', ...data.map((pkg: any) => pkg.name)];
            const rows = sortedDates.map(date => {
                const row = [date];
                data.forEach((pkg: any) => {
                    row.push((packageData[pkg.name][date] || 0).toString());
                });
                return row.join(',');
            });

            const csv = [headers.join(','), ...rows].join('\n');

            // Download
            const blob = new Blob([csv], { type: 'text/csv' });
            const link = document.createElement('a');
            link.download = `trend-data-${metric}-${new Date().toISOString().split('T')[0]}.csv`;
            link.href = URL.createObjectURL(blob);
            link.click();
            URL.revokeObjectURL(link.href);
            setShowExportMenu(false);
        } catch (error) {
            console.error('Error exporting CSV:', error);
        }
    };

    useEffect(() => {
        if (!chartContainerRef.current || !data) return;

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: isDark ? '#A9B3AC' : '#55625D',
            },
            grid: {
                vertLines: { color: isDark ? '#26332E' : '#DDD6C8' },
                horzLines: { color: isDark ? '#26332E' : '#DDD6C8' },
            },
            width: chartContainerRef.current.clientWidth,
            height: 300,
            rightPriceScale: {
                borderVisible: false,
            },
            timeScale: {
                borderVisible: false,
            },
        });

        // Series: musgo, ámbar, terracota, azul pizarra, oliva (tokens --c-s1..s5)
        const colors = isDark
            ? ['#6FA595', '#F0B457', '#E0846A', '#8FB0CC', '#B3BB6A']
            : ['#2F5D50', '#C98A1B', '#B5553A', '#4A6B8A', '#7A8238'];

        data.forEach((pkg: any, index: number) => {
            const trendData = metric === 'downloads'
                ? pkg.downloads
                : pkg.cdn;

            if (trendData.length === 0) return;

            const lineSeries = chart.addSeries(LineSeries, {
                color: colors[index % colors.length],
                lineWidth: 2,
                title: pkg.name,
            });

            const sortedData = [...trendData]
                .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
                .map((item: any) => ({
                    time: item.date,
                    value: item.count,
                }));

            lineSeries.setData(sortedData);
        });

        chart.timeScale().fitContent();

        const handleResize = () => {
            if (chartContainerRef.current) {
                chart.applyOptions({ width: chartContainerRef.current.clientWidth });
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, [data, metric, isDark]);

    if (isLoading) {
        return (
            <div className="mt-8 p-4 bg-surface rounded-xl border border-line shadow-sm animate-pulse motion-reduce:animate-none min-h-[386px]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="h-6 w-32 bg-sunken rounded"></div>
                    <div className="flex gap-2">
                        <div className="h-8 w-24 bg-sunken rounded"></div>
                        <div className="h-8 w-24 bg-sunken rounded"></div>
                    </div>
                </div>
                <div className="h-[300px] w-full bg-sunken rounded"></div>
            </div>
        );
    }

    if (!data || data.length === 0 || data.every((p) => p.downloads.length === 0 && p.cdn.length === 0)) return null;

    return (
        <div ref={chartWrapperRef} className="mt-8 p-4 bg-surface rounded-xl border border-line shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-lg font-semibold text-ink">
                    {t.trendsTitle}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                    {/* Metric Switcher */}
                    <div className="flex bg-sunken rounded-lg p-1" role="group" aria-label={t.trendsTitle}>
                        <button
                            aria-pressed={metric === 'downloads'}
                            onClick={() => setMetric('downloads')}
                            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${metric === 'downloads'
                                ? 'bg-surface text-ink shadow-sm'
                                : 'text-muted hover:text-ink'
                                }`}
                        >
                            {t.metrics.downloads}
                        </button>
                        <button
                            aria-pressed={metric === 'cdn'}
                            onClick={() => setMetric('cdn')}
                            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${metric === 'cdn'
                                ? 'bg-surface text-ink shadow-sm'
                                : 'text-muted hover:text-ink'
                                }`}
                        >
                            {t.metrics.cdnHits}
                        </button>
                    </div>

                    {/* Export Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setShowExportMenu(!showExportMenu)}
                            onKeyDown={(e) => { if (e.key === 'Escape') setShowExportMenu(false); }}
                            aria-haspopup="menu"
                            aria-expanded={showExportMenu}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-ink bg-surface border border-line rounded-lg hover:bg-sunken transition-colors"
                        >
                            <DownloadSimple className="w-4 h-4" aria-hidden="true" />
                            {t.export}
                            <CaretDown className="w-3 h-3" aria-hidden="true" />
                        </button>

                        {showExportMenu && (
                            <>
                                {/* Backdrop to close menu */}
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setShowExportMenu(false)}
                                />

                                {/* Dropdown Menu */}
                                <div className="absolute right-0 mt-2 w-40 bg-surface border border-line rounded-lg shadow-lg z-20 overflow-hidden">
                                    <button
                                        onClick={exportPNG}
                                        className="w-full px-4 py-2 text-left text-sm text-ink hover:bg-sunken transition-colors"
                                    >
                                        {t.exportPng}
                                    </button>
                                    <button
                                        onClick={exportSVG}
                                        className="w-full px-4 py-2 text-left text-sm text-ink hover:bg-sunken transition-colors"
                                    >
                                        {t.exportSvg}
                                    </button>
                                    <button
                                        onClick={exportCSV}
                                        className="w-full px-4 py-2 text-left text-sm text-ink hover:bg-sunken transition-colors"
                                    >
                                        {t.exportCsv}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
            <div ref={chartContainerRef} className="w-full min-h-[300px]" role="img" aria-label={`${t.trendsTitle}: ${packages.join(', ')}`} />
        </div>
    );
};
