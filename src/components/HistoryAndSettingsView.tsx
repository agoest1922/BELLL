import React, { useRef, useState } from 'react';
import {
  Download,
  History,
  KeyRound,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { BELL_TYPES } from '../data/defaultData';
import {
  BellHistoryItem,
  OperatorLogItem,
  SystemSettings,
  UserRole,
} from '../types/bell';
import { BackupPayload, exportFullBackup, importFullBackup } from '../utils/storage';

interface HistoryAndSettingsViewProps {
  history: BellHistoryItem[];
  logs: OperatorLogItem[];
  settings: SystemSettings;
  userRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  onUpdateSettings: (next: SystemSettings, logAction: string, logDetail: string) => void;
  onClearHistory: () => void;
  onClearLogs: () => void;
  onRestoredBackup: () => Promise<void>;
}

export const HistoryAndSettingsView: React.FC<HistoryAndSettingsViewProps> = ({
  history,
  logs,
  settings,
  userRole,
  onChangeRole,
  onUpdateSettings,
  onClearHistory,
  onClearLogs,
  onRestoredBackup,
}) => {
  const [filterMode, setFilterMode] = useState<'Semua' | 'Otomatis' | 'Manual' | 'Tes' | 'Gagal'>('Semua');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [newPin, setNewPin] = useState('');
  const [includeAudioInBackup, setIncludeAudioInBackup] = useState(true);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);

  const filteredHistory = history.filter((item) => {
    if (filterMode === 'Semua') return true;
    if (filterMode === 'Gagal') return item.status === 'Gagal';
    return item.mode === filterMode;
  });

  const handleUnlockAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === settings.adminPin) {
      setPinError(null);
      setPinInput('');
      onChangeRole('Administrator');
    } else {
      setPinError('PIN Administrator tidak sesuai.');
    }
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 4) return;
    onUpdateSettings(
      { ...settings, adminPin: newPin.trim() },
      'Ubah PIN Administrator',
      'PIN keamanan Administrator diperbarui'
    );
    setNewPin('');
  };

  const handleExportBackup = async () => {
    try {
      setBackupMessage('Menyiapkan file cadangan konfigurasi...');
      const payload = await exportFullBackup(includeAudioInBackup);
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `smart-school-bell-sdn1-ngantru-${dateStr}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMessage('File cadangan berhasil diunduh.');
    } catch (err) {
      setBackupMessage(err instanceof Error ? err.message : 'Gagal membuat file cadangan.');
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setBackupMessage('Memulihkan konfigurasi dari file cadangan...');
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupPayload;
      await importFullBackup(parsed);
      await onRestoredBackup();
      setBackupMessage('Konfigurasi dan jadwal berhasil dipulihkan!');
    } catch (err) {
      setBackupMessage(err instanceof Error ? err.message : 'File cadangan tidak valid atau rusak.');
    } finally {
      if (restoreInputRef.current) restoreInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Role Access & Backup/Restore Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Access Control */}
        <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">Hak Akses Administrator &amp; Operator</h2>
              <p className="text-xs text-slate-400">
                Peran aktif saat ini:{' '}
                <strong className="text-amber-300">{userRole}</strong>
              </p>
            </div>
            <ShieldCheck className="h-6 w-6 text-amber-300" />
          </div>

          {userRole === 'Operator' ? (
            <form onSubmit={handleUnlockAdmin} className="mt-4 space-y-3 rounded-xl border border-white/10 bg-[#081428]/70 p-4">
              <p className="text-xs text-slate-300">
                Masukkan PIN untuk beralih ke akses penuh <strong>Administrator</strong> (PIN standar awal: <code className="font-mono-clock text-amber-300">1234</code>).
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Masukkan PIN Admin"
                  className="font-mono-clock w-full rounded-lg border border-white/15 bg-[#0C1E3E] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-[#081428] hover:bg-amber-300"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Masuk Admin
                </button>
              </div>
              {pinError && <p className="text-xs font-semibold text-red-300">{pinError}</p>}
            </form>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3">
                <span className="flex items-center gap-2 text-xs font-semibold text-emerald-200">
                  <UserCheck className="h-4 w-4" />
                  Akses Administrator Penuh Aktif
                </span>
                <button
                  type="button"
                  onClick={() => onChangeRole('Operator')}
                  className="rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
                >
                  Kunci ke Mode Operator
                </button>
              </div>

              <div className="space-y-2 rounded-xl border border-white/10 bg-[#081428]/60 p-4">
                <p className="text-xs font-bold text-slate-200">Izin Khusus untuk Peran Operator:</p>
                {(
                  [
                    ['canManualBell', 'Bunyikan bel manual & hentikan suara'],
                    ['canToggleSystem', 'Aktifkan / nonaktifkan sistem bel otomatis'],
                    ['canEditSchedule', 'Tambah, ubah, dan hapus jadwal bel'],
                    ['canManageHolidays', 'Kelola kalender hari libur sekolah'],
                    ['canManageSounds', 'Unggah & kelola file suara MP3/WAV'],
                  ] as const
                ).map(([permKey, label]) => (
                  <label key={permKey} className="flex items-center gap-2.5 text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={settings.operatorPermissions[permKey]}
                      onChange={(e) =>
                        onUpdateSettings(
                          {
                            ...settings,
                            operatorPermissions: {
                              ...settings.operatorPermissions,
                              [permKey]: e.target.checked,
                            },
                          },
                          'Ubah Izin Operator',
                          `${label}: ${e.target.checked ? 'Diizinkan' : 'Dibatasi'}`
                        )
                      }
                      className="h-4 w-4 accent-amber-400"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <form onSubmit={handleSaveNewPin} className="flex items-center gap-2">
                <input
                  type="password"
                  minLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="PIN Administrator baru (min. 4 digit)"
                  className="font-mono-clock w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                >
                  Simpan PIN
                </button>
              </form>
            </div>
          )}
        </section>

        {/* Backup & Restore */}
        <section className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
          <div>
            <h2 className="text-lg font-bold text-white">Backup &amp; Restore Konfigurasi</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Cadangkan seluruh jadwal, hari libur, pengaturan, dan file suara custom ke berkas JSON agar aman dipindahkan ke komputer lain.
            </p>

            <label className="mt-4 flex items-center gap-2.5 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={includeAudioInBackup}
                onChange={(e) => setIncludeAudioInBackup(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
              <span>Sertakan file suara MP3/WAV unggahan di dalam file backup</span>
            </label>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void handleExportBackup()}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-600"
              >
                <Download className="h-4 w-4" />
                Download Backup (.JSON)
              </button>

              <input
                ref={restoreInputRef}
                type="file"
                accept=".json,application/json"
                disabled={userRole !== 'Administrator'}
                onChange={(e) => void handleImportBackup(e)}
                className="hidden"
              />
              <button
                type="button"
                disabled={userRole !== 'Administrator'}
                onClick={() => restoreInputRef.current?.click()}
                className={`inline-flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-400/15 px-4 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-400/25 ${
                  userRole !== 'Administrator' ? 'cursor-not-allowed opacity-50' : ''
                }`}
              >
                <Upload className="h-4 w-4" />
                Restore dari File (.JSON)
              </button>
            </div>

            {backupMessage && (
              <p className="mt-3 text-xs font-semibold text-amber-300">{backupMessage}</p>
            )}
          </div>

          <div className="mt-6 rounded-xl border border-white/10 bg-[#081428]/70 p-4 text-xs text-slate-300">
            <strong className="text-white">Tips Operasional Sekolah:</strong> Gunakan komputer khusus yang tetap menyala, jalankan aplikasi dalam Mode TV/Proyektor atau PWA Desktop, dan pastikan speaker sekolah selalu terhubung.
          </div>
        </section>
      </div>

      {/* Bell Ringing History */}
      <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-white">
              <History className="h-5 w-5 text-amber-300" />
              Riwayat Bel yang Telah Berbunyi
            </h3>
            <p className="text-xs text-slate-400">
              Catatan pemutaran bel otomatis, kontrol manual, dan uji suara.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-[#081428] p-1">
              {(['Semua', 'Otomatis', 'Manual', 'Tes', 'Gagal'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setFilterMode(m)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    filterMode === m
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {history.length > 0 && userRole === 'Administrator' && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/25"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Bersihkan
              </button>
            )}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#081428]/50 p-6 text-center text-xs text-slate-400">
            Belum ada riwayat bel yang tercatat untuk filter ini.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs font-semibold text-slate-400">
                  <th className="py-2.5 pr-4">Tanggal &amp; Jam WIB</th>
                  <th className="py-2.5 pr-4">Kegiatan</th>
                  <th className="py-2.5 pr-4">Suara</th>
                  <th className="py-2.5 pr-4">Mode</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredHistory.slice(0, 50).map((item) => {
                  const bellLabel =
                    BELL_TYPES.find((b) => b.id === item.bellType)?.shortLabel ?? item.bellType;
                  return (
                    <tr key={item.id} className="text-slate-200">
                      <td className="font-mono-clock py-2.5 pr-4 text-xs text-amber-300">
                        {item.wibDate} · {item.wibTime}
                      </td>
                      <td className="py-2.5 pr-4">
                        <span className="font-semibold text-white">{item.activityName}</span>
                        <span className="ml-2 text-xs text-slate-400">({bellLabel})</span>
                        {item.errorMessage && (
                          <p className="text-xs text-red-300">{item.errorMessage}</p>
                        )}
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-slate-300">{item.soundName}</td>
                      <td className="py-2.5 pr-4 text-xs">{item.mode}</td>
                      <td
                        className={`py-2.5 text-right text-xs font-bold ${
                          item.status === 'Berhasil'
                            ? 'text-emerald-300'
                            : item.status === 'Gagal'
                              ? 'text-red-300'
                              : 'text-amber-300'
                        }`}
                      >
                        {item.status}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Operator Activity Log */}
      <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white">Log Aktivitas Operator</h3>
            <p className="text-xs text-slate-400">
              Audit perubahan jadwal, pengaktifan sistem, unggah suara, dan kontrol manual.
            </p>
          </div>
          {logs.length > 0 && userRole === 'Administrator' && (
            <button
              type="button"
              onClick={onClearLogs}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
            >
              Hapus Log
            </button>
          )}
        </div>

        {logs.length === 0 ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#081428]/50 p-6 text-center text-xs text-slate-400">
            Belum ada aktivitas operator tercatat.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-white/5 rounded-xl border border-white/10 bg-[#081428]/50">
            {logs.slice(0, 40).map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-1 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <span className="font-bold text-white">{log.action}</span>
                  <span className="mx-2 text-slate-500">·</span>
                  <span className="text-slate-300">{log.detail}</span>
                </div>
                <div className="font-mono-clock shrink-0 text-slate-400">
                  {log.role} · {log.wibDateTime}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
