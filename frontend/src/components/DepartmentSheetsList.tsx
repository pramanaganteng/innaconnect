import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronLeft, ChevronRight, FileText, Eye, Tag } from 'lucide-react';
import type { FunctionSheet } from '../types';

interface DepartmentSheetsListProps {
    sheets: FunctionSheet[]; // sudah difilter Fully Delivered dari parent
    onViewDetail: (sheet: FunctionSheet) => void;
}

const PAGE_SIZE = 8;

const DepartmentSheetsList = ({ sheets, onViewDetail }: DepartmentSheetsListProps) => {
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [page, setPage] = useState(1);

    const eventTypes = useMemo(() => [...new Set(sheets.map((s) => s.eventType))], [sheets]);

    const filtered = useMemo(() => {
        let result = sheets;
        if (search) {
            const q = search.toLowerCase();
            result = result.filter(
                (s) =>
                    s.title.toLowerCase().includes(q) ||
                    s.clientName.toLowerCase().includes(q) ||
                    (s.venue?.name.toLowerCase().includes(q) ?? false)
            );
        }
        if (typeFilter) {
            result = result.filter((s) => s.eventType === typeFilter);
        }
        // Terbaru dulu
        return [...result].sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime());
    }, [sheets, search, typeFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    // Reset ke halaman 1 setiap kali search/filter berubah
    const handleSearchChange = (val: string) => { setSearch(val); setPage(1); };
    const handleTypeChange = (val: string) => { setTypeFilter(val); setPage(1); };

    return (
        <div className="bg-white rounded-[24px] p-4 sm:p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
            <h2 className="text-base sm:text-[1.1rem] font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FileText size={20} className="flex-shrink-0" />
                Function Sheets
            </h2>

            {/* Search + Filter — mobile-first: stack vertikal, full width, gampang di-tap */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                    <input
                        type="text"
                        className="w-full py-3 pr-4 pl-11 border-[1.5px] border-gray-200 rounded-[14px] text-[0.9rem] outline-none bg-white transition-colors focus:border-[#5a41ef]"
                        placeholder="Cari judul, client, atau venue..."
                        value={search}
                        onChange={(e) => handleSearchChange(e.target.value)}
                    />
                </div>
                <div className="relative flex items-center">
                    <Tag size={16} className="absolute left-3.5 text-gray-400 pointer-events-none" />
                    <select
                        className="w-full sm:w-auto appearance-none py-3 pl-9 pr-10 border-[1.5px] border-gray-200 rounded-[14px] text-[0.85rem] bg-white outline-none cursor-pointer transition-colors focus:border-[#5a41ef]"
                        value={typeFilter}
                        onChange={(e) => handleTypeChange(e.target.value)}
                    >
                        <option value="">Semua Tipe</option>
                        {eventTypes.map((t) => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* Info jumlah hasil */}
            <div className="mb-3">
                <span className="text-[0.8rem] text-gray-500">
                    Menampilkan <strong>{paginated.length}</strong> dari <strong>{filtered.length}</strong> sheet
                </span>
            </div>

            {/* Empty state */}
            {filtered.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                    <FileText size={48} className="mx-auto mb-4 opacity-40" />
                    <p className="text-[0.9rem]">
                        {sheets.length === 0
                            ? 'Belum ada function sheet yang sudah diantar.'
                            : 'Tidak ada sheet yang cocok dengan pencarian.'}
                    </p>
                </div>
            ) : (
                <>
                    {/* 🆕 Mobile: card list, tombol besar dan gampang disentuh */}
                    <div className="flex flex-col gap-3 sm:hidden">
                        {paginated.map((sheet) => (
                            <div key={sheet.id} className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                                <div className="mb-2">
                                    <p className="font-semibold text-gray-900 leading-snug">{sheet.title}</p>
                                    <p className="text-[0.75rem] text-gray-400">{sheet.eventType}</p>
                                </div>
                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8rem] text-gray-500 mb-3">
                                    <span>{sheet.clientName}</span>
                                    <span>{sheet.venue?.name || '-'}</span>
                                    <span>
                                        {new Date(sheet.eventDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </span>
                                </div>
                                <button
                                    onClick={() => onViewDetail(sheet)}
                                    className="w-full flex items-center justify-center gap-1.5 bg-[#331acc] text-white border-none rounded-xl py-2.5 text-[0.85rem] font-bold cursor-pointer transition-all hover:bg-[#5a41ef]"
                                >
                                    <Eye size={16} /> Lihat Detail
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Desktop / tablet: table */}
                    <div className="hidden sm:block overflow-x-auto rounded-2xl border border-gray-100">
                        <table className="w-full border-collapse text-[0.9rem] min-w-[600px]">
                            <thead>
                                <tr>
                                    {['Title', 'Client', 'Venue', 'Event Date', ''].map((h) => (
                                        <th key={h} className="bg-gray-50 text-gray-500 text-[0.75rem] font-semibold tracking-[0.5px] uppercase py-3.5 px-4 text-left whitespace-nowrap">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {paginated.map((sheet) => (
                                    <tr key={sheet.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 border-t border-gray-100 align-middle">
                                            <div className="font-semibold text-gray-900 mb-0.5">{sheet.title}</div>
                                            <div className="text-[0.75rem] text-gray-400">{sheet.eventType}</div>
                                        </td>
                                        <td className="py-4 px-4 border-t border-gray-100 align-middle text-gray-700">{sheet.clientName}</td>
                                        <td className="py-4 px-4 border-t border-gray-100 align-middle text-gray-700">{sheet.venue?.name || '-'}</td>
                                        <td className="py-4 px-4 border-t border-gray-100 align-middle text-gray-700">
                                            {new Date(sheet.eventDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="py-4 px-4 border-t border-gray-100 align-middle">
                                            <button
                                                onClick={() => onViewDetail(sheet)}
                                                className="flex items-center gap-1.5 bg-[#331acc] text-white border-none rounded-[10px] px-3.5 py-2 text-[0.8rem] font-bold cursor-pointer transition-all hover:bg-[#5a41ef]"
                                            >
                                                <Eye size={15} /> Detail
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* 🆕 Pagination — tombol besar, ramah jempol di HP */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[0.85rem] font-semibold text-gray-600 bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 transition-colors"
                            >
                                <ChevronLeft size={16} /> <span className="hidden sm:inline">Sebelumnya</span>
                            </button>

                            <span className="text-[0.85rem] text-gray-500 font-medium">
                                Hal {currentPage} / {totalPages}
                            </span>

                            <button
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[0.85rem] font-semibold text-gray-600 bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 transition-colors"
                            >
                                <span className="hidden sm:inline">Selanjutnya</span> <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default DepartmentSheetsList;