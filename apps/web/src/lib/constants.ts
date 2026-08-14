export const NAVIGATION_ITEMS = [
  { id: 'dashboard', title: 'Dashboard', href: '/', icon: '🧠' },
  { id: 'search', title: 'Search', href: '/search', icon: '🔍' },
  { id: 'ingest', title: 'Ingest', href: '/ingest', icon: '➕' },
  { id: 'chat', title: 'Chat', href: '/chat', icon: '💬' },
  { id: 'graph', title: 'Knowledge Graph', href: '/graph', icon: '🕸️' },
  { id: 'analytics', title: 'Analytics', href: '/analytics', icon: '📊' },
  { id: 'connectors', title: 'Connectors', href: '/connectors', icon: '🔗' },
  { id: 'keys', title: 'API Keys', href: '/keys', icon: '🔑' },
  { id: 'settings', title: 'Settings', href: '/settings', icon: '⚙️' },
] as const;

export const KEYBOARD_SHORTCUTS = { search: '⌘K', openIngest: '⌘I' } as const;

export const MODALITY_TYPES = [
  { value: 'text', label: 'Text', icon: '📄' }, { value: 'web', label: 'Web', icon: '🌐' },
  { value: 'pdf', label: 'PDF', icon: '📕' }, { value: 'image', label: 'Image', icon: '🖼️' },
  { value: 'video', label: 'Video', icon: '🎬' }, { value: 'chat', label: 'Chat', icon: '💬' },
] as const;

export const CONNECTOR_TYPES = [
  { id: 'google-drive', name: 'Google Drive', icon: '📁', description: 'Sync documents from Google Drive.' },
  { id: 'notion', name: 'Notion', icon: '📝', description: 'Sync pages and databases from Notion.' },
  { id: 'slack', name: 'Slack', icon: '💬', description: 'Sync selected Slack conversations.' },
] as const;

export const SCOPES = [
  { value: 'memories:read', label: 'Read memories', description: 'Search and retrieve stored memories.' },
  { value: 'memories:write', label: 'Write memories', description: 'Ingest and update memories.' },
  { value: 'chat', label: 'Chat', description: 'Use memory-grounded chat.' },
  { value: 'admin', label: 'Admin', description: 'Manage tenant resources.' },
] as const;
