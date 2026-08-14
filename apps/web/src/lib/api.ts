import { API_BASE_URL } from './config';
import type { AnalyticsOverview, ApiKey, GraphData, Memory, Message, ModalityType } from './types';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: init?.body instanceof FormData ? init.headers : { 'Content-Type': 'application/json', ...init?.headers },
  });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json() as Promise<T>;
}

function query(params: Record<string, unknown>): string {
  const values = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) values.set(key, String(value));
  });
  const encoded = values.toString();
  return encoded ? `?${encoded}` : '';
}

export const api = {
  analyticsOverview: (tenantId: string, userId?: string) =>
    request<AnalyticsOverview>(`/v1/analytics/overview${query({ tenant_id: tenantId, user_id: userId })}`),
  listMemories: (params: Record<string, unknown>) =>
    request<{ memories: Memory[]; total_count: number }>(`/v1/memories${query(params)}`),
  searchMemories: (payload: Record<string, unknown>) =>
    request<{ memories: Memory[]; total_count: number }>('/v1/memories/retrieve', { method: 'POST', body: JSON.stringify(payload) }),
  deleteMemory: (id: string) => request<void>(`/v1/memories/${id}`, { method: 'DELETE' }),
  ingestFile: (formData: FormData) => request<{ job_id: string }>('/v1/ingest/file', { method: 'POST', body: formData }),
  ingestUrl: (payload: Record<string, unknown>) => request<{ job_id: string }>('/v1/ingest/url', { method: 'POST', body: JSON.stringify(payload) }),
  ingestChat: (payload: Record<string, unknown>) => request<{ job_id: string }>('/v1/ingest/chat', { method: 'POST', body: JSON.stringify(payload) }),
  graphSearch: (payload: Record<string, unknown>) => request<GraphData>('/v1/graph/search', { method: 'POST', body: JSON.stringify(payload) }),
  chat: (payload: { tenant_id: string; user_id: string; messages: Message[]; retrieval_hints: { modalities?: ModalityType[]; k: number } }) =>
    request<{ data: { message: Message; memories_used: Memory[] } }>('/v1/chat', { method: 'POST', body: JSON.stringify(payload) }),
  syncConnector: (payload: Record<string, unknown>) => request<{ job_id: string }>('/v1/connectors/sync', { method: 'POST', body: JSON.stringify(payload) }),
  createKey: (payload: { name: string; scopes: string[] }) => request<{ id: string; key: string }>('/v1/keys', { method: 'POST', body: JSON.stringify(payload) }),
  listKeys: () => request<ApiKey[]>('/v1/keys'),
  deleteKey: (id: string) => request<void>(`/v1/keys/${id}`, { method: 'DELETE' }),
};
