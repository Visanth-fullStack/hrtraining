import { AudienceType, MeetingStatus } from '../types';

export function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  const today = getTodayStr();
  if (dateStr === today) return `Today (${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return time24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${mStr || '00'} ${suffix}`;
}

export function getAudienceLabel(type: AudienceType, count: number): string {
  if (type === 'whole_team') return `Whole Team (${count})`;
  if (type === 'one_on_one' || count === 1) return '1-on-1 Session';
  return `Small Group (${count})`;
}

export function getStatusLabel(status: MeetingStatus): string {
  if (status === 'scheduled') return 'Scheduled';
  if (status === 'in_progress') return 'In Progress';
  return 'Completed';
}

export function slugifyMeetingLink(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28);
  const code = Math.random().toString(36).slice(2, 6);
  return `https://meet.justgroup.hr/${slug || 'training'}-${code}`;
}
