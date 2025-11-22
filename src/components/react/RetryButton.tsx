import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useTranslation } from '../../i18n/translations';

interface RetryButtonProps {
    packageName: string;
    onRetry?: () => void;
}

export const RetryButton = ({ packageName, onRetry }: RetryButtonProps) => {
    const [isRetrying, setIsRetrying] = useState(false);
    const t = useTranslation();

    const handleRetry = async () => {
        setIsRetrying(true);
        try {
            // Call retry API endpoint
            const response = await fetch(`/api/retry/github/${packageName}`, {
                method: 'POST'
            });

            if (response.ok) {
                console.log(`[Retry] Successfully retried GitHub data for ${packageName}`);
                onRetry?.();
            } else {
                console.error(`[Retry] Failed to retry GitHub data for ${packageName}`);
            }
        } catch (error) {
            console.error(`[Retry] Error retrying GitHub data:`, error);
        } finally {
            setIsRetrying(false);
        }
    };

    return (
        <button
            onClick={handleRetry}
            disabled={isRetrying}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title={t.retryGitHubData}
        >
            <RefreshCw className={`w-3 h-3 ${isRetrying ? 'animate-spin' : ''}`} />
            {isRetrying ? t.retrying : t.retryGitHubData}
        </button>
    );
};
