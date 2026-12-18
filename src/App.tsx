import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BELL_TYPES,
  PROFILE_LIST,
} from './data/defaultData';
import { DashboardView } from './components/DashboardView';
import { HistoryAndSettingsView } from './components/HistoryAndSettingsView';
import { HolidayManagerView } from './components/HolidayManagerView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ScheduleManagerView } from './components/ScheduleManagerView';
import { SchoolCrest } from './components/SchoolCrest';
import { SoundManagerView } from './components/SoundManagerView';
import { TvDisplayMode } from './components/TvDisplayMode';
import {
  ActiveBellPlayback,
  BellHistoryItem,
  BellTypeId,
  CustomAudioFile,
  HolidayItem,
  OperatorLogItem,
  ProfileSchedules,
  ScheduleItem,
  ScheduleProfile,
  SoundReference,
  SystemSettings,
  UserRole,
} from './types/bell';
import { bellAudioEngine } from './utils/audioEngine';
import {
  deleteCustomAudioFile,
  hydrateFromIDBIfNeeded,
  listCustomAudioFiles,
  loadInitialHistory,
  loadInitialHolidays,
  loadInitialLogs,
  loadInitialSchedules,
  loadInitialSettings,
  loadTriggeredKeys,
  saveCustomAudioFile,
  saveHistory,
  saveHolidays,
  saveLogs,
  saveSchedules,
  saveSettings,
  saveTriggeredKey,
} from './utils/storage';
import { getWibTimeParts, timeToSeconds, WibTimeParts } from './utils/timeWib';

type AppTab = 'dashboard' | 'jadwal' | 'suara' | 'libur' | 'riwayat';

const NAV_TABS: { key: AppTab; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'jadwal', label: 'Jadwal Bel' },
  { key: 'suara', label: 'Suara Bel' },
  { key: 'libur', label: 'Hari Libur' },
  { key: 'riwayat', label: 'Riwayat & Akses' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [tvMode, setTvMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [wib, setWib] = useState<WibTimeParts>(() => getWibTimeParts());
  const [schedules, setSchedules] = useState<ProfileSchedules>(() => loadInitialSchedules());
  const [holidays, setHolidays] = useState<HolidayItem[]>(() => loadInitialHolidays());
  const [settings, setSettings] = useState<SystemSettings>(() => loadInitialSettings());
  const [history, setHistory] = useState<BellHistoryItem[]>(() => loadInitialHistory());
  const [logs, setLogs] = useState<OperatorLogItem[]>(() => loadInitialLogs());
  const [customAudios, setCustomAudios] = useState<CustomAudioFile[]>([]);
  const [userRole, setUserRole] = useState<UserRole>('Administrator');

  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(() =>
    bellAudioEngine.isAudioUnlocked()
  );
  const [audioError, setAudioError] = useState<string | null>(null);
  const [activePlayback, setActivePlayback] = useState<ActiveBellPlayback | null>(null);

  const triggeredKeysRef = useRef<Record<string, boolean>>(loadTriggeredKeys());
  const notifiedKeysRef = useRef<Record<string, boolean>>({});

  // Hydrate from IndexedDB & load custom audio metadata
  useEffect(() => {
    void (async () => {
      const [idbData, audioFiles] = await Promise.all([
        hydrateFromIDBIfNeeded(),
        listCustomAudioFiles(),
      ]);
      setCustomAudios(audioFiles);
      if (idbData.schedules && !localStorage.getItem('ssb_ngantru_schedules_v1')) {
        setSchedules(idbData.schedules);
      }
      if (idbData.holidays && !localStorage.getItem('ssb_ngantru_holidays_v1')) {
        setHolidays(idbData.holidays);
      }
      if (idbData.settings && !localStorage.getItem('ssb_ngantru_settings_v1')) {
        setSettings(idbData.settings);
      }
    })();
  }, []);

  // Subscribe to audio engine playback & unlock status
  useEffect(() => {
    bellAudioEngine.setMasterVolume(settings.masterVolume);
    const unsubPlay = bellAudioEngine.subscribePlayback(setActivePlayback);
    const unsubUnlock = bellAudioEngine.subscribeUnlock(setAudioUnlocked);
    return () => {
      unsubPlay();
      unsubUnlock();
    };
  }, [settings.masterVolume]);

  // Listen to fullscreen state changes
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Unlock audio automatically on first explicit pointer/keyboard interaction if suspended
  useEffect(() => {
    const handleFirstGesture = () => {
      if (!bellAudioEngine.isAudioUnlocked()) {
        void bellAudioEngine.unlockAudio();
      }
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    return () => window.removeEventListener('pointerdown', handleFirstGesture);
  }, []);

  const appendLog = useCallback(
    (action: string, detail: string, roleOverride?: UserRole) => {
      const nowWib = getWibTimeParts();
      const entry: OperatorLogItem = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        wibDateTime: `${nowWib.dateIso} ${nowWib.hhmmss}`,
        role: roleOverride ?? userRole,
        action,
        detail,
      };
      setLogs((prev) => {
        const next = [entry, ...prev].slice(0, 300);
        saveLogs(next);
        return next;
      });
    },
    [userRole]
  );

  const appendHistory = useCallback(
    (entry: Omit<BellHistoryItem, 'id' | 'timestamp'>) => {
      const full: BellHistoryItem = {
        ...entry,
        id: `his-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
      };
      setHistory((prev) => {
        const next = [full, ...prev].slice(0, 300);
        saveHistory(next);
        return next;
      });
    },
    []
  );

  const playBellWithRecord = useCallback(
    async (params: {
      bellType: BellTypeId;
      activityName: string;
      soundId: SoundReference;
      durationSec: number;
      repeatCount: number;
      mode: 'Otomatis' | 'Manual' | 'Tes';
    }) => {
      const nowWib = getWibTimeParts();
      const soundName = bellAudioEngine.getSoundDisplayName(params.soundId, customAudios);
      setAudioError(null);

      try {
        await bellAudioEngine.playBell({
          bellType: params.bellType,
          activityName: params.activityName,
          soundId: params.soundId,
          durationSec: params.durationSec,
          repeatCount: params.repeatCount,
          mode: params.mode,
          volumePercent: settings.masterVolume,
          customAudios,
          onFinish: (status, errMsg) => {
            appendHistory({
              wibDate: nowWib.dateIso,
              wibTime: nowWib.hhmmss,
              bellType: params.bellType,
              activityName: params.activityName,
              soundName,
              mode: params.mode,
              status,
              errorMessage: errMsg,
            });
          },
        });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Suara bel gagal diputar. Pastikan izin audio browser aktif.';
        setAudioError(msg);
      }
    },
    [appendHistory, customAudios, settings.masterVolume]
  );

  // Active Holiday Check for today (WIB)
  const activeHoliday = useMemo(() => {
    return (
      holidays.find((h) => wib.dateIso >= h.startDate && wib.dateIso <= h.endDate) ?? null
    );
  }, [holidays, wib.dateIso]);

  const todayDaySchedule = schedules[settings.activeProfile][wib.dayKey];
  const todaySortedSchedules = useMemo(() => {
    return [...todayDaySchedule.items].sort((a, b) => a.time.localeCompare(b.time));
  }, [todayDaySchedule]);

  const enabledTodaySchedules = useMemo(() => {
    if (!todayDaySchedule.enabled) return [];
    return todaySortedSchedules.filter((it) => it.enabled);
  }, [todayDaySchedule.enabled, todaySortedSchedules]);

  // Current Activity & Next Schedule + Countdown
  const { currentActivity, nextSchedule, countdownSeconds, upcomingAlertItem } = useMemo(() => {
    const nowSec = wib.totalSecondsOfDay;
    let current: ScheduleItem | null = null;
    let next: ScheduleItem | null = null;

    for (let i = 0; i < enabledTodaySchedules.length; i++) {
      const item = enabledTodaySchedules[i];
      const itemSec = timeToSeconds(item.time);
      if (itemSec <= nowSec) {
        current = item;
      } else {
        next = item;
        break;
      }
    }

    const countdown = next ? Math.max(0, timeToSeconds(next.time) - nowSec) : null;
    const notifyLimitSec = settings.preBellNotifyMinutes * 60;
    const upcomingAlert =
      next &&
      countdown !== null &&
      notifyLimitSec > 0 &&
      countdown > 0 &&
      countdown <= notifyLimitSec &&
      settings.systemActive &&
      !(activeHoliday && activeHoliday.disableRegularBell)
        ? next
        : null;

    return {
      currentActivity: current,
      nextSchedule: next,
      countdownSeconds: countdown,
      upcomingAlertItem: upcomingAlert,
    };
  }, [
    activeHoliday,
    enabledTodaySchedules,
    settings.preBellNotifyMinutes,
    settings.systemActive,
    wib.totalSecondsOfDay,
  ]);

  // Real-time 250ms WIB tick & automatic scheduler
  useEffect(() => {
    const interval = window.setInterval(() => {
      const nowWib = getWibTimeParts();
      setWib((prev) => (prev.hhmmss === nowWib.hhmmss ? prev : nowWib));

      // Evaluate automatic bell trigger
      if (!settings.systemActive) return;

      const holidayToday = holidays.find(
        (h) => nowWib.dateIso >= h.startDate && nowWib.dateIso <= h.endDate
      );
      if (holidayToday && holidayToday.disableRegularBell) return;

      const dayObj = schedules[settings.activeProfile][nowWib.dayKey];
      if (!dayObj.enabled) return;

      // Trigger only within the first 5 seconds of the scheduled minute to avoid late drift triggers
      if (nowWib.second <= 5) {
        for (const item of dayObj.items) {
          if (!item.enabled) continue;
          if (item.time === nowWib.hhmm) {
            const triggerKey = `${nowWib.dateIso}|${settings.activeProfile}|${item.id}|${item.time}`;
            if (!triggeredKeysRef.current[triggerKey]) {
              triggeredKeysRef.current[triggerKey] = true;
              saveTriggeredKey(triggerKey);
              void playBellWithRecord({
                bellType: item.bellType,
                activityName: item.activityName,
                soundId: item.soundId,
                durationSec: item.durationSec,
                repeatCount: item.repeatCount,
                mode: 'Otomatis',
              });
            }
          }
        }
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [
    holidays,
    playBellWithRecord,
    schedules,
    settings.activeProfile,
    settings.systemActive,
  ]);

  // Optional Browser Notification for upcoming bell
  useEffect(() => {
    if (!upcomingAlertItem || !settings.browserNotifications) return;
    const key = `${wib.dateIso}|${upcomingAlertItem.id}|${upcomingAlertItem.time}`;
    if (notifiedKeysRef.current[key]) return;
    notifiedKeysRef.current[key] = true;

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Pengingat Bel Sekolah — SD Negeri 1 Ngantru', {
        body: `${upcomingAlertItem.activityName} akan berbunyi pukul ${upcomingAlertItem.time} WIB.`,
        icon: '/pwa-192x192.png',
      });
    }
  }, [settings.browserNotifications, upcomingAlertItem, wib.dateIso]);

  // Action Handlers
  const handleUnlockAudio = async () => {
    const ok = await bellAudioEngine.unlockAudio();
    setAudioUnlocked(ok);
    if (ok) {
      setAudioError(null);
      appendLog('Aktivasi Audio', 'Izin pemutaran audio otomatis browser diaktifkan');
    } else {
      setAudioError('Browser masih menahan akses audio. Coba klik tombol sekali lagi.');
    }
  };

  const handleToggleSystem = () => {
    const nextActive = !settings.systemActive;
    const nextSettings = { ...settings, systemActive: nextActive };
    setSettings(nextSettings);
    saveSettings(nextSettings);
    appendLog(
      nextActive ? 'Aktifkan Sistem Bel' : 'Nonaktifkan Sistem Bel',
      `Status sistem bel otomatis diubah menjadi ${nextActive ? 'AKTIF' : 'NONAKTIF'}`
    );
  };

  const handleChangeProfile = (profile: ScheduleProfile) => {
    const nextSettings = { ...settings, activeProfile: profile };
    setSettings(nextSettings);
    saveSettings(nextSettings);
    const label = PROFILE_LIST.find((p) => p.key === profile)?.label ?? profile;
    appendLog('Ubah Profil Jadwal', `Profil aktif diganti ke ${label}`);
  };

  const handleChangeVolume = (vol: number) => {
    bellAudioEngine.setMasterVolume(vol);
    const nextSettings = { ...settings, masterVolume: vol };
    setSettings(nextSettings);
    saveSettings(nextSettings);
  };

  const handleTriggerManualBell = (bellType: BellTypeId) => {
    const meta = BELL_TYPES.find((b) => b.id === bellType);
    if (!meta) return;
    // Prefer sound configured in today's schedule for that bell type if present
    const matchingToday = todaySortedSchedules.find((s) => s.bellType === bellType);
    const soundId = matchingToday?.soundId ?? meta.defaultSound;
    const durationSec = matchingToday?.durationSec ?? meta.defaultDurationSec;
    const repeatCount = matchingToday?.repeatCount ?? meta.defaultRepeat;

    appendLog('Bunyikan Bel Manual', meta.label);
    void playBellWithRecord({
      bellType,
      activityName: meta.label,
      soundId,
      durationSec,
      repeatCount,
      mode: 'Manual',
    });
  };

  const handleStopBell = () => {
    bellAudioEngine.stop('Dihentikan');
    appendLog('Hentikan Suara Bel', 'Pemutaran suara bel dihentikan secara manual');
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in some embedded previews
    }
  };

  const handleUpdateSchedules = (
    next: ProfileSchedules,
    logAction: string,
    logDetail: string
  ) => {
    setSchedules(next);
    saveSchedules(next);
    appendLog(logAction, logDetail);
  };

  const handleUpdateHolidays = (
    next: HolidayItem[],
    logAction: string,
    logDetail: string
  ) => {
    setHolidays(next);
    saveHolidays(next);
    appendLog(logAction, logDetail);
  };

  const handleUpdateSettings = (
    next: SystemSettings,
    logAction: string,
    logDetail: string
  ) => {
    setSettings(next);
    saveSettings(next);
    appendLog(logAction, logDetail);
  };

  const handleUploadAudioFiles = async (files: FileList) => {
    const validFiles = Array.from(files).filter(
      (f) =>
        f.type === 'audio/mpeg' ||
        f.type === 'audio/wav' ||
        f.type === 'audio/x-wav' ||
        f.name.toLowerCase().endsWith('.mp3') ||
        f.name.toLowerCase().endsWith('.wav')
    );

    if (validFiles.length === 0) {
      throw new Error('Format file tidak didukung. Unggah file berformat .MP3 atau .WAV.');
    }

    for (const file of validFiles) {
      const durationSec = await readAudioDuration(file);
      const meta: CustomAudioFile = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        mimeType: file.type || 'audio/mpeg',
        size: file.size,
        durationSec,
        createdAt: new Date().toISOString(),
      };
      await saveCustomAudioFile(meta, file);
      appendLog('Upload Suara Khusus', `${file.name} (${durationSec.toFixed(1)} dtk)`);
    }

    const updated = await listCustomAudioFiles();
    setCustomAudios(updated);
  };

  const handleDeleteCustomAudio = async (audio: CustomAudioFile) => {
    await deleteCustomAudioFile(audio.id);
    const updated = await listCustomAudioFiles();
    setCustomAudios(updated);
    appendLog('Hapus Suara Khusus', audio.name);
  };

  const handleAssignSoundToBellType = (bellType: BellTypeId, soundId: SoundReference) => {
    const nextSchedules: ProfileSchedules = { ...schedules };
    for (const profileKey of Object.keys(nextSchedules) as ScheduleProfile[]) {
      const profileDays = { ...nextSchedules[profileKey] };
      for (const dayKey of Object.keys(profileDays) as Array<keyof typeof profileDays>) {
        profileDays[dayKey] = {
          ...profileDays[dayKey],
          items: profileDays[dayKey].items.map((item) =>
            item.bellType === bellType ? { ...item, soundId } : item
          ),
        };
      }
      nextSchedules[profileKey] = profileDays;
    }
    setSchedules(nextSchedules);
    saveSchedules(nextSchedules);
    const bellLabel = BELL_TYPES.find((b) => b.id === bellType)?.label ?? bellType;
    const soundLabel = bellAudioEngine.getSoundDisplayName(soundId, customAudios);
    appendLog('Ubah Suara Kegiatan', `${bellLabel} diatur menggunakan ${soundLabel}`);
  };

  const handleRestoredBackup = async () => {
    setSchedules(loadInitialSchedules());
    setHolidays(loadInitialHolidays());
    setSettings(loadInitialSettings());
    setHistory(loadInitialHistory());
    setLogs(loadInitialLogs());
    const audioFiles = await listCustomAudioFiles();
    setCustomAudios(audioFiles);
    appendLog('Restore Backup', 'Konfigurasi dipulihkan dari file JSON', 'Administrator');
  };

  return (
    <div className="min-h-screen bg-[#081428] text-white">
      {/* Top Bar Contract: 3 Zones (Brand — Nav Links — 1 Primary Action) */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#081428]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="flex shrink-0 items-center gap-3 whitespace-nowrap text-left"
          >
            <SchoolCrest size="sm" />
            <span className="text-base font-extrabold tracking-tight text-white sm:text-lg">
              SMART SCHOOL BELL
            </span>
          </button>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav className="hidden items-center gap-6 md:flex" aria-label="Navigasi Utama">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'border-amber-400 text-amber-300'
                      : 'border-transparent text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setTvMode(true)}
              className="whitespace-nowrap rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-blue-600"
            >
              Mode TV
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Compact Navigation Strip */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-white/5 px-4 py-2 md:hidden">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  isActive
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-white">SD Negeri 1 Ngantru</span>
                <span aria-hidden="true">·</span>
                <span>Peran Aktif: {userRole}</span>
                <span aria-hidden="true">·</span>
                <span>{audioUnlocked ? 'Audio Siap Otomatis' : 'Audio Menunggu Aktivasi'}</span>
              </div>
              <PWAInstallButton />
            </div>

            <DashboardView
              wib={wib}
              settings={settings}
              userRole={userRole}
              audioUnlocked={audioUnlocked}
              audioError={audioError}
              activePlayback={activePlayback}
              todayScheduleEnabled={todayDaySchedule.enabled}
              todaySchedules={todaySortedSchedules}
              currentActivity={currentActivity}
              nextSchedule={nextSchedule}
              countdownSeconds={countdownSeconds}
              activeHoliday={activeHoliday}
              upcomingAlertItem={upcomingAlertItem}
              customAudios={customAudios}
              onUnlockAudio={handleUnlockAudio}
              onDismissAudioError={() => setAudioError(null)}
              onToggleSystem={handleToggleSystem}
              onChangeProfile={handleChangeProfile}
              onChangeVolume={handleChangeVolume}
              onTriggerManualBell={handleTriggerManualBell}
              onStopBell={handleStopBell}
              onOpenTvMode={() => setTvMode(true)}
              onToggleFullscreen={() => void handleToggleFullscreen()}
            />
          </div>
        )}

        {activeTab === 'jadwal' && (
          <ScheduleManagerView
            schedules={schedules}
            settings={settings}
            userRole={userRole}
            customAudios={customAudios}
            onUpdateSchedules={handleUpdateSchedules}
            onActivateProfile={handleChangeProfile}
            onTestItem={(item) =>
              void playBellWithRecord({
                bellType: item.bellType,
                activityName: item.activityName,
                soundId: item.soundId,
                durationSec: item.durationSec,
                repeatCount: item.repeatCount,
                mode: 'Tes',
              })
            }
          />
        )}

        {activeTab === 'suara' && (
          <SoundManagerView
            settings={settings}
            userRole={userRole}
            customAudios={customAudios}
            schedules={schedules}
            isPlaying={!!activePlayback}
            onChangeVolume={handleChangeVolume}
            onUpdateSettings={handleUpdateSettings}
            onPreviewSound={(soundId, label, durationSec = 10, repeatCount = 1) =>
              void playBellWithRecord({
                bellType: 'khusus_pengumuman',
                activityName: `Preview: ${label}`,
                soundId,
                durationSec,
                repeatCount,
                mode: 'Tes',
              })
            }
            onStopSound={handleStopBell}
            onUploadAudioFiles={handleUploadAudioFiles}
            onDeleteCustomAudio={handleDeleteCustomAudio}
            onAssignSoundToBellType={handleAssignSoundToBellType}
          />
        )}

        {activeTab === 'libur' && (
          <HolidayManagerView
            wib={wib}
            holidays={holidays}
            settings={settings}
            userRole={userRole}
            onUpdateHolidays={handleUpdateHolidays}
          />
        )}

        {activeTab === 'riwayat' && (
          <HistoryAndSettingsView
            history={history}
            logs={logs}
            settings={settings}
            userRole={userRole}
            onChangeRole={(role) => {
              setUserRole(role);
              appendLog('Ganti Hak Akses', `Beralih ke mode ${role}`, role);
            }}
            onUpdateSettings={handleUpdateSettings}
            onClearHistory={() => {
              setHistory([]);
              saveHistory([]);
              appendLog('Hapus Riwayat Bel', 'Seluruh riwayat bel dibersihkan');
            }}
            onClearLogs={() => {
              setLogs([]);
              saveLogs([]);
            }}
            onRestoredBackup={handleRestoredBackup}
          />
        )}
      </main>

      {/* Clean Institutional Footer */}
      <footer className="mt-8 border-t border-white/10 bg-[#060F20] py-6 text-center text-xs text-slate-400">
        <p className="font-semibold text-slate-200">
          SMART SCHOOL BELL — SD NEGERI 1 NGANTRU
        </p>
        <p className="mt-1">
          BERLIAN (Beriman, Berilmu, dan Peduli Lingkungan) · &ldquo;Disiplin Waktu, Semangat Belajar, Meraih Prestasi.&rdquo;
        </p>
      </footer>

      {/* Distraction-Free TV / Projector Mode */}
      {tvMode && (
        <TvDisplayMode
          wib={wib}
          settings={settings}
          audioUnlocked={audioUnlocked}
          activePlayback={activePlayback}
          currentActivity={currentActivity}
          nextSchedule={nextSchedule}
          countdownSeconds={countdownSeconds}
          activeHoliday={activeHoliday}
          isFullscreen={isFullscreen}
          onUnlockAudio={handleUnlockAudio}
          onStopBell={handleStopBell}
          onToggleFullscreen={() => void handleToggleFullscreen()}
          onExitTvMode={() => setTvMode(false)}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}

function readAudioDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 8;
      URL.revokeObjectURL(url);
      resolve(dur);
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(8);
    };
    audio.src = url;
  });
}
