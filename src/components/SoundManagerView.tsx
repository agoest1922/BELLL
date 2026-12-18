import React, { useRef, useState } from 'react';
import {
  FileAudio,
  Lock,
  Play,
  Square,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { BELL_TYPES, BUILTIN_SOUNDS } from '../data/defaultData';
import {
  BellTypeId,
  CustomAudioFile,
  ProfileSchedules,
  SoundReference,
  SystemSettings,
  UserRole,
} from '../types/bell';

interface SoundManagerViewProps {
  settings: SystemSettings;
  userRole: UserRole;
  customAudios: CustomAudioFile[];
  schedules: ProfileSchedules;
  isPlaying: boolean;
  onChangeVolume: (vol: number) => void;
  onUpdateSettings: (next: SystemSettings, logAction: string, logDetail: string) => void;
  onPreviewSound: (soundId: SoundReference, label: string, durationSec?: number, repeatCount?: number) => void;
  onStopSound: () => void;
  onUploadAudioFiles: (files: FileList) => Promise<void>;
  onDeleteCustomAudio: (audio: CustomAudioFile) => Promise<void>;
  onAssignSoundToBellType: (bellType: BellTypeId, soundId: SoundReference) => void;
}

export const SoundManagerView: React.FC<SoundManagerViewProps> = ({
  settings,
  userRole,
  customAudios,
  isPlaying,
  onChangeVolume,
  onUpdateSettings,
  onPreviewSound,
  onStopSound,
  onUploadAudioFiles,
  onDeleteCustomAudio,
  onAssignSoundToBellType,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [selectedBellType, setSelectedBellType] = useState<BellTypeId>('masuk_sekolah');
  const [selectedAssignSound, setSelectedAssignSound] = useState<SoundReference>('musik');

  const canManage = userRole === 'Administrator' || settings.operatorPermissions.canManageSounds;

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadStatus('Mengunggah dan memvalidasi berkas audio...');
    try {
      await onUploadAudioFiles(files);
      setUploadStatus('Berkas audio berhasil disimpan permanen di penyimpanan lokal browser.');
    } catch (err) {
      setUploadStatus(err instanceof Error ? err.message : 'Gagal mengunggah berkas audio.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6">
      {!canManage && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-400/40 bg-amber-400/10 px-5 py-3.5 text-sm text-amber-200">
          <Lock className="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            Anda dalam mode <strong>Operator</strong>. Anda dapat memutar tes suara, sedangkan unggah &amp; hapus file suara dikelola oleh <strong>Administrator</strong>.
          </span>
        </div>
      )}

      {/* Master Audio & Pre-Bell Settings */}
      <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Manajemen Suara &amp; Volume Bel</h2>
            <p className="text-xs text-slate-400">
              Kelola volume utama, notifikasi sebelum bel, preset suara bawaan, serta unggahan MP3/WAV khusus.
            </p>
          </div>
          {isPlaying && (
            <button
              type="button"
              onClick={onStopSound}
              className="inline-flex items-center gap-2 self-start rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Hentikan Preview Suara
            </button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#081428]/70 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-white">
                <Volume2 className="h-4 w-4 text-amber-300" />
                Volume Master Sistem
              </span>
              <span className="font-mono-clock text-lg font-extrabold text-amber-300">
                {settings.masterVolume}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.masterVolume}
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              className="mt-3 h-2 w-full cursor-pointer accent-amber-400"
            />
            <p className="mt-2 text-xs text-slate-400">
              Berlaku untuk seluruh bel otomatis, bel manual, maupun file MP3/WAV khusus.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#081428]/70 p-4">
            <label htmlFor="prebell-minutes" className="block text-sm font-bold text-white">
              Notifikasi Pengingat Sebelum Bel
            </label>
            <div className="mt-2 flex items-center gap-3">
              <select
                id="prebell-minutes"
                value={settings.preBellNotifyMinutes}
                onChange={(e) =>
                  onUpdateSettings(
                    { ...settings, preBellNotifyMinutes: Number(e.target.value) },
                    'Ubah Pengingat Bel',
                    `Pengingat ${e.target.value} menit sebelum bel`
                  )
                }
                className="rounded-lg border border-white/15 bg-[#0C1E3E] px-3 py-2 text-sm text-white"
              >
                <option value={0}>Nonaktif (0 menit)</option>
                <option value={2}>2 menit sebelum bel</option>
                <option value={5}>5 menit sebelum bel</option>
                <option value={10}>10 menit sebelum bel</option>
              </select>
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={settings.browserNotifications}
                  onChange={(e) => {
                    const enabled = e.target.checked;
                    if (enabled && 'Notification' in window && Notification.permission === 'default') {
                      void Notification.requestPermission();
                    }
                    onUpdateSettings(
                      { ...settings, browserNotifications: enabled },
                      'Ubah Notifikasi Browser',
                      enabled ? 'Notifikasi desktop diaktifkan' : 'Notifikasi desktop dimatikan'
                    );
                  }}
                  className="h-4 w-4 accent-amber-400"
                />
                <span>Notifikasi Desktop Browser</span>
              </label>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Menampilkan spanduk pengingat di dashboard menjelang jadwal berikutnya berbunyi.
            </p>
          </div>
        </div>
      </section>

      {/* Built-in Presets */}
      <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
        <h3 className="text-lg font-bold text-white">Pilihan Suara Bel Bawaan (Siap Offline)</h3>
        <p className="mt-0.5 text-xs text-slate-400">
          Nada bel disintesis jernih menggunakan Web Audio API sehingga dapat berbunyi kapan saja tanpa koneksi internet.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {BUILTIN_SOUNDS.map((sound) => (
            <div
              key={sound.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#081428]/70 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300">{sound.category}</span>
                  <span className="tabular-nums text-xs text-slate-400">
                    ~{sound.approxDurationSec} dtk
                  </span>
                </div>
                <h4 className="mt-1 text-sm font-bold text-white">{sound.name}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{sound.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onPreviewSound(sound.id, sound.name, 10, 1)}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-blue-400/35 bg-[#1E40AF]/40 px-3 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Tes &amp; Preview Suara
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Custom Audio Upload (MP3/WAV) */}
      <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Unggah Suara Khusus (MP3 / WAV)</h3>
            <p className="text-xs text-slate-400">
              Unggah rekaman bel sekolah, mars sekolah, atau pengumuman suara (disimpan permanen di IndexedDB).
            </p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".mp3,.wav,audio/mpeg,audio/wav"
              multiple
              disabled={!canManage}
              onChange={(e) => void handleFilePick(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={!canManage}
              onClick={() => fileInputRef.current?.click()}
              className={`inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-xs font-bold text-[#081428] hover:bg-amber-300 ${
                !canManage ? 'cursor-not-allowed opacity-50' : ''
              }`}
            >
              <Upload className="h-4 w-4" />
              Upload File MP3 / WAV
            </button>
          </div>
        </div>

        {uploadStatus && (
          <p className="mt-3 text-xs font-semibold text-amber-300">{uploadStatus}</p>
        )}

        {customAudios.length === 0 ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#081428]/50 p-6 text-center text-xs text-slate-400">
            Belum ada file suara khusus yang diunggah. Klik tombol &ldquo;Upload File MP3 / WAV&rdquo; untuk menambahkan suara baru.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-white/10 rounded-xl border border-white/10 bg-[#081428]/60">
            {customAudios.map((audio) => (
              <div
                key={audio.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <FileAudio className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <p className="text-sm font-bold text-white">{audio.name}</p>
                    <p className="tabular-nums text-xs text-slate-400">
                      {formatBytes(audio.size)} · Durasi {audio.durationSec.toFixed(1)} detik
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onPreviewSound(`custom:${audio.id}`, audio.name, Math.ceil(audio.durationSec) + 2, 1)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-400/35 bg-blue-500/20 px-3 py-1.5 text-xs font-semibold text-blue-200 hover:bg-blue-500/35"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => void onDeleteCustomAudio(audio)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/25"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bulk Assign Sound by Bell Type */}
      <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
        <h3 className="text-lg font-bold text-white">Terapkan Suara ke Jenis Kegiatan</h3>
        <p className="mt-0.5 text-xs text-slate-400">
          Ganti suara secara massal untuk seluruh jadwal dengan jenis bel tertentu di semua hari &amp; profil.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300">Jenis Bel Kegiatan</label>
            <select
              value={selectedBellType}
              onChange={(e) => setSelectedBellType(e.target.value as BellTypeId)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white"
            >
              {BELL_TYPES.map((bt) => (
                <option key={bt.id} value={bt.id}>
                  {bt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300">Pilih File / Preset Suara</label>
            <select
              value={selectedAssignSound}
              onChange={(e) => setSelectedAssignSound(e.target.value as SoundReference)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white"
            >
              <optgroup label="Suara Bawaan">
                {BUILTIN_SOUNDS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </optgroup>
              {customAudios.length > 0 && (
                <optgroup label="File Unggahan Operator">
                  {customAudios.map((a) => (
                    <option key={a.id} value={`custom:${a.id}`}>
                      {a.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              disabled={!canManage}
              onClick={() => onAssignSoundToBellType(selectedBellType, selectedAssignSound)}
              className={`w-full rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-bold text-white hover:bg-blue-600 ${
                !canManage ? 'cursor-not-allowed opacity-50' : ''
              }`}
            >
              Terapkan ke Semua Jadwal Terkait
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
