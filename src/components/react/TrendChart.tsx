import React, { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, LineSeries } from 'lightweight-charts';
import { useQuery } from '@tanstack/react-query';
import { Download, ChevronDown } from 'lucide-react';
import { useTranslation } from '../../i18n/translations';
import { CACHE_STALE_TIME } from '../../config/cache';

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
        queryFn: async () => {
            const res = await fetch('/api/trends', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ packages })
            });
            if (!res.ok) throw new Error('Failed to fetch trends');
            return res.json();
        },
        enabled: packages.length > 0,
        staleTime: CACHE_STALE_TIME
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
        if (!data?.trends) return;

        try {
            // Prepare CSV data
            const allDates = new Set<string>();
            const packageData: Record<string, Record<string, number>> = {};

            // Collect all dates and organize data by package
            data.trends.forEach((pkg: any) => {
                const trendData = metric === 'downloads'
                    ? pkg.downloads.trends
                    : pkg.jsDelivr?.trends || [];

                packageData[pkg.name] = {};
                trendData.forEach((item: any) => {
                    allDates.add(item.date);
                    packageData[pkg.name][item.date] = item.count;
                });
            });

            // Sort dates
            const sortedDates = Array.from(allDates).sort();

            // Build CSV
            const headers = ['Date', ...data.trends.map((pkg: any) => pkg.name)];
            const rows = sortedDates.map(date => {
                const row = [date];
                data.trends.forEach((pkg: any) => {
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
        if (!chartContainerRef.current || !data?.trends) return;

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: isDark ? '#9ca3af' : '#4b5563',
            },
            grid: {
                vertLines: { color: isDark ? '#374151' : '#e5e7eb' },
                horzLines: { color: isDark ? '#374151' : '#e5e7eb' },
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

        const colors = [
            '#4f46e5', // indigo-600
            '#ef4444', // red-500
            '#10b981', // emerald-500
            '#f59e0b', // amber-500
            '#8b5cf6', // violet-500
        ];

        data.trends.forEach((pkg: any, index: number) => {
            const trendData = metric === 'downloads'
                ? pkg.downloads.trends
                : pkg.jsDelivr?.trends || [];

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
            <div className="mt-8 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm animate-pulse">
                <div className="flex items-center justify-between mb-4">
                    <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    <div className="flex gap-2">
                        <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    </div>
                </div>
                <div className="h-[300px] w-full bg-gray-100 dark:bg-gray-800 rounded"></div>
            </div>
        );
    }

    if (!data?.trends || data.trends.length === 0) return null;

    return (
        <div ref={chartWrapperRef} className="mt-8 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {t.trendsTitle}
                </h3>
                <div className="flex items-center gap-2">
                    {/* Metric Switcher */}
                    <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                        <button
                            onClick={() => setMetric('downloads')}
                            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${metric === 'downloads'
                                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                }`}
                        >
                            {t.metrics.downloads}
                        </button>
                        <button
                            onClick={() => setMetric('cdn')}
                            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${metric === 'cdn'
                                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                }`}
                        >
                            {t.metrics.cdnHits}
                        </button>
                    </div>

                    {/* Export Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setShowExportMenu(!showExportMenu)}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                            <Download className="w-4 h-4" />
                            {t.export}
                            <ChevronDown className="w-3 h-3" />
                        </button>

                        {showExportMenu && (
                            <>
                                {/* Backdrop to close menu */}
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setShowExportMenu(false)}
                                />

                                {/* Dropdown Menu */}
                                <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-20 overflow-hidden">
                                    <button
                                        onClick={exportPNG}
                                        className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        {t.exportPng}
                                    </button>
                                    <button
                                        onClick={exportSVG}
                                        className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        {t.exportSvg}
                                    </button>
                                    <button
                                        onClick={exportCSV}
                                        className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        {t.exportCsv}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
            <div ref={chartContainerRef} className="w-full" />
        </div>
    );
};
