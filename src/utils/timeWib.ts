import { DayOfWeek } from '../types/bell';

export interface WibTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  hhmmss: string;
  hhmm: string;
  dateIso: string; // YYYY-MM-DD
  dayKey: DayOfWeek;
  dayLabel: string;
  formattedDate: string; // e.g. Jumat, 18 Desember 2026
  totalSecondsOfDay: number;
}

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const WEEKDAY_MAP: Record<string, { key: DayOfWeek; label: string }> = {
  Mon: { key: 'senin', label: 'Senin' },
  Tue: { key: 'selasa', label: 'Selasa' },
  Wed: { key: 'rabu', label: 'Rabu' },
  Thu: { key: 'kamis', label: 'Kamis' },
  Fri: { key: 'jumat', label: 'Jumat' },
  Sat: { key: 'sabtu', label: 'Sabtu' },
  Sun: { key: 'minggu', label: 'Minggu' },
};

const wibFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Jakarta',
  weekday: 'short',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

export function getWibTimeParts(date: Date = new Date()): WibTimeParts {
  const parts = wibFormatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = p.value;
    }
  }

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  let hour = Number(map.hour);
  if (hour === 24) hour = 0;
  const minute = Number(map.minute);
  const second = Number(map.second);

  const weekdayInfo = WEEKDAY_MAP[map.weekday] ?? { key: 'senin', label: 'Senin' };

  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  const ss = String(second).padStart(2, '0');
  const mo = String(month).padStart(2, '0');
  const da = String(day).padStart(2, '0');

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    hhmmss: `${hh}:${mm}:${ss}`,
    hhmm: `${hh}:${mm}`,
    dateIso: `${year}-${mo}-${da}`,
    dayKey: weekdayInfo.key,
    dayLabel: weekdayInfo.label,
    formattedDate: `${weekdayInfo.label}, ${day} ${MONTH_NAMES_ID[month - 1]} ${year}`,
    totalSecondsOfDay: hour * 3600 + minute * 60 + second,
  };
}

export function timeToSeconds(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr) || 0;
  const m = Number(mStr) || 0;
  return h * 3600 + m * 60;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
