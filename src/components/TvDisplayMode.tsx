import React from 'react';
import { Bell, CalendarOff, Maximize2, Minimize2, Square, Volume2, VolumeX, X } from 'lucide-react';
import { PROFILE_LIST } from '../data/defaultData';
import {
  ActiveBellPlayback,
  HolidayItem,
  ScheduleItem,
  SystemSettings,
} from '../types/bell';
import { formatCountdown, WibTimeParts } from '../utils/timeWib';
import { SchoolCrest } from './SchoolCrest';

interface TvDisplayModeProps {
  wib: WibTimeParts;
  settings: SystemSettings;
  audioUnlocked: boolean;
  activePlayback: ActiveBellPlayback | null;
  currentActivity: ScheduleItem | null;
  nextSchedule: ScheduleItem | null;
  countdownSeconds: number | null;
  activeHoliday: HolidayItem | null;
  isFullscreen: boolean;
  onUnlockAudio: () => Promise<void>;
  onStopBell: () => void;
  onToggleFullscreen: () => void;
  onExitTvMode: () => void;
}

export const TvDisplayMode: React.FC<TvDisplayModeProps> = ({
  wib,
  settings,
  audioUnlocked,
  activePlayback,
  currentActivity,
  nextSchedule,
  countdownSeconds,
  activeHoliday,
  isFullscreen,
  onUnlockAudio,
  onStopBell,
  onToggleFullscreen,
  onExitTvMode,
}) => {
  const isHolidayMuted = !!activeHoliday && activeHoliday.disableRegularBell;
  const profileLabel =
    PROFILE_LIST.find((p) => p.key === settings.activeProfile)?.label ?? 'Jadwal Reguler';

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#081428] p-6 text-white sm:p-10">
      {/* Top School Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-4">
          <SchoolCrest size="md" />
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              SMART SCHOOL BELL · SD NEGERI 1 NGANTRU
            </h1>
            <p className="text-xs font-semibold text-amber-300 sm:text-sm">
              BERLIAN (Beriman, Berilmu, dan Peduli Lingkungan) · &ldquo;Disiplin Waktu, Semangat Belajar, Meraih Prestasi.&rdquo;
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {!audioUnlocked && (
            <button
              type="button"
              onClick={() => void onUnlockAudio()}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-[#081428] hover:bg-amber-300"
            >
              <VolumeX className="h-4 w-4" />
              Aktifkan Audio
            </button>
          )}
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            {isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
          </button>
          <button
            type="button"
            onClick={onExitTvMode}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
            Tutup Mode TV
          </button>
        </div>
      </header>

      {/* Center Ultra-Large Clock */}
      <main className="my-auto flex flex-col items-center justify-center py-8 text-center">
        <div className="flex flex-wrap items-center justify-center gap-3 text-lg font-semibold text-blue-200 sm:text-2xl">
          <span>{wib.formattedDate}</span>
          <span aria-hidden="true">·</span>
          <span className="font-bold text-amber-300">WIB (Asia/Jakarta)</span>
          <span aria-hidden="true">·</span>
          <span>{profileLabel}</span>
        </div>

        <div
          className="font-mono-clock mt-4 select-none font-extrabold tracking-tight text-white"
          style={{ fontSize: 'clamp(4.5rem, 15vw, 11.5rem)', lineHeight: 0.95 }}
        >
          {wib.hhmmss}
        </div>

        {activePlayback ? (
          <div className="mt-8 flex flex-col items-center gap-4 rounded-2xl border border-amber-400 bg-[#1E40AF]/40 px-8 py-6">
            <div className="flex items-center gap-4">
              <Bell className="h-10 w-10 text-amber-300 animate-bell-swing" />
              <div className="text-left">
                <p className="text-xs font-bold tracking-wider text-amber-300">
                  BEL SEDANG BERBUNYI
                </p>
                <p className="text-2xl font-extrabold text-white sm:text-3xl">
                  {activePlayback.activityName}
                </p>
              </div>
              <button
                type="button"
                onClick={onStopBell}
                className="ml-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-500"
              >
                <Square className="h-4 w-4 fill-current" />
                Hentikan
              </button>
            </div>
          </div>
        ) : activeHoliday ? (
          <div className="mt-8 inline-flex items-center gap-3 rounded-xl border border-amber-400/40 bg-amber-400/15 px-6 py-3.5 text-lg font-bold text-amber-200">
            <CalendarOff className="h-6 w-6 text-amber-300" />
            <span>
              {activeHoliday.title} ({isHolidayMuted ? 'Bel Reguler Nonaktif' : 'Kegiatan Khusus'})
            </span>
          </div>
        ) : null}
      </main>

      {/* Bottom Status Strip */}
      <footer className="grid grid-cols-1 gap-4 border-t border-white/10 pt-6 md:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#0C1E3E] p-5">
          <p className="text-xs font-semibold text-slate-400">Status Sistem Bel</p>
          <p className={`mt-1 text-2xl font-extrabold ${settings.systemActive ? 'text-emerald-300' : 'text-red-300'}`}>
            {settings.systemActive ? 'AKTIF (OTOMATIS)' : 'NONAKTIF'}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
            <Volume2 className="h-3.5 w-3.5 text-amber-300" />
            Volume Master {settings.masterVolume}% · {audioUnlocked ? 'Audio Siap' : 'Perlu Aktivasi Audio'}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0C1E3E] p-5">
          <p className="text-xs font-semibold text-slate-400">Kegiatan Sedang Berlangsung</p>
          <p className="mt-1 text-2xl font-extrabold text-white">
            {isHolidayMuted
              ? 'Hari Libur Sekolah'
              : currentActivity
                ? currentActivity.activityName
                : 'Di Luar Jam Pelajaran'}
          </p>
          <p className="mt-1 text-xs text-slate-300">
            {currentActivity && !isHolidayMuted ? `Mulai ${currentActivity.time} WIB` : 'Menunggu jadwal berikutnya'}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0C1E3E] p-5">
          <p className="text-xs font-semibold text-slate-400">Jadwal Berikutnya & Hitung Mundur</p>
          <div className="mt-1 flex items-baseline justify-between gap-4">
            <p className="truncate text-xl font-extrabold text-amber-300">
              {isHolidayMuted
                ? 'Tidak Ada Bel'
                : nextSchedule
                  ? `${nextSchedule.time} — ${nextSchedule.activityName}`
                  : 'Selesai Hari Ini'}
            </p>
            <span className="font-mono-clock shrink-0 text-2xl font-extrabold text-white">
              {isHolidayMuted || countdownSeconds === null
                ? '--:--:--'
                : formatCountdown(countdownSeconds)}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
