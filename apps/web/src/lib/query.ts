import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

export const queryKeys = {
  analytics: (tenantId: string) => ['analytics', tenantId] as const,
  analyticsOverview: (tenantId: string, userId: string) => ['analytics', 'overview', tenantId, userId] as const,
  memoriesList: (params: Record<string, unknown>) => ['memories', 'list', params] as const,
  memorySearch: (params: Record<string, unknown>) => ['memories', 'search', params] as const,
  apiKeys: ['api-keys'] as const,
};
