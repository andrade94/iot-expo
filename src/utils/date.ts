import { format, formatDistanceToNow } from 'date-fns';

export function formatDate(date: string | Date, pattern = 'PP'): string {
  return format(typeof date === 'string' ? new Date(date) : date, pattern);
}

export function formatRelativeTime(date: string | Date): string {
  return formatDistanceToNow(typeof date === 'string' ? new Date(date) : date, {
    addSuffix: true,
  });
}
