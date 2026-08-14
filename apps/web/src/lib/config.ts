export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

export const MODALITY_COLORS = {
  text: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  web: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  pdf: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  image: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  video: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  chat: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200',
} as const;
