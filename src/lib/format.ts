import { colors } from '@/theme';
import type { MinuteBadge, OrderStatus } from '@/types';

export function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function formatMinutes(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function formatMinutesLabel(totalSeconds: number) {
  const mins = Math.max(0, totalSeconds) / 60;
  if (mins >= 10 || Number.isInteger(mins)) {
    return `${Math.round(mins)} min`;
  }
  return `${mins.toFixed(1)} min`;
}

export function formatDate(ts: number) {
  return new Date(ts).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDue(dueAt: number, now = Date.now()) {
  const diff = dueAt - now;
  if (diff <= 0) return 'Overdue';
  const mins = Math.floor(diff / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h <= 0) return `${m}m left`;
  return `${h}h ${m}m left`;
}

export function statusLabel(status: OrderStatus) {
  if (status === 'in_progress') return 'In Progress';
  if (status === 'completed') return 'Completed';
  return 'Pending';
}

export function statusColor(status: OrderStatus) {
  if (status === 'completed') return colors.cream;
  if (status === 'in_progress') return colors.textSecondary;
  return colors.gold;
}

export function badgeLabel(badge?: MinuteBadge) {
  if (badge === 'special') return 'Special';
  if (badge === 'popular') return 'Most Popular';
  if (badge === 'best_value') return 'Best Value';
  return undefined;
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
