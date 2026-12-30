import { useMutation, useQuery } from '@tanstack/react-query';
import { Sparkles, Shield, Zap, Box, AlertTriangle, CheckCircle2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useTranslation } from '../../i18n/translations';
import { useState } from 'react';
import { withQuery } from './withQuery';

interface AIAnalysisProps {
    packages: string[];
}

function AIAnalysisBase({ packages }: AIAnalysisProps) {
    const [analysisType, setAnalysisType] = useState('summary');
    const [activeTab, setActiveTab] = useState('summary');
    const t = useTranslation();

    const mutation = useMutation({
        mutationFn: async () => {
            const res = await fetch('/api/ai/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ packages, analysisType }),
            });
            return res.json();
        },
    });

    const { data: comparisonData } = useQuery({
        queryKey: ['compare', packages],
        queryFn: async () => {
            const res = await fetch('/api/compare', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ packages })
            });
            if (!res.ok) throw new Error('Failed to fetch comparison data');
            return res.json();
        },
        enabled: false // Passive listener
    });

    // El panel solo se muestra si el servidor tiene la IA habilitada.
    const { data: aiStatus } = useQuery({
        queryKey: ['ai-status'],
        queryFn: async () => {
            const res = await fetch('/api/ai/status');
            if (!res.ok) return { enabled: false };
            return res.json() as Promise<{ enabled: boolean }>;
        },
        staleTime: Infinity,
    });

    const analysis = mutation.data;
    const isLoading = mutation.isPending;

    const handleAnalyze = () => {
        mutation.mutate();
    };

    // Don't render if no packages are loaded or comparison data is empty
    const hasValidData = comparisonData?.comparison?.packages && comparisonData.comparison.packages.length > 0;
    if (!hasValidData || !aiStatus?.enabled) {
        return null;
    }

    return (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                        <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {t.aiTitle}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {t.poweredBy}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {!analysis && (
                        <button
                            onClick={handleAnalyze}
                            disabled={isLoading}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    {t.analyzing}
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4" />
                                    {t.analyzeButton}
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>

            {!analysis && !isLoading && (
                <div className="p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-900/20 mb-4">
                        <Sparkles className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        {t.aiTitle}
                    </h4>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                        {t.selectPrompt}
                    </p>
                    <button
                        onClick={handleAnalyze}
                        className="mt-6 px-6 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-500 text-gray-700 dark:text-gray-300 font-medium rounded-lg transition-all shadow-sm hover:shadow-md"
                    >
                        {t.analyzeButton}
                    </button>
                </div>
            )}

            {isLoading && (
                <div className="p-12">
                    <div className="max-w-2xl mx-auto space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse" />
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/4 animate-pulse" />
                                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/2 animate-pulse" />
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-full animate-pulse" />
                            <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-5/6 animate-pulse" />
                            <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-4/6 animate-pulse" />
                        </div>
                    </div>
                </div>
            )}

            {analysis && (
                <div>
                    <div className="flex border-b border-gray-200 dark:border-gray-800">
                        <button
                            onClick={() => setActiveTab('summary')}
                            className={`px - 6 py - 3 text - sm font - medium border - b - 2 transition - colors ${activeTab === 'summary'
                                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                                } `}
                        >
                            {t.aiSummary}
                        </button>
                        <button
                            onClick={() => setActiveTab('security')}
                            className={`px - 6 py - 3 text - sm font - medium border - b - 2 transition - colors ${activeTab === 'security'
                                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                                } `}
                        >
                            {t.aiSecurity}
                        </button>
                        <button
                            onClick={() => setActiveTab('alternatives')}
                            className={`px - 6 py - 3 text - sm font - medium border - b - 2 transition - colors ${activeTab === 'alternatives'
                                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                                } `}
                        >
                            {t.aiAlternatives}
                        </button>
                    </div>
                    {/* Content for activeTab would go here, e.g., using a switch statement or conditional rendering */}
                    {/* For example: */}
                    {/* {activeTab === 'summary' && <div className="p-6"><ReactMarkdown>{analysis.summary}</ReactMarkdown></div>} */}
                    {/* {activeTab === 'security' && <div className="p-6"><ReactMarkdown>{analysis.security}</ReactMarkdown></div>} */}
                    {/* {activeTab === 'alternatives' && <div className="p-6"><ReactMarkdown>{analysis.alternatives}</ReactMarkdown></div>} */}
                </div>
            )}
        </div>
    );
}

export const AIAnalysis = withQuery(AIAnalysisBase);
