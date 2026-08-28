import React, { useState, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, ChevronRight as ArrowR } from 'lucide-react';
import type { FunctionSheet } from '../types';

interface EventCalendarProps {
    sheets: FunctionSheet[];
    onEventClick: (sheet: FunctionSheet) => void;
}

const MONTH_NAMES = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// 🆕 Maksimal berapa nama event yang ditampilkan langsung di cell sebelum diringkas jadi "+N lagi"
const MAX_VISIBLE_PER_CELL = 2;

const EventCalendar = ({ sheets, onEventClick }: EventCalendarProps) => {
    const [viewDate, setViewDate] = useState(new Date());
    const [activeDay, setActiveDay] = useState<string | null>(null);
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const eventsByDate = useMemo(() => {
        const map: Record<string, FunctionSheet[]> = {};
        sheets.forEach((s) => {
            const d = new Date(s.eventDate);
            const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
            if (!map[key]) map[key] = [];
            map[key].push(s);
        });
        return map;
    }, [sheets]);

    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    const cells: (number | null)[] = [
        ...Array(firstDayOfMonth).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    const goPrevMonth = () => { setActiveDay(null); setViewDate(new Date(year, month - 1, 1)); };
    const goNextMonth = () => { setActiveDay(null); setViewDate(new Date(year, month + 1, 1)); };
    const goToday = () => { setViewDate(new Date()); setActiveDay(null); };

    const handleMouseEnter = (key: string) => {
        if (closeTimer.current) clearTimeout(closeTimer.current);
        setActiveDay(key);
    };
    const handleMouseLeave = () => {
        closeTimer.current = setTimeout(() => setActiveDay(null), 150);
    };
    const cancelClose = () => {
        if (closeTimer.current) clearTimeout(closeTimer.current);
    };

    const handleTap = (key: string, hasEvents: boolean) => {
        if (!hasEvents) return;
        setActiveDay((prev) => (prev === key ? null : key));
    };

    const activeEvents = activeDay ? eventsByDate[activeDay] || [] : [];
    const activeDayNumber = activeDay ? activeDay.split('-')[2] : '';

    return (
        <div className="bg-white rounded-[24px] p-4 sm:p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)] mb-6 sm:mb-8">
            {/* Header navigasi bulan */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-base sm:text-[1.1rem] font-bold text-gray-900 flex items-center gap-2">
                    <CalendarDays size={20} className="flex-shrink-0" />
                    {MONTH_NAMES[month]} {year}
                </h2>
                <div className="flex items-center gap-1.5">
                    <button onClick={goToday} className="text-[0.75rem] font-semibold text-[#331acc] px-3 py-1.5 rounded-lg hover:bg-[#f0edff] transition-colors">
                        Hari Ini
                    </button>
                    <button onClick={goPrevMonth} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
                        <ChevronLeft size={18} />
                    </button>
                    <button onClick={goNextMonth} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>

            {/* Nama hari */}
            <div className="grid grid-cols-7 gap-1 mb-1">
                {DAY_NAMES.map((d) => (
                    <div key={d} className="text-center text-[0.7rem] font-semibold text-gray-400 py-1.5 uppercase">
                        {d}
                    </div>
                ))}
            </div>

            {/* Grid tanggal — 🔄 sekarang lebih tinggi supaya muat teks nama event */}
            <div className="grid grid-cols-7 gap-1">
                {cells.map((day, idx) => {
                    if (day === null) return <div key={`empty-${idx}`} className="min-h-[64px] sm:min-h-[88px]" />;

                    const key = `${year}-${month}-${day}`;
                    const dayEvents = eventsByDate[key] || [];
                    const hasEvents = dayEvents.length > 0;
                    const isToday =
                        day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
                    const isActive = activeDay === key;

                    const visibleEvents = dayEvents.slice(0, MAX_VISIBLE_PER_CELL);
                    const extraCount = dayEvents.length - visibleEvents.length;

                    return (
                        <div
                            key={key}
                            className="relative"
                            onMouseEnter={() => window.innerWidth >= 640 && hasEvents && handleMouseEnter(key)}
                            onMouseLeave={() => window.innerWidth >= 640 && handleMouseLeave()}
                        >
                            <button
                                onClick={() => handleTap(key, hasEvents)}
                                className={`w-full min-h-[64px] sm:min-h-[88px] rounded-xl flex flex-col items-center p-1.5 sm:p-2 gap-1 transition-all
    ${isActive ? 'bg-[#331acc]'
                                        : isToday ? 'bg-[#f0edff] ring-1 ring-[#331acc]/30'
                                            : 'hover:bg-gray-50'}
    ${!hasEvents ? 'cursor-default' : 'cursor-pointer'}
  `}
                                disabled={!hasEvents}
                            >
                                {/* 🔄 Nomor tanggal sekarang rata tengah, sejajar dengan header hari */}
                                <span className={`text-[0.75rem] sm:text-[0.8rem] font-semibold leading-none
    ${isActive ? 'text-white' : isToday ? 'text-[#331acc]' : 'text-gray-700'}`}>
                                    {day}
                                </span>

                                {/* Nama event tetap full-width di bawah nomor, rata kiri di dalam badge-nya sendiri */}
                                <div className="flex flex-col gap-0.5 w-full">
                                    {visibleEvents.map((sheet) => (
                                        <span
                                            key={sheet.id}
                                            className={`w-full truncate text-[0.6rem] sm:text-[0.68rem] font-medium px-1 py-[1px] rounded text-left
          ${isActive ? 'bg-white/20 text-white' : 'bg-[#f0edff] text-[#331acc]'}`}
                                        >
                                            {sheet.title}
                                        </span>
                                    ))}
                                    {extraCount > 0 && (
                                        <span className={`text-[0.6rem] sm:text-[0.65rem] font-semibold text-center w-full ${isActive ? 'text-white/80' : 'text-gray-400'}`}>
                                            +{extraCount} lagi
                                        </span>
                                    )}
                                </div>
                            </button>

                            {/* Popover hover — desktop saja, dipakai kalau mau lihat SEMUA event tanpa terpotong */}
                            {isActive && hasEvents && (
                                <div
                                    onMouseEnter={cancelClose}
                                    onMouseLeave={handleMouseLeave}
                                    className="hidden sm:block absolute z-50 left-1/2 -translate-x-1/2 top-full mt-2 w-72 bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.15)] border border-gray-100 p-3"
                                >
                                    <p className="text-[0.7rem] font-semibold text-gray-400 uppercase tracking-wide px-1 mb-2">
                                        {day} {MONTH_NAMES[month]} {year} · {dayEvents.length} event
                                    </p>
                                    <div className="flex flex-col gap-1.5 max-h-56 overflow-y-auto">
                                        {dayEvents.map((sheet) => (
                                            <button
                                                key={sheet.id}
                                                onClick={() => { onEventClick(sheet); setActiveDay(null); }}
                                                className="text-left flex items-center justify-between gap-2 bg-gray-50 hover:bg-[#f0edff] rounded-xl px-3 py-2.5 transition-colors"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-gray-900 text-[0.82rem] truncate">{sheet.title}</p>
                                                    <p className="text-[0.72rem] text-gray-500 truncate">{sheet.venue?.name || 'Venue belum ditentukan'}</p>
                                                </div>
                                                <ArrowR size={14} className="text-gray-400 flex-shrink-0" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Panel event — HP/tablet, muncul di bawah grid saat tanggal di-tap */}
            {activeDay && activeEvents.length > 0 && (
                <div className="sm:hidden mt-4 pt-4 border-t border-gray-100">
                    <p className="text-[0.75rem] font-semibold text-gray-500 mb-2.5 uppercase tracking-wide">
                        {activeDayNumber} {MONTH_NAMES[month]} {year} · {activeEvents.length} event
                    </p>
                    <div className="flex flex-col gap-2">
                        {activeEvents.map((sheet) => (
                            <button
                                key={sheet.id}
                                onClick={() => { onEventClick(sheet); setActiveDay(null); }}
                                className="text-left flex items-center justify-between gap-3 bg-gray-50 active:bg-[#f0edff] rounded-2xl px-4 py-3.5 transition-colors"
                            >
                                <div className="min-w-0">
                                    <p className="font-semibold text-gray-900 text-[0.9rem] truncate">{sheet.title}</p>
                                    <p className="text-[0.78rem] text-gray-500 truncate">{sheet.venue?.name || 'Venue belum ditentukan'}</p>
                                </div>
                                <ArrowR size={18} className="text-gray-400 flex-shrink-0" />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default EventCalendar;