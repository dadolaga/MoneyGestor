import { ApiProblemError } from '@/lib/api/client';

/** Single state type for remote data; a reload or its failure can keep the previous data visible. */
export type FeatureState<T> =
    | { status: 'idle' }
    | { status: 'loading'; data?: T }
    | { status: 'ready'; data: T }
    | { status: 'empty' }
    | { status: 'error'; authenticationRequired: boolean; data?: T };

export type FeatureStatus = FeatureState<never>['status'];

export const featureStatuses: FeatureStatus[] = ['idle', 'loading', 'ready', 'empty', 'error'];

export function featureData<T>(state: FeatureState<T>): T | undefined {
    return 'data' in state ? state.data : undefined;
}

export function failedFeatureState<T = never>(error: unknown, data?: T): Extract<FeatureState<T>, { status: 'error' }> {
    return { status: 'error', authenticationRequired: error instanceof ApiProblemError && error.status === 401, data };
}
