import React, { useMemo, useState } from 'react';
import { CalendarOff, ChevronLeft, ChevronRight, Lock, Plus, Trash2 } from 'lucide-react';
import { HOLIDAY_CATEGORIES } from '../data/defaultData';
import { HolidayCategory, HolidayItem, SystemSettings, UserRole } from '../types/bell';
import { WibTimeParts } from '../utils/timeWib';

interface HolidayManagerViewProps {
  wib: WibTimeParts;
  holidays: HolidayItem[];
  settings: SystemSettings;
  userRole: UserRole;
  onUpdateHolidays: (next: HolidayItem[], logAction: string, logDetail: string) => void;
}

const MONTH_LABELS = [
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

export const HolidayManagerView: React.FC<HolidayManagerViewProps> = ({
  wib,
  holidays,
  settings,
  userRole,
  onUpdateHolidays,
}) => {
  const [calYear, setCalYear] = useState(wib.year);
  const [calMonth, setCalMonth] = useState(wib.month); // 1..12

  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState(wib.dateIso);
  const [endDate, setEndDate] = useState(wib.dateIso);
  const [category, setCategory] = useState<HolidayCategory>('nasional');
  const [disableRegularBell, setDisableRegularBell] = useState(true);
  const [notes, setNotes] = useState('');

  const canManage = userRole === 'Administrator' || settings.operatorPermissions.canManageHolidays;

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || !title.trim()) return;
    const normalizedEnd = endDate >= startDate ? endDate : startDate;
    const newItem: HolidayItem = {
      id: `hol-${Date.now()}`,
      title: title.trim(),
      startDate,
      endDate: normalizedEnd,
      category,
      disableRegularBell,
      notes: notes.trim(),
    };
    onUpdateHolidays(
      [newItem, ...holidays],
      'Tambah Hari Libur / Agenda',
      `${newItem.title} (${newItem.startDate} s.d. ${newItem.endDate})`
    );
    setTitle('');
    setNotes('');
  };

  const handleDeleteHoliday = (item: HolidayItem) => {
    if (!canManage) return;
    onUpdateHolidays(
      holidays.filter((h) => h.id !== item.id),
      'Hapus Hari Libur',
      item.title
    );
  };

  const calendarDays = useMemo(() => {
    const firstDay = new Date(Date.UTC(calYear, calMonth - 1, 1));
    // Monday=0 .. Sunday=6
    const startOffset = (firstDay.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(calYear, calMonth, 0)).getUTCDate();
    const cells: Array<{ day: number | null; iso: string | null; holiday: HolidayItem | null }> = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, iso: null, holiday: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${calYear}-${String(calMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const match = holidays.find((h) => iso >= h.startDate && iso <= h.endDate) ?? null;
      cells.push({ day: d, iso, holiday: match });
    }
    return cells;
  }, [calYear, calMonth, holidays]);

  const shiftMonth = (delta: number) => {
    let nextM = calMonth + delta;
    let nextY = calYear;
    if (nextM < 1) {
      nextM = 12;
      nextY -= 1;
    } else if (nextM > 12) {
      nextM = 1;
      nextY += 1;
    }
    setCalMonth(nextM);
    setCalYear(nextY);
  };

  return (
    <div className="space-y-6">
      {!canManage && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-400/40 bg-amber-400/10 px-5 py-3.5 text-sm text-amber-200">
          <Lock className="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            Mode <strong>Operator</strong> hanya dapat melihat kalender libur. Gunakan akses <strong>Administrator</strong> untuk menambah atau menghapus hari libur.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Calendar Visual Grid (3 cols) */}
        <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6 lg:col-span-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">Kalender Hari Libur Sekolah</h2>
              <p className="text-xs text-slate-400">
                Tanggal yang ditandai sebagai libur otomatis menghentikan bunyi bel reguler.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-200 hover:bg-white/10"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-[140px] text-center text-sm font-bold text-amber-300">
                {MONTH_LABELS[calMonth - 1]} {calYear}
              </span>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-200 hover:bg-white/10"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-slate-400">
            <div>Sen</div>
            <div>Sel</div>
            <div>Rab</div>
            <div>Kam</div>
            <div>Jum</div>
            <div>Sab</div>
            <div className="text-amber-300">Min</div>
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1.5">
            {calendarDays.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <div key={`empty-${idx}`} className="h-12 rounded-lg bg-[#081428]/25" />;
              }
              const isToday = cell.iso === wib.dateIso;
              const isHoliday = !!cell.holiday;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => {
                    setStartDate(cell.iso!);
                    setEndDate(cell.iso!);
                  }}
                  title={cell.holiday ? cell.holiday.title : cell.iso}
                  className={`flex h-12 flex-col items-center justify-center rounded-lg border text-sm transition-colors ${
                    isHoliday
                      ? 'border-amber-400/60 bg-amber-400/20 font-bold text-amber-200'
                      : isToday
                        ? 'border-blue-400 bg-[#1D4ED8]/45 font-bold text-white'
                        : 'border-white/5 bg-[#081428]/60 text-slate-200 hover:border-white/20'
                  }`}
                >
                  <span className="tabular-nums">{cell.day}</span>
                  {isToday && <span className="text-[10px] font-semibold text-blue-200">Hari Ini</span>}
                </button>
              );
            })}
          </div>
        </section>

        {/* Add Holiday Form (2 cols) */}
        <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6 lg:col-span-2">
          <h3 className="text-lg font-bold text-white">Tambah Hari Libur / Agenda</h3>
          <form onSubmit={handleAddHoliday} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300">
                Nama Hari Libur / Kegiatan
              </label>
              <input
                type="text"
                required
                disabled={!canManage}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Libur Semester Genap"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300">Kategori</label>
              <select
                disabled={!canManage}
                value={category}
                onChange={(e) => {
                  const cat = e.target.value as HolidayCategory;
                  setCategory(cat);
                  if (cat === 'kegiatan_khusus') {
                    setDisableRegularBell(false);
                  } else {
                    setDisableRegularBell(true);
                  }
                }}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                {HOLIDAY_CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300">Tanggal Mulai</label>
                <input
                  type="date"
                  required
                  disabled={!canManage}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300">Tanggal Selesai</label>
                <input
                  type="date"
                  required
                  disabled={!canManage}
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300">Keterangan</label>
              <input
                type="text"
                disabled={!canManage}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan tambahan (opsional)"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#081428] px-3 py-2 text-sm text-white"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-200">
              <input
                type="checkbox"
                disabled={!canManage}
                checked={disableRegularBell}
                onChange={(e) => setDisableRegularBell(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
              <span>Matikan bel reguler otomatis pada tanggal ini</span>
            </label>

            <button
              type="submit"
              disabled={!canManage}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-bold text-[#081428] hover:bg-amber-300 ${
                !canManage ? 'cursor-not-allowed opacity-50' : ''
              }`}
            >
              <Plus className="h-4 w-4" />
              Simpan ke Kalender Sekolah
            </button>
          </form>
        </section>
      </div>

      {/* Holiday List Table */}
      <section className="rounded-2xl border border-white/10 bg-[#0C1E3E] p-6">
        <h3 className="text-lg font-bold text-white">Daftar Hari Libur &amp; Kegiatan Khusus</h3>
        {holidays.length === 0 ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#081428]/50 p-6 text-center text-sm text-slate-400">
            Belum ada data hari libur yang tersimpan.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs font-semibold text-slate-400">
                  <th className="py-2.5 pr-4">Tanggal</th>
                  <th className="py-2.5 pr-4">Nama Libur / Agenda</th>
                  <th className="py-2.5 pr-4">Kategori</th>
                  <th className="py-2.5 pr-4">Efek Bel Otomatis</th>
                  <th className="py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {holidays.map((item) => {
                  const catLabel =
                    HOLIDAY_CATEGORIES.find((c) => c.key === item.category)?.label ?? item.category;
                  return (
                    <tr key={item.id} className="text-slate-200">
                      <td className="font-mono-clock py-3 pr-4 text-xs font-bold text-amber-300">
                        {item.startDate === item.endDate
                          ? item.startDate
                          : `${item.startDate} s.d. ${item.endDate}`}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-bold text-white">{item.title}</p>
                        {item.notes && <p className="text-xs text-slate-400">{item.notes}</p>}
                      </td>
                      <td className="py-3 pr-4 text-xs">{catLabel}</td>
                      <td className="py-3 pr-4 text-xs">
                        {item.disableRegularBell ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                            <CalendarOff className="h-3.5 w-3.5" />
                            Bel Reguler Dimatikan
                          </span>
                        ) : (
                          <span className="font-semibold text-emerald-300">Bel Tetap Berbunyi</span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => handleDeleteHoliday(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-400/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/25"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus
                          </button>
                        )}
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
