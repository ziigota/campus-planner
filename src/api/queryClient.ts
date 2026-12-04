import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { ApiError, isUnauthorizedError } from './errors';

const MAX_RETRIES = 1;
const STALE_TIME_MS = 30_000;

type UnauthorizedListener = () => void;

let unauthorizedListener: UnauthorizedListener | null = null;

export function onUnauthorized(listener: UnauthorizedListener): () => void {
    unauthorizedListener = listener;

    return () => {
        if (unauthorizedListener === listener) {
            unauthorizedListener = null;
        }
    };
}

function handleError(error: unknown): void {
    if (isUnauthorizedError(error)) {
        unauthorizedListener?.();
    }
}

function shouldRetry(failureCount: number, error: unknown): boolean {
    if (failureCount >= MAX_RETRIES) {
        return false;
    }

    if (!(error instanceof ApiError)) {
        return false;
    }

    return error.status === null || error.status >= 500;
}

export function createQueryClient(): QueryClient {
    return new QueryClient({
        queryCache: new QueryCache({ onError: handleError }),
        mutationCache: new MutationCache({ onError: handleError }),
        defaultOptions: {
            queries: {
                retry: shouldRetry,
                staleTime: STALE_TIME_MS,
            },
            mutations: {
                retry: false,
            },
        },
    });
}
