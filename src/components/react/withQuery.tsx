import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../../lib/react-query';
import type { ComponentType } from 'react';

export function withQuery<P extends object>(Component: ComponentType<P>) {
    return function WithQueryWrapper(props: P) {
        return (
            <QueryClientProvider client={queryClient}>
                <Component {...props} />
            </QueryClientProvider>
        );
    };
}
