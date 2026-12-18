import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellOff,
  CalendarOff,
  Clock,
  Maximize2,
  Monitor,
  Play,
  Power,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BELL_TYPES, PROFILE_LIST } from '../data/defaultData';
import {
  ActiveBellPlayback,
  BellTypeId,
  CustomAudioFile,
  HolidayItem,
  ScheduleItem,
  ScheduleProfile,
  SystemSettings,
  UserRole,
} from '../types/bell';
import { formatCountdown, WibTimeParts } from '../utils/timeWib';
import { SchoolCrest } from './SchoolCrest';

interface DashboardViewProps {
  wib: WibTimeParts;
  settings: SystemSettings;
  userRole: UserRole;
  audioUnlocked: boolean;
  audioError: string | null;
  activePlayback: ActiveBellPlayback | null;
  todayScheduleEnabled: boolean;
  todaySchedules: ScheduleItem[];
  currentActivity: ScheduleItem | null;
  nextSchedule: ScheduleItem | null;
  countdownSeconds: number | null;
  activeHoliday: HolidayItem | null;
  upcomingAlertItem: ScheduleItem | null;
  customAudios: CustomAudioFile[];
  onUnlockAudio: () => Promise<void>;
  onDismissAudioError: () => void;
  onToggleSystem: () => void;
  onChangeProfile: (profile: ScheduleProfile) => void;
  onChangeVolume: (vol: number) => void;
  onTriggerManualBell: (bellType: BellTypeId) => void;
  onStopBell: () => void;
  onOpenTvMode: () => void;
  onToggleFullscreen: () => void;
}

const QUICK_MANUAL_BUTTONS: { bellType: BellTypeId; label: string }[] = [
  { bellType: 'masuk_sekolah', label: 'BEL MASUK' },
  { bellType: 'pergantian_jam', label: 'BEL PERGANTIAN JAM' },
  { bellType: 'istirahat', label: 'BEL ISTIRAHAT' },
  { bellType: 'masuk_setelah_istirahat', label: 'BEL MASUK KEMBALI' },
  { bellType: 'pulang', label: 'BEL PULANG' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  wib,
  settings,
  userRole,
  audioUnlocked,
  audioError,
  activePlayback,
  todayScheduleEnabled,
  todaySchedules,
  currentActivity,
  nextSchedule,
  countdownSeconds,
  activeHoliday,
  upcomingAlertItem,
  onUnlockAudio,
  onDismissAudioError,
  onToggleSystem,
  onChangeProfile,
  onChangeVolume,
  onTriggerManualBell,
  onStopBell,
  onOpenTvMode,
  onToggleFullscreen,
}) => {
  const [selectedManualBell, setSelectedManualBell] = useState<BellTypeId>('upacara_senin');

  const canManual = userRole === 'Administrator' || settings.operatorPermissions.canManualBell;
  const canToggle = userRole === 'Administrator' || settings.operatorPermissions.canToggleSystem;
  const isHolidayMuted = !!activeHoliday && activeHoliday.disableRegularBell;
  const activeProfileMeta = PROFILE_LIST.find((p) => p.key === settings.activeProfile);

  return (
    <div className="space-y-6">
      {/* Autoplay / Audio Error Notices */}
      {!audioUnlocked && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-400/50 bg-amber-500/15 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <VolumeX className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div>
              <p className="text-sm font-bold text-amber-200">
                Audio Otomatis Belum Diaktifkan oleh Browser
              </p>
              <p className="mt-0.5 text-xs text-amber-100/85">
                Kebijakan browser mewajibkan satu kali klik pengguna agar bel otomatis dapat berbunyi tanpa tombol ditekan saat jam jadwal tiba.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void onUnlockAudio()}
            className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-bold text-[#081428] transition-colors hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-white"
          >
            <Volume2 className="h-4 w-4" />
            Aktifkan Audio Sekarang
          </button>
        </div>
      )}

      {audioError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-400/50 bg-red-500/15 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
            <div>
              <p className="text-sm font-bold text-red-200">Peringatan Pemutaran Suara Gagal</p>
              <p className="mt-0.5 text-xs text-red-100/90">{audioError}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void onUnlockAudio()}
              className="whitespace-nowrap rounded-lg bg-red-500 px-3 py-2 text-xs font-semibold text-white hover:bg-red-400"
            >
              Aktifkan Ulang Audio
            </button>
            <button
              type="button"
              onClick={onDismissAudioError}
              className="whitespace-nowrap rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Active Ringing Indicator Banner */}
      {activePlayback && (
        <div className="flex flex-col gap-4 rounded-xl border border-amber-400 bg-gradient-to-r from-[#1E40AF] via-[#1D4ED8] to-[#0C1E3E] px-6 py-5 shadow-lg sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-[#081428]">
              <Bell className="h-8 w-8 animate-bell-swing" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-200">
                <span>BEL SEDANG BERBUNYI</span>
                <span aria-hidden="true">·</span>
                <span>Mode {activePlayback.mode}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Putaran {activePlayback.repeatCurrent}/{activePlayback.repeatTotal}
                </span>
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-white">
                {activePlayback.activityName}
              </h2>
              <p className="text-xs text-blue-100/85">{activePlayback.soundName}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden h-8 items-end gap-1 sm:flex" aria-hidden="true">
              <span className="h-4 w-1.5 rounded-sm bg-amber-300 animate-sound-bar" />
              <span className="h-7 w-1.5 rounded-sm bg-amber-300 animate-sound-bar [animation-delay:150ms]" />
              <span className="h-5 w-1.5 rounded-sm bg-amber-300 animate-sound-bar [animation-delay:300ms]" />
              <span className="h-8 w-1.5 rounded-sm bg-amber-300 animate-sound-bar [animation-delay:100ms]" />
              <span className="h-4 w-1.5 rounded-sm bg-amber-300 animate-sound-bar [animation-delay:250ms]" />
            </div>
            <button
              type="button"
              onClick={onStopBell}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-red-500"
            >
              <Square className="h-4 w-4 fill-current" />
              Hentikan Suara
            </button>
          </div>
        </div>
      )}

      {/* Pre-bell notification notice */}
      {!activePlayback && upcomingAlertItem && countdownSeconds !== null && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-blue-400/40 bg-[#1E40AF]/25 px-5 py-3 text-sm text-blue-100">
          <div className="flex items-center gap-3">
            <Clock className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Persiapan bel berikutnya: <strong className="text-white">{upcomingAlertItem.activityName}</strong> pada pukul{' '}
              <strong className="font-mono-clock text-amber-300">{upcomingAlertItem.time} WIB</strong>
            </span>
          </div>
          <span className="font-mono-clock text-sm font-bold text-amber-300">
            -{formatCountdown(countdownSeconds)}
          </span>
        </div>
      )}

      {/* Hero Clock & School Identity Section */}
      <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Identity */}
          <div className="flex items-start gap-4 sm:items-center">
            <SchoolCrest size="lg" />
            <div>
              <p className="text-xs font-bold tracking-wider text-amber-300">
                BERLIAN · Beriman, Berilmu, dan Peduli Lingkungan
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                SMART SCHOOL BELL
              </h1>
              <p className="text-base font-bold text-blue-200 sm:text-lg">
                SD NEGERI 1 NGANTRU
              </p>
              <p className="mt-1 text-xs italic text-slate-300 sm:text-sm">
                &ldquo;Disiplin Waktu, Semangat Belajar, Meraih Prestasi.&rdquo;
              </p>
            </div>
          </div>

          {/* System Status & Display Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!canToggle}
              onClick={onToggleSystem}
              className={`inline-flex items-center gap-2.5 whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm font-bold transition-colors ${
                settings.systemActive
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                  : 'border-red-400/50 bg-red-500/20 text-red-200 hover:bg-red-500/30'
              } ${!canToggle ? 'cursor-not-allowed opacity-60' : ''}`}
              title={canToggle ? 'Ubah status sistem bel otomatis' : 'Hanya Administrator / Operator berizin'}
            >
              <Power className="h-4 w-4" />
              <span>Sistem Bel: {settings.systemActive ? 'AKTIF' : 'NONAKTIF'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenTvMode}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
            >
              <Monitor className="h-4 w-4" />
              Mode TV / Proyektor
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-white/10"
            >
              <Maximize2 className="h-4 w-4" />
              Layar Penuh
            </button>
          </div>
        </div>

        {/* Dominant Digital Clock Display */}
        <div className="mt-8 border-t border-white/10 pt-8 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-semibold text-blue-200 sm:text-base">
            <span>{wib.formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-amber-300">Waktu Indonesia Barat (WIB)</span>
            <span aria-hidden="true">·</span>
            <span>{activeProfileMeta?.label ?? 'Jadwal Reguler'}</span>
          </div>

          <div
            className="font-mono-clock mt-3 select-none font-extrabold tracking-tight text-white"
            style={{ fontSize: 'clamp(3.75rem, 11vw, 7.5rem)', lineHeight: 1 }}
            aria-live="off"
          >
            {wib.hhmmss}
          </div>

          {/* Holiday Override Alert inside Hero */}
          {activeHoliday && (
            <div className="mx-auto mt-5 inline-flex items-center gap-2.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-4 py-2 text-sm font-semibold text-amber-200">
              <CalendarOff className="h-4 w-4 shrink-0 text-amber-300" />
              <span>
                Hari Ini: {activeHoliday.title} —{' '}
                {activeHoliday.disableRegularBell
                  ? 'Bel reguler otomatis dinonaktifkan'
                  : 'Kegiatan khusus sekolah aktif'}
              </span>
            </div>
          )}
        </div>

        {/* 3-Column Operational Metrics Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#081428]/70 p-4">
            <p className="text-xs font-semibold text-slate-400">Kegiatan Sedang Berlangsung</p>
            <p className="mt-1.5 text-lg font-bold text-white">
              {isHolidayMuted
                ? 'Hari Libur / Tanpa KBM'
                : !todayScheduleEnabled
                  ? 'Hari Non-Aktif'
                  : currentActivity
                    ? currentActivity.activityName
                    : 'Di Luar Jam Pelajaran'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {currentActivity && !isHolidayMuted
                ? `Dimulai pukul ${currentActivity.time} WIB`
                : 'Menunggu jadwal aktif berikutnya'}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#081428]/70 p-4">
            <p className="text-xs font-semibold text-slate-400">Jadwal Kegiatan Berikutnya</p>
            <p className="mt-1.5 text-lg font-bold text-amber-300">
              {isHolidayMuted
                ? 'Bel Reguler Diliburkan'
                : nextSchedule
                  ? nextSchedule.activityName
                  : 'Tidak Ada Jadwal Lagi Hari Ini'}
            </p>
            <p className="mt-1 font-mono-clock text-xs text-slate-300">
              {nextSchedule && !isHolidayMuted
                ? `Pukul ${nextSchedule.time} WIB · ${
                    BELL_TYPES.find((b) => b.id === nextSchedule.bellType)?.shortLabel ?? ''
                  }`
                : 'Semua jadwal hari ini telah selesai'}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#081428]/70 p-4">
            <p className="text-xs font-semibold text-slate-400">Hitung Mundur Menuju Bel</p>
            <p className="font-mono-clock mt-1.5 text-3xl font-extrabold text-amber-400">
              {isHolidayMuted || countdownSeconds === null
                ? '--:--:--'
                : formatCountdown(countdownSeconds)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {settings.systemActive
                ? audioUnlocked
                  ? 'Pemantauan otomatis setiap detik (WIB)'
                  : 'Menunggu aktivasi izin audio browser'
                : 'Sistem bel otomatis sedang NONAKTIF'}
            </p>
          </div>
        </div>
      </section>

      {/* Middle Row: Kontrol Manual + Profil & Volume */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Manual Controls (2 columns) */}
        <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6 lg:col-span-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Kontrol Bel Manual Cepat</h2>
              <p className="text-xs text-slate-400">
                Tekan tombol di bawah untuk membunyikan bel secara langsung kapan saja.
              </p>
            </div>
            {activePlayback && (
              <span className="text-xs font-semibold text-amber-300">
                Sedang Memutar Audio...
              </span>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {QUICK_MANUAL_BUTTONS.map((btn) => (
              <button
                key={btn.bellType}
                type="button"
                disabled={!canManual}
                onClick={() => onTriggerManualBell(btn.bellType)}
                className={`flex items-center justify-center gap-2.5 rounded-xl border border-blue-400/30 bg-[#1E40AF]/45 px-4 py-3.5 text-sm font-bold text-white transition-all hover:border-amber-400/60 hover:bg-[#1D4ED8] active:scale-[0.99] ${
                  !canManual ? 'cursor-not-allowed opacity-50' : ''
                }`}
              >
                <Bell className="h-4 w-4 shrink-0 text-amber-300" />
                <span className="truncate">{btn.label}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={onStopBell}
              className="flex items-center justify-center gap-2.5 rounded-xl border border-red-400/50 bg-red-600/80 px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-red-500 active:scale-[0.99]"
            >
              <Square className="h-4 w-4 shrink-0 fill-current" />
              <span>HENTIKAN SUARA</span>
            </button>
          </div>

          {/* All 15 Bell Types Manual Launcher */}
          <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
            <label htmlFor="manual-other-bell" className="shrink-0 text-xs font-semibold text-slate-300">
              Bunyikan Jenis Bel Lainnya:
            </label>
            <select
              id="manual-other-bell"
              value={selectedManualBell}
              onChange={(e) => setSelectedManualBell(e.target.value as BellTypeId)}
              className="w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
            >
              {BELL_TYPES.map((bt) => (
                <option key={bt.id} value={bt.id}>
                  {bt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!canManual}
              onClick={() => onTriggerManualBell(selectedManualBell)}
              className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-[#081428] transition-colors hover:bg-amber-300 ${
                !canManual ? 'cursor-not-allowed opacity-50' : ''
              }`}
            >
              <Play className="h-4 w-4 fill-current" />
              Bunyikan
            </button>
          </div>
        </section>

        {/* Master Volume & Active Schedule Profile */}
        <section className="flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
          <div>
            <h2 className="text-lg font-bold text-white">Profil Jadwal & Volume</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Pilih profil jadwal aktif dan atur volume keluaran suara master.
            </p>

            <div className="mt-4 space-y-2">
              {PROFILE_LIST.map((prof) => {
                const isSelected = settings.activeProfile === prof.key;
                return (
                  <button
                    key={prof.key}
                    type="button"
                    onClick={() => onChangeProfile(prof.key)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-amber-400 bg-amber-400/15 text-white'
                        : 'border-white/10 bg-[#081428]/60 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{prof.label}</span>
                      {isSelected && (
                        <span className="text-xs font-bold text-amber-300">Aktif</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">{prof.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-white/10 pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-200">Volume Master</span>
              <span className="font-mono-clock font-bold text-amber-300">
                {settings.masterVolume}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.masterVolume}
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              aria-label="Volume Master"
              className="mt-2 h-2 w-full cursor-pointer accent-amber-400"
            />
          </div>
        </section>
      </div>

      {/* Today's Timeline Overview */}
      <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">
              Agenda Bel Hari Ini ({wib.dayLabel})
            </h2>
            <p className="text-xs text-slate-400">
              {activeProfileMeta?.label} · Total {todaySchedules.filter((s) => s.enabled).length} jadwal aktif
            </p>
          </div>
          {!settings.systemActive && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-300">
              <BellOff className="h-4 w-4" />
              Bel otomatis sedang dimatikan
            </span>
          )}
        </div>

        {todaySchedules.length === 0 ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#081428]/50 p-6 text-center text-sm text-slate-400">
            Tidak ada jadwal bel yang terdaftar untuk hari {wib.dayLabel} pada profil ini.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs font-semibold text-slate-400">
                  <th className="py-2.5 pr-4">Jam (WIB)</th>
                  <th className="py-2.5 pr-4">Nama Kegiatan</th>
                  <th className="py-2.5 pr-4">Jenis Bel</th>
                  <th className="py-2.5 pr-4">Pengulangan</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {todaySchedules.map((item) => {
                  const isCurrent = currentActivity?.id === item.id;
                  const isNext = nextSchedule?.id === item.id;
                  const isPassed = item.time < wib.hhmm && !isCurrent;
                  const bellLabel =
                    BELL_TYPES.find((b) => b.id === item.bellType)?.shortLabel ?? item.bellType;

                  return (
                    <tr
                      key={item.id}
                      className={
                        isNext
                          ? 'bg-amber-400/10 text-white'
                          : isCurrent
                            ? 'bg-blue-500/15 text-white'
                            : isPassed
                              ? 'text-slate-500'
                              : 'text-slate-200'
                      }
                    >
                      <td className="font-mono-clock py-3 pr-4 font-bold">
                        {item.time}
                      </td>
                      <td className="py-3 pr-4 font-semibold">{item.activityName}</td>
                      <td className="py-3 pr-4 text-xs">{bellLabel}</td>
                      <td className="tabular-nums py-3 pr-4 text-xs">
                        {item.repeatCount}x ({item.durationSec} dtk)
                      </td>
                      <td className="py-3 text-right text-xs font-semibold">
                        {!item.enabled
                          ? 'Nonaktif'
                          : isHolidayMuted
                            ? 'Diliburkan'
                            : isNext
                              ? 'Berikutnya'
                              : isCurrent
                                ? 'Berlangsung'
                                : isPassed
                                  ? 'Selesai'
                                  : 'Terjadwal'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
