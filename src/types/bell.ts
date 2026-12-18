export type BellTypeId =
  | 'masuk_sekolah'
  | 'upacara_senin'
  | 'persiapan_senam'
  | 'persiapan_spn'
  | 'persiapan_budaya_jawi'
  | 'ekstra_pramuka'
  | 'persiapan_masuk_kelas'
  | 'mulai_pelajaran'
  | 'pergantian_jam'
  | 'istirahat'
  | 'masuk_setelah_istirahat'
  | 'pergantian_sesi'
  | 'kegiatan_keagamaan'
  | 'pulang'
  | 'khusus_pengumuman';

export type DayOfWeek =
  | 'senin'
  | 'selasa'
  | 'rabu'
  | 'kamis'
  | 'jumat'
  | 'sabtu'
  | 'minggu';

export type ScheduleProfile = 'reguler' | 'ramadan' | 'khusus';

export type BuiltinSoundId =
  | 'klasik'
  | 'elektronik'
  | 'lonceng'
  | 'musik'
  | 'pengumuman';

export type SoundReference = BuiltinSoundId | `custom:${string}`;

export interface BellTypeMeta {
  id: BellTypeId;
  label: string;
  shortLabel: string;
  defaultSound: SoundReference;
  defaultDurationSec: number;
  defaultRepeat: number;
  description: string;
}

export interface BuiltinSoundMeta {
  id: BuiltinSoundId;
  name: string;
  category: string;
  description: string;
  approxDurationSec: number;
}

export interface CustomAudioFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  durationSec: number;
  createdAt: string;
}

export interface ScheduleItem {
  id: string;
  time: string; // HH:MM
  bellType: BellTypeId;
  activityName: string;
  soundId: SoundReference;
  durationSec: number;
  repeatCount: number;
  enabled: boolean;
  notes: string;
}

export interface DaySchedule {
  day: DayOfWeek;
  enabled: boolean;
  items: ScheduleItem[];
}

export type ProfileSchedules = Record<ScheduleProfile, Record<DayOfWeek, DaySchedule>>;

export type HolidayCategory =
  | 'nasional'
  | 'semester'
  | 'sekolah'
  | 'cuti_bersama'
  | 'tanpa_kbm'
  | 'kegiatan_khusus';

export interface HolidayItem {
  id: string;
  title: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  category: HolidayCategory;
  disableRegularBell: boolean;
  notes: string;
}

export interface BellHistoryItem {
  id: string;
  timestamp: number;
  wibDate: string;
  wibTime: string;
  bellType: BellTypeId;
  activityName: string;
  soundName: string;
  mode: 'Otomatis' | 'Manual' | 'Tes';
  status: 'Berhasil' | 'Gagal' | 'Dihentikan';
  errorMessage?: string;
}

export interface OperatorLogItem {
  id: string;
  timestamp: number;
  wibDateTime: string;
  role: UserRole;
  action: string;
  detail: string;
}

export type UserRole = 'Administrator' | 'Operator';

export interface OperatorPermissions {
  canManualBell: boolean;
  canToggleSystem: boolean;
  canEditSchedule: boolean;
  canManageHolidays: boolean;
  canManageSounds: boolean;
}

export interface SystemSettings {
  systemActive: boolean;
  activeProfile: ScheduleProfile;
  masterVolume: number; // 0..100
  preBellNotifyMinutes: number; // 0..15
  browserNotifications: boolean;
  adminPin: string;
  operatorPermissions: OperatorPermissions;
}

export interface ActiveBellPlayback {
  bellType: BellTypeId;
  activityName: string;
  soundName: string;
  mode: 'Otomatis' | 'Manual' | 'Tes';
  startedAt: number;
  repeatCurrent: number;
  repeatTotal: number;
}
