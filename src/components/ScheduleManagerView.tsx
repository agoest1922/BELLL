import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Edit3,
  Lock,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  BELL_TYPES,
  BUILTIN_SOUNDS,
  DAY_LIST,
  DEFAULT_SCHEDULES,
  PROFILE_LIST,
} from '../data/defaultData';
import {
  BellTypeId,
  CustomAudioFile,
  DayOfWeek,
  ProfileSchedules,
  ScheduleItem,
  ScheduleProfile,
  SoundReference,
  SystemSettings,
  UserRole,
} from '../types/bell';

interface ScheduleManagerViewProps {
  schedules: ProfileSchedules;
  settings: SystemSettings;
  userRole: UserRole;
  customAudios: CustomAudioFile[];
  onUpdateSchedules: (next: ProfileSchedules, logAction: string, logDetail: string) => void;
  onActivateProfile: (profile: ScheduleProfile) => void;
  onTestItem: (item: ScheduleItem) => void;
}

interface EditorFormState {
  id: string | null;
  time: string;
  bellType: BellTypeId;
  activityName: string;
  soundId: SoundReference;
  durationSec: number;
  repeatCount: number;
  enabled: boolean;
  notes: string;
}

export const ScheduleManagerView: React.FC<ScheduleManagerViewProps> = ({
  schedules,
  settings,
  userRole,
  customAudios,
  onUpdateSchedules,
  onActivateProfile,
  onTestItem,
}) => {
  const [selectedProfile, setSelectedProfile] = useState<ScheduleProfile>(settings.activeProfile);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('senin');
  const [copySourceDay, setCopySourceDay] = useState<DayOfWeek>('senin');
  const [showCopyBox, setShowCopyBox] = useState(false);
  const [editor, setEditor] = useState<EditorFormState | null>(null);

  const canEdit = userRole === 'Administrator' || settings.operatorPermissions.canEditSchedule;
  const currentDayData = schedules[selectedProfile][selectedDay];
  const sortedItems = [...currentDayData.items].sort((a, b) => a.time.localeCompare(b.time));

  const getSoundLabel = (soundId: SoundReference) => {
    if (soundId.startsWith('custom:')) {
      const id = soundId.slice(7);
      const found = customAudios.find((a) => a.id === id);
      return found ? found.name : 'File Khusus (Terhapus)';
    }
    return BUILTIN_SOUNDS.find((s) => s.id === soundId)?.name ?? soundId;
  };

  const openAddModal = () => {
    const defaultBell = BELL_TYPES[7]; // mulai_pelajaran
    setEditor({
      id: null,
      time: '07:00',
      bellType: defaultBell.id,
      activityName: defaultBell.label,
      soundId: defaultBell.defaultSound,
      durationSec: defaultBell.defaultDurationSec,
      repeatCount: defaultBell.defaultRepeat,
      enabled: true,
      notes: '',
    });
  };

  const openEditModal = (item: ScheduleItem) => {
    setEditor({
      id: item.id,
      time: item.time,
      bellType: item.bellType,
      activityName: item.activityName,
      soundId: item.soundId,
      durationSec: item.durationSec,
      repeatCount: item.repeatCount,
      enabled: item.enabled,
      notes: item.notes,
    });
  };

  const handleBellTypeChange = (bellType: BellTypeId) => {
    if (!editor) return;
    const meta = BELL_TYPES.find((b) => b.id === bellType);
    if (!meta) return;
    setEditor({
      ...editor,
      bellType,
      activityName: editor.id ? editor.activityName : meta.label,
      soundId: meta.defaultSound,
      durationSec: meta.defaultDurationSec,
      repeatCount: meta.defaultRepeat,
    });
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor || !canEdit) return;

    const newItem: ScheduleItem = {
      id: editor.id ?? `sch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: editor.time,
      bellType: editor.bellType,
      activityName: editor.activityName.trim() || 'Kegiatan Sekolah',
      soundId: editor.soundId,
      durationSec: Math.max(2, Math.min(120, Number(editor.durationSec) || 8)),
      repeatCount: Math.max(1, Math.min(10, Number(editor.repeatCount) || 1)),
      enabled: editor.enabled,
      notes: editor.notes.trim(),
    };

    const existingItems = currentDayData.items;
    const nextItems = editor.id
      ? existingItems.map((it) => (it.id === editor.id ? newItem : it))
      : [...existingItems, newItem];

    const nextSchedules: ProfileSchedules = {
      ...schedules,
      [selectedProfile]: {
        ...schedules[selectedProfile],
        [selectedDay]: {
          ...currentDayData,
          items: nextItems,
        },
      },
    };

    onUpdateSchedules(
      nextSchedules,
      editor.id ? 'Ubah Jadwal Bel' : 'Tambah Jadwal Bel',
      `${selectedProfile.toUpperCase()} · ${selectedDay} pukul ${newItem.time} (${newItem.activityName})`
    );
    setEditor(null);
  };

  const handleDeleteItem = (item: ScheduleItem) => {
    if (!canEdit) return;
    const nextSchedules: ProfileSchedules = {
      ...schedules,
      [selectedProfile]: {
        ...schedules[selectedProfile],
        [selectedDay]: {
          ...currentDayData,
          items: currentDayData.items.filter((it) => it.id !== item.id),
        },
      },
    };
    onUpdateSchedules(
      nextSchedules,
      'Hapus Jadwal Bel',
      `${selectedProfile.toUpperCase()} · ${selectedDay} pukul ${item.time} (${item.activityName})`
    );
  };

  const handleToggleItem = (item: ScheduleItem) => {
    if (!canEdit) return;
    const nextSchedules: ProfileSchedules = {
      ...schedules,
      [selectedProfile]: {
        ...schedules[selectedProfile],
        [selectedDay]: {
          ...currentDayData,
          items: currentDayData.items.map((it) =>
            it.id === item.id ? { ...it, enabled: !it.enabled } : it
          ),
        },
      },
    };
    onUpdateSchedules(
      nextSchedules,
      item.enabled ? 'Nonaktifkan Jadwal' : 'Aktifkan Jadwal',
      `${selectedDay} ${item.time} (${item.activityName})`
    );
  };

  const handleToggleDayEnabled = () => {
    if (!canEdit) return;
    const nextEnabled = !currentDayData.enabled;
    const nextSchedules: ProfileSchedules = {
      ...schedules,
      [selectedProfile]: {
        ...schedules[selectedProfile],
        [selectedDay]: {
          ...currentDayData,
          enabled: nextEnabled,
        },
      },
    };
    onUpdateSchedules(
      nextSchedules,
      nextEnabled ? 'Aktifkan Hari Jadwal' : 'Nonaktifkan Hari Jadwal',
      `${selectedProfile.toUpperCase()} · Hari ${selectedDay}`
    );
  };

  const handleCopyFromDay = () => {
    if (!canEdit || copySourceDay === selectedDay) return;
    const sourceItems = schedules[selectedProfile][copySourceDay].items.map((it, idx) => ({
      ...it,
      id: `sch-copy-${Date.now()}-${idx}`,
    }));
    const nextSchedules: ProfileSchedules = {
      ...schedules,
      [selectedProfile]: {
        ...schedules[selectedProfile],
        [selectedDay]: {
          ...currentDayData,
          enabled: true,
          items: sourceItems,
        },
      },
    };
    onUpdateSchedules(
      nextSchedules,
      'Salin Jadwal Hari',
      `Menyalin ${sourceItems.length} jadwal dari ${copySourceDay} ke ${selectedDay} (${selectedProfile})`
    );
    setShowCopyBox(false);
  };

  const handleResetProfile = () => {
    if (!canEdit) return;
    const freshProfile = DEFAULT_SCHEDULES[selectedProfile];
    const cloned = JSON.parse(JSON.stringify(freshProfile));
    const nextSchedules: ProfileSchedules = {
      ...schedules,
      [selectedProfile]: cloned,
    };
    onUpdateSchedules(
      nextSchedules,
      'Reset Jadwal Contoh',
      `Mengembalikan profil ${selectedProfile} ke contoh bawaan sekolah`
    );
  };

  return (
    <div className="space-y-6">
      {!canEdit && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-400/40 bg-amber-400/10 px-5 py-3.5 text-sm text-amber-200">
          <Lock className="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            Mode <strong>Operator</strong> saat ini hanya memiliki akses lihat &amp; tes suara. Masuk sebagai <strong>Administrator</strong> di tab Riwayat &amp; Akses untuk mengedit jadwal.
          </span>
        </div>
      )}

      {/* Profile Selector */}
      <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Pengaturan Profil &amp; Jadwal Bel</h2>
            <p className="text-xs text-slate-400">
              Atur jadwal berbeda per hari (Senin–Minggu) untuk Reguler, Ramadan, maupun Kegiatan Khusus Sekolah.
            </p>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={handleResetProfile}
              className="inline-flex items-center gap-2 self-start whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Pulihkan Contoh Profil Ini
            </button>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {PROFILE_LIST.map((prof) => {
            const isViewing = selectedProfile === prof.key;
            const isActiveSystem = settings.activeProfile === prof.key;
            return (
              <div
                key={prof.key}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  isViewing
                    ? 'border-amber-400 bg-[#1E40AF]/25'
                    : 'border-white/10 bg-[#081428]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedProfile(prof.key)}
                      className="text-left text-base font-bold text-white hover:text-amber-300"
                    >
                      {prof.label}
                    </button>
                    {isActiveSystem && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Dipakai
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{prof.description}</p>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProfile(prof.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      isViewing
                        ? 'bg-amber-400 text-[#081428]'
                        : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {isViewing ? 'Sedang Diedit' : 'Lihat / Edit'}
                  </button>
                  {!isActiveSystem && (
                    <button
                      type="button"
                      onClick={() => onActivateProfile(prof.key)}
                      className="rounded-lg border border-blue-400/40 bg-blue-500/20 px-3 py-1.5 text-xs font-semibold text-blue-200 hover:bg-blue-500/35"
                    >
                      Aktifkan di Sistem
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Day Tabs */}
        <div className="mt-6 flex flex-wrap gap-1.5 border-t border-white/10 pt-5">
          {DAY_LIST.map((d) => {
            const dayObj = schedules[selectedProfile][d.key];
            const isSelected = selectedDay === d.key;
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => setSelectedDay(d.key)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  isSelected
                    ? 'bg-[#1D4ED8] text-white'
                    : 'border border-white/10 bg-[#081428]/70 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <span>{d.label}</span>
                <span className="tabular-nums text-xs opacity-75">
                  ({dayObj.enabled ? dayObj.items.length : 'Off'})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Day Schedule Table & Actions */}
      <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">
              Jadwal Hari {DAY_LIST.find((d) => d.key === selectedDay)?.label} ·{' '}
              {PROFILE_LIST.find((p) => p.key === selectedProfile)?.label}
            </h3>
            <p className="text-xs text-slate-400">
              Status Hari:{' '}
              <strong className={currentDayData.enabled ? 'text-emerald-300' : 'text-amber-300'}>
                {currentDayData.enabled ? 'Aktif (Bel Berbunyi Sesuai Jadwal)' : 'Nonaktif (Tidak Ada Bel)'}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={!canEdit}
              onClick={handleToggleDayEnabled}
              className={`whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                currentDayData.enabled
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                  : 'border-amber-400/40 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25'
              } ${!canEdit ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              {currentDayData.enabled ? 'Nonaktifkan Hari Ini' : 'Aktifkan Hari Ini'}
            </button>

            <button
              type="button"
              disabled={!canEdit}
              onClick={() => setShowCopyBox((v) => !v)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 ${
                !canEdit ? 'cursor-not-allowed opacity-50' : ''
              }`}
            >
              <Copy className="h-3.5 w-3.5" />
              Salin dari Hari Lain
            </button>

            <button
              type="button"
              disabled={!canEdit}
              onClick={openAddModal}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-[#081428] hover:bg-amber-300 ${
                !canEdit ? 'cursor-not-allowed opacity-50' : ''
              }`}
            >
              <Plus className="h-4 w-4" />
              Tambah Jadwal
            </button>
          </div>
        </div>

        {/* Copy Schedule Inline Panel */}
        {showCopyBox && canEdit && (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-blue-400/30 bg-[#081428] p-4 sm:flex-row sm:items-center">
            <span className="text-xs font-semibold text-slate-200">
              Salin seluruh jadwal ke hari{' '}
              <strong className="text-amber-300">
                {DAY_LIST.find((d) => d.key === selectedDay)?.label}
              </strong>{' '}
              dari:
            </span>
            <select
              value={copySourceDay}
              onChange={(e) => setCopySourceDay(e.target.value as DayOfWeek)}
              className="rounded-lg border border-white/15 bg-[#0C1E3E] px-3 py-1.5 text-sm text-white"
            >
              {DAY_LIST.filter((d) => d.key !== selectedDay).map((d) => (
                <option key={d.key} value={d.key}>
                  Hari {d.label} ({schedules[selectedProfile][d.key].items.length} jadwal)
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyFromDay}
                className="rounded-lg bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-600"
              >
                Terapkan Salinan
              </button>
              <button
                type="button"
                onClick={() => setShowCopyBox(false)}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Schedule List Table */}
        {sortedItems.length === 0 ? (
          <div className="mt-5 rounded-xl border border-white/10 bg-[#081428]/60 p-8 text-center">
            <p className="text-sm font-semibold text-slate-300">
              Belum ada jadwal bel untuk hari ini.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Tambahkan jadwal baru atau salin dari hari lain untuk mulai menjadwalkan bel.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs font-semibold text-slate-400">
                  <th className="py-3 pr-4">Jam WIB</th>
                  <th className="py-3 pr-4">Jenis Bel &amp; Kegiatan</th>
                  <th className="py-3 pr-4">Suara Bel</th>
                  <th className="py-3 pr-4">Durasi / Ulang</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sortedItems.map((item) => {
                  const bellMeta = BELL_TYPES.find((b) => b.id === item.bellType);
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors hover:bg-white/[0.03] ${
                        item.enabled ? 'text-white' : 'text-slate-500'
                      }`}
                    >
                      <td className="font-mono-clock py-3.5 pr-4 text-base font-bold text-amber-300">
                        {item.time}
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-bold">{item.activityName}</p>
                        <p className="text-xs text-slate-400">
                          {bellMeta?.label ?? item.bellType}
                          {item.notes ? ` · ${item.notes}` : ''}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-300">
                        {getSoundLabel(item.soundId)}
                      </td>
                      <td className="tabular-nums py-3.5 pr-4 text-xs text-slate-300">
                        {item.durationSec} dtk · {item.repeatCount}x
                      </td>
                      <td className="py-3.5 pr-4">
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() => handleToggleItem(item)}
                          className={`text-xs font-bold underline-offset-4 hover:underline ${
                            item.enabled ? 'text-emerald-300' : 'text-slate-400'
                          } ${!canEdit ? 'cursor-not-allowed opacity-60' : ''}`}
                        >
                          {item.enabled ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onTestItem(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-400/30 bg-blue-500/15 px-2.5 py-1.5 text-xs font-semibold text-blue-200 hover:bg-blue-500/30"
                            title="Tes bunyikan jadwal ini"
                          >
                            <Play className="h-3.5 w-3.5" />
                            Tes
                          </button>
                          {canEdit && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(item)}
                                className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-slate-200 hover:bg-white/10"
                                title="Edit jadwal"
                                aria-label="Edit jadwal"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteItem(item)}
                                className="rounded-lg border border-red-400/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/25"
                                title="Hapus jadwal"
                                aria-label="Hapus jadwal"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add/Edit Schedule Modal */}
      {editor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0C1E3E] p-6 text-white shadow-2xl">
            <h3 className="text-xl font-bold text-white">
              {editor.id ? 'Edit Jadwal Bel' : 'Tambah Jadwal Bel Baru'}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Hari {DAY_LIST.find((d) => d.key === selectedDay)?.label} ·{' '}
              {PROFILE_LIST.find((p) => p.key === selectedProfile)?.label}
            </p>

            <form onSubmit={handleSaveEditor} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Jam Berbunyi (WIB)
                  </label>
                  <input
                    type="time"
                    required
                    value={editor.time}
                    onChange={(e) => setEditor({ ...editor, time: e.target.value })}
                    className="font-mono-clock mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Jenis Bel Sekolah
                  </label>
                  <select
                    value={editor.bellType}
                    onChange={(e) => handleBellTypeChange(e.target.value as BellTypeId)}
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    {BELL_TYPES.map((bt) => (
                      <option key={bt.id} value={bt.id}>
                        {bt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Nama Kegiatan
                </label>
                <input
                  type="text"
                  required
                  value={editor.activityName}
                  onChange={(e) => setEditor({ ...editor, activityName: e.target.value })}
                  placeholder="Contoh: Bel Masuk & Persiapan Upacara"
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Pilih Suara Bel (Bawaan atau Upload MP3/WAV)
                </label>
                <select
                  value={editor.soundId}
                  onChange={(e) =>
                    setEditor({ ...editor, soundId: e.target.value as SoundReference })
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                >
                  <optgroup label="Suara Bawaan Sistem">
                    {BUILTIN_SOUNDS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </optgroup>
                  {customAudios.length > 0 && (
                    <optgroup label="Suara Unggahan Operator (MP3/WAV)">
                      {customAudios.map((a) => (
                        <option key={a.id} value={`custom:${a.id}`}>
                          {a.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Batas Durasi Suara (Detik)
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={120}
                    value={editor.durationSec}
                    onChange={(e) =>
                      setEditor({ ...editor, durationSec: Number(e.target.value) })
                    }
                    className="tabular-nums mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Pengulangan Suara (Kali)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={editor.repeatCount}
                    onChange={(e) =>
                      setEditor({ ...editor, repeatCount: Number(e.target.value) })
                    }
                    className="tabular-nums mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Keterangan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={editor.notes}
                  onChange={(e) => setEditor({ ...editor, notes: e.target.value })}
                  placeholder="Catatan tambahan untuk operator atau layar informasi"
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={editor.enabled}
                  onChange={(e) => setEditor({ ...editor, enabled: e.target.checked })}
                  className="h-4 w-4 accent-amber-400"
                />
                <span>Jadwal aktif (berbunyi otomatis sesuai jam)</span>
              </label>

              <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-amber-400 px-5 py-2 text-sm font-bold text-[#081428] hover:bg-amber-300"
                >
                  Simpan Jadwal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
