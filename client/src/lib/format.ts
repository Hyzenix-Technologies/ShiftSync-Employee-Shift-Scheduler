import { format, parseISO } from 'date-fns';
import type { Shift } from '../types';

export function formatShiftDate(value: string) {
  return format(parseISO(`${value}T00:00:00`), 'EEE, MMM d');
}

export function formatLongDate(value: string) {
  return format(parseISO(`${value}T00:00:00`), 'EEEE, MMMM d, yyyy');
}

export function formatTime(value: string) {
  const [hours = 0, minutes = 0] = value.split(':').map(Number);
  const date = new Date(2000, 0, 1, hours, minutes);
  return format(date, 'h:mm a');
}

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (!hours) return `${remainder}m`;
  return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
}

export function calculateDuration(start: string, end: string) {
  if (!start || !end) return 0;
  const [startHour = 0, startMinute = 0] = start.split(':').map(Number);
  const [endHour = 0, endMinute = 0] = end.split(':').map(Number);
  return endHour * 60 + endMinute - (startHour * 60 + startMinute);
}

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getShiftTiming(shift: Shift): 'current' | 'upcoming' | 'past' | 'neutral' {
  if (shift.status !== 'Scheduled') return 'neutral';
  const today = localDateString();
  const currentTime = `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`;
  if (shift.shiftDate === today && shift.startTime <= currentTime && shift.endTime > currentTime) return 'current';
  if (shift.shiftDate > today || (shift.shiftDate === today && shift.startTime > currentTime)) return 'upcoming';
  return 'past';
}

export function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
