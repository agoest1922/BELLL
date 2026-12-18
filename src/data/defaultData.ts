import {
  BellTypeMeta,
  BuiltinSoundMeta,
  DayOfWeek,
  DaySchedule,
  HolidayCategory,
  HolidayItem,
  ProfileSchedules,
  ScheduleItem,
  ScheduleProfile,
  SystemSettings,
} from '../types/bell';

export const DAY_LIST: { key: DayOfWeek; label: string; short: string }[] = [
  { key: 'senin', label: 'Senin', short: 'Sen' },
  { key: 'selasa', label: 'Selasa', short: 'Sel' },
  { key: 'rabu', label: 'Rabu', short: 'Rab' },
  { key: 'kamis', label: 'Kamis', short: 'Kam' },
  { key: 'jumat', label: 'Jumat', short: 'Jum' },
  { key: 'sabtu', label: 'Sabtu', short: 'Sab' },
  { key: 'minggu', label: 'Minggu', short: 'Min' },
];

export const PROFILE_LIST: { key: ScheduleProfile; label: string; description: string }[] = [
  {
    key: 'reguler',
    label: 'Jadwal Reguler',
    description: 'Jadwal belajar efektif Senin–Sabtu SD Negeri 1 Ngantru.',
  },
  {
    key: 'ramadan',
    label: 'Jadwal Bulan Ramadan',
    description: 'Penyesuaian jam masuk lebih siang dan pulang lebih awal selama bulan suci Ramadan.',
  },
  {
    key: 'khusus',
    label: 'Kegiatan Khusus Sekolah',
    description: 'Jadwal khusus untuk Ujian Sekolah, ANBK, Classmeeting, atau Peringatan Hari Besar.',
  },
];

export const HOLIDAY_CATEGORIES: { key: HolidayCategory; label: string }[] = [
  { key: 'nasional', label: 'Hari Libur Nasional' },
  { key: 'semester', label: 'Libur Semester' },
  { key: 'sekolah', label: 'Libur Sekolah' },
  { key: 'cuti_bersama', label: 'Cuti Bersama' },
  { key: 'tanpa_kbm', label: 'Hari Tanpa Kegiatan Belajar' },
  { key: 'kegiatan_khusus', label: 'Kegiatan Khusus Sekolah' },
];

export const BELL_TYPES: BellTypeMeta[] = [
  {
    id: 'masuk_sekolah',
    label: 'Bel Masuk Sekolah',
    shortLabel: 'Masuk Sekolah',
    defaultSound: 'musik',
    defaultDurationSec: 12,
    defaultRepeat: 1,
    description: 'Penanda siswa berkumpul dan memasuki lingkungan sekolah pada pagi hari.',
  },
  {
    id: 'upacara_senin',
    label: 'Bel Upacara Hari Senin',
    shortLabel: 'Upacara Senin',
    defaultSound: 'klasik',
    defaultDurationSec: 12,
    defaultRepeat: 2,
    description: 'Panggilan persiapan barisan upacara bendera setiap hari Senin.',
  },
  {
    id: 'persiapan_senam',
    label: 'Bel Persiapan Senam',
    shortLabel: 'Persiapan Senam',
    defaultSound: 'musik',
    defaultDurationSec: 10,
    defaultRepeat: 1,
    description: 'Penanda persiapan kegiatan senam pagi bersama di halaman sekolah.',
  },
  {
    id: 'persiapan_spn',
    label: 'Bel Persiapan SPN (Sekolah Plus Ngaji)',
    shortLabel: 'Persiapan SPN',
    defaultSound: 'klasik',
    defaultDurationSec: 10,
    defaultRepeat: 2,
    description: 'Persiapan kegiatan pembinaan baca tulis Al-Qur’an dan keagamaan SPN.',
  },
  {
    id: 'persiapan_budaya_jawi',
    label: 'Bel Persiapan Pembiasaan Budaya Jawi',
    shortLabel: 'Budaya Jawi',
    defaultSound: 'musik',
    defaultDurationSec: 10,
    defaultRepeat: 1,
    description: 'Persiapan pembiasaan unggah-ungguh dan pelestarian Budaya Jawi.',
  },
  {
    id: 'ekstra_pramuka',
    label: 'Bel Ekstra Kurikuler PRAMUKA',
    shortLabel: 'Ekstra PRAMUKA',
    defaultSound: 'elektronik',
    defaultDurationSec: 10,
    defaultRepeat: 2,
    description: 'Penanda dimulainya latihan kepramukaan wajib maupun penggalang.',
  },
  {
    id: 'persiapan_masuk_kelas',
    label: 'Bel Persiapan Masuk Kelas',
    shortLabel: 'Persiapan Kelas',
    defaultSound: 'elektronik',
    defaultDurationSec: 8,
    defaultRepeat: 1,
    description: 'Peringatan siswa untuk segera merapikan barisan sebelum masuk ruang kelas.',
  },
  {
    id: 'mulai_pelajaran',
    label: 'Bel Mulai Pelajaran',
    shortLabel: 'Mulai Pelajaran',
    defaultSound: 'klasik',
    defaultDurationSec: 10,
    defaultRepeat: 1,
    description: 'Tanda dimulainya jam pelajaran pertama atau sesi belajar utama.',
  },
  {
    id: 'pergantian_jam',
    label: 'Bel Pergantian Jam Pelajaran',
    shortLabel: 'Pergantian Jam',
    defaultSound: 'elektronik',
    defaultDurationSec: 6,
    defaultRepeat: 1,
    description: 'Penanda berakhirnya satu mata pelajaran dan dimulainya jam berikutnya.',
  },
  {
    id: 'istirahat',
    label: 'Bel Istirahat',
    shortLabel: 'Istirahat',
    defaultSound: 'lonceng',
    defaultDurationSec: 10,
    defaultRepeat: 2,
    description: 'Penanda waktu istirahat bagi seluruh peserta didik.',
  },
  {
    id: 'masuk_setelah_istirahat',
    label: 'Bel Masuk Setelah Istirahat',
    shortLabel: 'Masuk Kembali',
    defaultSound: 'elektronik',
    defaultDurationSec: 8,
    defaultRepeat: 2,
    description: 'Panggilan bagi siswa untuk kembali masuk ke ruang kelas setelah istirahat.',
  },
  {
    id: 'pergantian_sesi',
    label: 'Bel Pergantian Sesi',
    shortLabel: 'Pergantian Sesi',
    defaultSound: 'elektronik',
    defaultDurationSec: 8,
    defaultRepeat: 1,
    description: 'Penanda pergantian sesi kelas pagi dan kelas siang atau sesi ujian.',
  },
  {
    id: 'kegiatan_keagamaan',
    label: 'Bel Kegiatan Keagamaan',
    shortLabel: 'Keagamaan',
    defaultSound: 'klasik',
    defaultDurationSec: 10,
    defaultRepeat: 1,
    description: 'Penanda kegiatan ibadah, sholat dhuha, sholat dzuhur berjamaah, atau doa.',
  },
  {
    id: 'pulang',
    label: 'Bel Pulang',
    shortLabel: 'Pulang',
    defaultSound: 'musik',
    defaultDurationSec: 15,
    defaultRepeat: 2,
    description: 'Penanda berakhirnya seluruh kegiatan belajar mengajar pada hari tersebut.',
  },
  {
    id: 'khusus_pengumuman',
    label: 'Bel Khusus atau Pengumuman',
    shortLabel: 'Pengumuman',
    defaultSound: 'pengumuman',
    defaultDurationSec: 8,
    defaultRepeat: 1,
    description: 'Nada perhatian sebelum penyampaian pengumuman penting dari pihak sekolah.',
  },
];

export const BUILTIN_SOUNDS: BuiltinSoundMeta[] = [
  {
    id: 'klasik',
    name: 'Bel Sekolah Klasik (Westminster)',
    category: 'Klasik',
    description: 'Nada lonceng chime 4 nada klasik dengan resonansi hangat yang berwibawa.',
    approxDurationSec: 6,
  },
  {
    id: 'elektronik',
    name: 'Bel Elektronik Modern',
    category: 'Modern',
    description: 'Nada digital 3-ketukan jernih khas sistem tata suara sekolah modern.',
    approxDurationSec: 4,
  },
  {
    id: 'lonceng',
    name: 'Suara Lonceng Sekolah',
    category: 'Lonceng',
    description: 'Deringan lonceng perunggu bertubi-tubi dengan karakter akustik tradisional.',
    approxDurationSec: 5,
  },
  {
    id: 'musik',
    name: 'Suara Musik Pendek (Melodi Sekolah)',
    category: 'Musik',
    description: 'Alunan melodi ceria instrumen marimba dan chime untuk menyambut pagi dan pulang.',
    approxDurationSec: 7,
  },
  {
    id: 'pengumuman',
    name: 'Nada Pengumuman (Ding-Dong Perhatian)',
    category: 'Pengumuman',
    description: 'Nada perhatian 2-ketuk tegas dan bersih untuk pengumuman sekolah.',
    approxDurationSec: 3,
  },
];

function item(
  id: string,
  time: string,
  bellType: ScheduleItem['bellType'],
  activityName: string,
  soundId: ScheduleItem['soundId'],
  durationSec = 8,
  repeatCount = 1,
  notes = ''
): ScheduleItem {
  return {
    id,
    time,
    bellType,
    activityName,
    soundId,
    durationSec,
    repeatCount,
    enabled: true,
    notes,
  };
}

function buildStandardDay(prefix: string, morningSpecial?: ScheduleItem, pulangTime = '12:30'): ScheduleItem[] {
  const list: ScheduleItem[] = [
    item(`${prefix}-1`, '06:45', 'masuk_sekolah', 'Bel Masuk Gerbang & Piket Pagi', 'musik', 10, 1, 'Siswa tiba dan melaksanakan 5S'),
  ];
  if (morningSpecial) {
    list.push(morningSpecial);
  } else {
    list.push(
      item(`${prefix}-2`, '06:55', 'persiapan_masuk_kelas', 'Persiapan Masuk Kelas & Doa Pagi', 'elektronik', 8, 1, 'Pembacaan doa & Asmaul Husna')
    );
  }
  list.push(
    item(`${prefix}-3`, '07:00', 'mulai_pelajaran', 'Jam Pelajaran Ke-1 Dimulai', 'klasik', 10, 1, 'KBM Sesi Pagi'),
    item(`${prefix}-4`, '07:35', 'pergantian_jam', 'Jam Pelajaran Ke-2', 'elektronik', 6, 1, ''),
    item(`${prefix}-5`, '08:10', 'pergantian_jam', 'Jam Pelajaran Ke-3', 'elektronik', 6, 1, ''),
    item(`${prefix}-6`, '08:45', 'pergantian_jam', 'Jam Pelajaran Ke-4', 'elektronik', 6, 1, ''),
    item(`${prefix}-7`, '09:20', 'istirahat', 'Istirahat Pertama', 'lonceng', 10, 2, 'Waktu istirahat 20 menit'),
    item(`${prefix}-8`, '09:40', 'masuk_setelah_istirahat', 'Masuk Kelas Setelah Istirahat I', 'elektronik', 8, 2, 'Persiapan Jam Ke-5'),
    item(`${prefix}-9`, '10:15', 'pergantian_jam', 'Jam Pelajaran Ke-6', 'elektronik', 6, 1, ''),
    item(`${prefix}-10`, '10:50', 'istirahat', 'Istirahat Kedua & Persiapan Ibadah', 'lonceng', 8, 1, 'Istirahat 15 menit'),
    item(`${prefix}-11`, '11:05', 'masuk_setelah_istirahat', 'Masuk Kelas & Jam Pelajaran Ke-7', 'elektronik', 8, 1, ''),
    item(`${prefix}-12`, '11:45', 'kegiatan_keagamaan', 'Pembiasaan Sholat Dzuhur Berjamaah', 'klasik', 10, 1, 'Program BERLIAN Beriman'),
    item(`${prefix}-13`, pulangTime, 'pulang', 'Bel Pulang Sekolah', 'musik', 14, 2, 'Doa penutup dan persiapan pulang')
  );
  return list;
}

export const DEFAULT_SCHEDULES: ProfileSchedules = {
  reguler: {
    senin: {
      day: 'senin',
      enabled: true,
      items: [
        item('reg-sen-1', '06:45', 'masuk_sekolah', 'Bel Masuk Sekolah', 'musik', 10, 1, 'Seluruh siswa berkumpul di halaman'),
        item('reg-sen-2', '06:55', 'upacara_senin', 'Persiapan Upacara Bendera Hari Senin', 'klasik', 12, 2, 'Petugas & barisan upacara bersiap'),
        item('reg-sen-3', '07:40', 'persiapan_masuk_kelas', 'Persiapan Masuk Kelas Usai Upacara', 'elektronik', 8, 1, ''),
        item('reg-sen-4', '07:45', 'mulai_pelajaran', 'Jam Pelajaran Ke-2 Dimulai', 'klasik', 8, 1, ''),
        item('reg-sen-5', '08:20', 'pergantian_jam', 'Jam Pelajaran Ke-3', 'elektronik', 6, 1, ''),
        item('reg-sen-6', '08:55', 'pergantian_jam', 'Jam Pelajaran Ke-4', 'elektronik', 6, 1, ''),
        item('reg-sen-7', '09:30', 'istirahat', 'Istirahat Pertama', 'lonceng', 10, 2, 'Istirahat 20 menit'),
        item('reg-sen-8', '09:50', 'masuk_setelah_istirahat', 'Masuk Setelah Istirahat', 'elektronik', 8, 2, ''),
        item('reg-sen-9', '10:25', 'pergantian_jam', 'Jam Pelajaran Ke-6', 'elektronik', 6, 1, ''),
        item('reg-sen-10', '11:00', 'pergantian_jam', 'Jam Pelajaran Ke-7', 'elektronik', 6, 1, ''),
        item('reg-sen-11', '11:45', 'kegiatan_keagamaan', 'Sholat Dzuhur Berjamaah', 'klasik', 10, 1, ''),
        item('reg-sen-12', '12:30', 'pulang', 'Bel Pulang Sekolah', 'musik', 14, 2, 'Siswa pulang dengan tertib'),
      ],
    },
    selasa: {
      day: 'selasa',
      enabled: true,
      items: buildStandardDay(
        'reg-sel',
        item('reg-sel-2', '06:50', 'persiapan_budaya_jawi', 'Persiapan Pembiasaan Budaya Jawi', 'musik', 10, 1, 'Pembiasaan sapaan dan unggah-ungguh Jawa'),
        '12:30'
      ),
    },
    rabu: {
      day: 'rabu',
      enabled: true,
      items: buildStandardDay(
        'reg-rab',
        item('reg-rab-2', '06:50', 'persiapan_spn', 'Persiapan SPN (Sekolah Plus Ngaji)', 'klasik', 10, 2, 'Kegiatan mengaji pagi sebelum pelajaran'),
        '12:30'
      ),
    },
    kamis: {
      day: 'kamis',
      enabled: true,
      items: buildStandardDay('reg-kam', undefined, '12:30'),
    },
    jumat: {
      day: 'jumat',
      enabled: true,
      items: [
        item('reg-jum-1', '06:45', 'masuk_sekolah', 'Bel Masuk Sekolah (Jumat Sehat)', 'musik', 10, 1, ''),
        item('reg-jum-2', '06:50', 'persiapan_senam', 'Bel Persiapan Senam Pagi Bersama', 'musik', 12, 1, 'Seluruh siswa menuju lapangan'),
        item('reg-jum-3', '07:35', 'persiapan_masuk_kelas', 'Persiapan Masuk Kelas & Kebersihan', 'elektronik', 8, 1, 'Program Peduli Lingkungan'),
        item('reg-jum-4', '07:45', 'mulai_pelajaran', 'Jam Pelajaran Ke-2 Dimulai', 'klasik', 8, 1, ''),
        item('reg-jum-5', '08:20', 'pergantian_jam', 'Jam Pelajaran Ke-3', 'elektronik', 6, 1, ''),
        item('reg-jum-6', '08:55', 'istirahat', 'Istirahat Hari Jumat', 'lonceng', 10, 2, ''),
        item('reg-jum-7', '09:15', 'masuk_setelah_istirahat', 'Masuk Setelah Istirahat', 'elektronik', 8, 2, ''),
        item('reg-jum-8', '09:50', 'pergantian_jam', 'Jam Pelajaran Ke-5', 'elektronik', 6, 1, ''),
        item('reg-jum-9', '10:30', 'kegiatan_keagamaan', 'Pembinaan Jumat Taqwa', 'klasik', 8, 1, ''),
        item('reg-jum-10', '11:00', 'pulang', 'Bel Pulang Hari Jumat', 'musik', 14, 2, 'Pulang lebih awal persiapan Sholat Jumat'),
        item('reg-jum-11', '14:00', 'ekstra_pramuka', 'Bel Ekstra Kurikuler PRAMUKA', 'elektronik', 12, 2, 'Latihan Pramuka Siaga & Penggalang'),
      ],
    },
    sabtu: {
      day: 'sabtu',
      enabled: true,
      items: [
        item('reg-sab-1', '06:45', 'masuk_sekolah', 'Bel Masuk Sekolah', 'musik', 10, 1, ''),
        item('reg-sab-2', '06:55', 'persiapan_masuk_kelas', 'Persiapan Masuk Kelas', 'elektronik', 8, 1, ''),
        item('reg-sab-3', '07:00', 'mulai_pelajaran', 'Jam Pelajaran Ke-1 Dimulai', 'klasik', 8, 1, ''),
        item('reg-sab-4', '07:35', 'pergantian_jam', 'Jam Pelajaran Ke-2', 'elektronik', 6, 1, ''),
        item('reg-sab-5', '08:10', 'pergantian_jam', 'Jam Pelajaran Ke-3', 'elektronik', 6, 1, ''),
        item('reg-sab-6', '08:45', 'istirahat', 'Istirahat Sabtu', 'lonceng', 10, 2, ''),
        item('reg-sab-7', '09:05', 'masuk_setelah_istirahat', 'Masuk Setelah Istirahat', 'elektronik', 8, 2, ''),
        item('reg-sab-8', '09:40', 'pergantian_jam', 'Jam Pelajaran Ke-5', 'elektronik', 6, 1, ''),
        item('reg-sab-9', '10:30', 'pergantian_sesi', 'Kegiatan Kokurikuler / Kebersihan Lingkungan', 'elektronik', 8, 1, ''),
        item('reg-sab-10', '11:30', 'pulang', 'Bel Pulang Hari Sabtu', 'musik', 14, 2, ''),
      ],
    },
    minggu: {
      day: 'minggu',
      enabled: false,
      items: [],
    },
  },
  ramadan: {
    senin: { day: 'senin', enabled: true, items: buildRamadanDay('ram-sen', '11:30') },
    selasa: { day: 'selasa', enabled: true, items: buildRamadanDay('ram-sel', '11:30') },
    rabu: { day: 'rabu', enabled: true, items: buildRamadanDay('ram-rab', '11:30') },
    kamis: { day: 'kamis', enabled: true, items: buildRamadanDay('ram-kam', '11:30') },
    jumat: { day: 'jumat', enabled: true, items: buildRamadanDay('ram-jum', '10:30') },
    sabtu: { day: 'sabtu', enabled: true, items: buildRamadanDay('ram-sab', '11:00') },
    minggu: { day: 'minggu', enabled: false, items: [] },
  },
  khusus: {
    senin: { day: 'senin', enabled: true, items: buildSpecialDay('khs-sen') },
    selasa: { day: 'selasa', enabled: true, items: buildSpecialDay('khs-sel') },
    rabu: { day: 'rabu', enabled: true, items: buildSpecialDay('khs-rab') },
    kamis: { day: 'kamis', enabled: true, items: buildSpecialDay('khs-kam') },
    jumat: { day: 'jumat', enabled: true, items: buildSpecialDay('khs-jum', '10:45') },
    sabtu: { day: 'sabtu', enabled: true, items: buildSpecialDay('khs-sab', '11:00') },
    minggu: { day: 'minggu', enabled: false, items: [] },
  },
};

function buildRamadanDay(prefix: string, pulangTime: string): ScheduleItem[] {
  return [
    item(`${prefix}-1`, '07:20', 'masuk_sekolah', 'Bel Masuk Bulan Ramadan', 'musik', 10, 1, 'Masuk pukul 07:30 WIB selama Ramadan'),
    item(`${prefix}-2`, '07:30', 'kegiatan_keagamaan', 'Tadarus Pagi & Sholat Dhuha', 'klasik', 10, 1, 'Pesantren Kilat / Pembiasaan Ramadan'),
    item(`${prefix}-3`, '08:00', 'mulai_pelajaran', 'Jam Pelajaran Ke-1 (Ramadan)', 'klasik', 8, 1, 'Durasi 25 menit per JP'),
    item(`${prefix}-4`, '08:25', 'pergantian_jam', 'Jam Pelajaran Ke-2', 'elektronik', 6, 1, ''),
    item(`${prefix}-5`, '08:50', 'pergantian_jam', 'Jam Pelajaran Ke-3', 'elektronik', 6, 1, ''),
    item(`${prefix}-6`, '09:15', 'istirahat', 'Istirahat Singkat', 'lonceng', 8, 1, ''),
    item(`${prefix}-7`, '09:30', 'masuk_setelah_istirahat', 'Masuk Setelah Istirahat', 'elektronik', 8, 1, ''),
    item(`${prefix}-8`, '09:55', 'pergantian_jam', 'Jam Pelajaran Ke-5', 'elektronik', 6, 1, ''),
    item(`${prefix}-9`, pulangTime, 'pulang', 'Bel Pulang Ramadan', 'musik', 14, 2, ''),
  ];
}

function buildSpecialDay(prefix: string, pulangTime = '11:30'): ScheduleItem[] {
  return [
    item(`${prefix}-1`, '07:00', 'masuk_sekolah', 'Persiapan Kegiatan Khusus / Ujian', 'musik', 10, 1, ''),
    item(`${prefix}-2`, '07:15', 'khusus_pengumuman', 'Pengarahan & Pengumuman Panitia', 'pengumuman', 8, 1, ''),
    item(`${prefix}-3`, '07:30', 'mulai_pelajaran', 'Sesi I Kegiatan / Ujian Dimulai', 'klasik', 10, 1, ''),
    item(`${prefix}-4`, '09:00', 'istirahat', 'Istirahat Pergantian Sesi', 'lonceng', 10, 2, ''),
    item(`${prefix}-5`, '09:30', 'pergantian_sesi', 'Sesi II Kegiatan / Ujian Dimulai', 'elektronik', 8, 2, ''),
    item(`${prefix}-6`, pulangTime, 'pulang', 'Kegiatan Khusus Selesai / Pulang', 'musik', 14, 2, ''),
  ];
}

export const DEFAULT_HOLIDAYS: HolidayItem[] = [
  {
    id: 'hol-1',
    title: 'Hari Raya Natal & Cuti Bersama',
    startDate: '2026-12-25',
    endDate: '2026-12-26',
    category: 'nasional',
    disableRegularBell: true,
    notes: 'Libur Nasional dan Cuti Bersama akhir tahun.',
  },
  {
    id: 'hol-2',
    title: 'Libur Semester Ganjil Tahun Ajaran 2026/2027',
    startDate: '2026-12-21',
    endDate: '2027-01-02',
    category: 'semester',
    disableRegularBell: true,
    notes: 'Tidak ada KBM reguler selama libur semester.',
  },
  {
    id: 'hol-3',
    title: 'Tahun Baru Masehi 2027',
    startDate: '2027-01-01',
    endDate: '2027-01-01',
    category: 'nasional',
    disableRegularBell: true,
    notes: 'Hari Libur Nasional.',
  },
];

export const DEFAULT_SETTINGS: SystemSettings = {
  systemActive: true,
  activeProfile: 'reguler',
  masterVolume: 85,
  preBellNotifyMinutes: 5,
  browserNotifications: true,
  adminPin: '1234',
  operatorPermissions: {
    canManualBell: true,
    canToggleSystem: true,
    canEditSchedule: false,
    canManageHolidays: false,
    canManageSounds: false,
  },
};

export function createDaySchedulesSnapshot(
  source: DaySchedule
): DaySchedule {
  return {
    day: source.day,
    enabled: source.enabled,
    items: source.items.map((it) => ({ ...it })),
  };
}
