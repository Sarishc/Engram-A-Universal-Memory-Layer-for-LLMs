export type ModalityType = 'text' | 'web' | 'pdf' | 'image' | 'video' | 'chat';

export interface Memory {
  id: string;
  tenant_id?: string;
  user_id?: string;
  text: string;
  modality: ModalityType;
  importance: number;
  active: boolean;
  source_uri?: string;
  mime?: string;
  chunk_idx?: number;
  caption_or_transcript?: string;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at?: string;
  last_accessed_at?: string;
}

export interface Message {
  role: string;
  content: string;
}

export interface SearchFilters {
  modalities: ModalityType[];
  tags: string[];
  sources: string[];
  authors: string[];
  importanceMin?: number;
  dateRange?: { start: Date; end: Date };
}

export interface GraphNode {
  id: string;
  label: string;
  type: string;
  metadata: Record<string, unknown> & { importance?: number; modality?: ModalityType };
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  metadata: Record<string, unknown>;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface AnalyticsOverview {
  total_requests: number;
  requests_last_24h: number;
  avg_latency_ms: number;
  p95_latency_ms: number;
  ingest_jobs_total: number;
  ingest_jobs_completed: number;
  ingest_jobs_failed: number;
  ingest_jobs_pending: number;
}

export interface ApiKey {
  id: string;
  name: string;
  scopes: string[];
  active: boolean;
  created_at: string;
  last_used_at?: string;
}
