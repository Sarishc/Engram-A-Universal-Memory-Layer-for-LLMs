import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

const mimeType = (value: File | string): string => typeof value === 'string' ? value : value.type;
export const isImageFile = (value: File | string): boolean => mimeType(value).startsWith('image/');
export const isVideoFile = (value: File | string): boolean => mimeType(value).startsWith('video/');
export const isPdfFile = (value: File | string): boolean => mimeType(value) === 'application/pdf';

export function formatRelativeTime(value?: string): string {
  if (!value) return 'Never';
  const elapsed = Date.now() - new Date(value).getTime();
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export const formatImportance = (value: number): string => `${Math.round(value * 100)}%`;
export const getImportanceColor = (value: number): string =>
  value >= 0.8 ? 'text-amber-500' : value >= 0.5 ? 'text-blue-500' : 'text-muted-foreground';

export function debounce<T extends (...args: never[]) => void>(callback: T, wait: number): T {
  let timeout: ReturnType<typeof setTimeout>;
  return ((...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => callback(...args), wait);
  }) as T;
}
