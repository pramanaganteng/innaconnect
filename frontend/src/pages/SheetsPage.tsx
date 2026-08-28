import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Plus, Eye, Download, Trash2, Filter,
  FileText, ChevronDown, RefreshCw, Calendar, MapPin, User, Tag, AlertCircle,
  CheckSquare, Square, ArrowRight // 🆕 icon baru untuk selection & lanjut
} from 'lucide-react';
import { functionSheetService } from '../services/functionSheet.service';
import type { FunctionSheet } from '../types';
import { useAuth } from '../context/AuthContext';

const SheetsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'MARKETING';
  const [sheets, setSheets] = useState<FunctionSheet[]>([]);
  const [filtered, setFiltered] = useState<FunctionSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // 🆕 State untuk mode pilih sheet (untuk distribusi)
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const fetchSheets = async () => {
    setLoading(true);
    try {
      const data = await functionSheetService.getAll();
      setSheets(data);
      setFiltered(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSheets(); }, []);

  useEffect(() => {
    let result = sheets;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.clientName.toLowerCase().includes(q) ||
          (s.venue?.name.toLowerCase().includes(q) ?? false) // 🔄 venue sekarang object, bisa null
      );
    }
    if (typeFilter) {
      result = result.filter((s) => s.eventType === typeFilter);
    }
    setFiltered(result);
  }, [search, typeFilter, sheets]);

  const eventTypes = [...new Set(sheets.map((s) => s.eventType))];

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await functionSheetService.delete(id);
      setSheets((prev) => prev.filter((s) => s.id !== id));
    } finally {
      setDeletingId(null);
      setConfirmDelete(null);
    }
  };

  const handleDownload = async (sheet: FunctionSheet) => {
    if (!sheet.pdfFile) return; // 🆕 belum ada PDF, tidak bisa didownload
    try {
      await functionSheetService.download(sheet.id, sheet.title);
    } catch {
      // Bisa ditambahkan toast/error message di sini kalau perlu
    }
  };

  // 🆕 Cek kelengkapan sheet: sudah ada venue & PDF, atau masih "catatan order" awal
  const isIncomplete = (sheet: FunctionSheet) => !sheet.venue || !sheet.pdfFile;

  const getDistributionBadge = (sheet: FunctionSheet) => {
    if (isIncomplete(sheet)) {
      return { label: 'Incomplete', cls: 'bg-red-100 text-red-700' };
    }

    if (!sheet.distributions || sheet.distributions.length === 0) {
      return { label: 'Pending Delivery', cls: 'bg-orange-100 text-orange-700' };
    }

    const deliveredCount = sheet.distributions.filter(d => d.status === 'DELIVERED').length;

    if (deliveredCount === sheet.distributions.length) {
      return { label: 'Fully Delivered', cls: 'bg-green-100 text-green-700' };
    }
    if (deliveredCount > 0) {
      return { label: 'Partially Delivered', cls: 'bg-blue-100 text-blue-700' };
    }

    return { label: 'Pending Delivery', cls: 'bg-orange-100 text-orange-700' };
  };

  // 🆕 Toggle pilih satu sheet (dipanggil dari checkbox di card)
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // 🆕 Keluar dari mode pilih, reset seleksi
  const exitSelectMode = () => {
    setSelectMode(false);
    setSelectedIds([]);
  };

  // 🆕 Bawa sheet yang dipilih ke halaman distribusi baru
  const handleProceedToDistribute = () => {
    const selectedSheets = sheets.filter((s) => selectedIds.includes(s.id));
    navigate('/distribution/new', { state: { sheets: selectedSheets } });
  };

  return (
    <div className="max-w-[1200px]">
      {/* Header */}
      <div className="flex justify-between items-start flex-wrap gap-4 mb-6">
        <div>
          <h1 className="text-[1.75rem] font-bold text-gray-900 mb-1 sm:text-[1.4rem]">Function Sheets</h1>
          <p className="text-gray-500 text-[0.9rem]">Manage and distribute hotel event function sheets</p>
        </div>

        {/* 🆕 Wrapper 2 tombol: Pilih Sheet + Upload (Hanya Admin & Marketing) */}
        {canManage && (
          <div className="flex gap-3">
            <button
              className="flex items-center gap-2 bg-white border-[1.5px] border-[#331acc] text-[#331acc] rounded-[14px] px-5 py-3 text-[0.95rem] font-semibold cursor-pointer transition-all hover:bg-[#f0edff]"
              onClick={() => (selectMode ? exitSelectMode() : setSelectMode(true))}
            >
              {selectMode ? 'Batal Pilih' : 'Pilih Sheet'}
            </button>

            <button
              className="flex items-center gap-2 bg-[#331acc] text-white border-none rounded-[14px] px-5 py-3 text-[0.95rem] font-semibold cursor-pointer transition-all whitespace-nowrap hover:bg-[#5a41ef] hover:-translate-y-px hover:shadow-[0_4px_12px_rgba(51,26,204,0.25)]"
              onClick={() => navigate('/sheets/upload')}
            >
              <Plus size={18} />
              <span className="sm:hidden">Upload Sheet</span>
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap sm:flex-col">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
          <input
            type="text"
            className="w-full py-[0.8rem] pr-4 pl-11 border-[1.5px] border-gray-200 rounded-[14px] text-[0.95rem] outline-none bg-white transition-colors focus:border-[#5a41ef]"
            placeholder="Search by title, client, or venue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Select */}
        <div className="relative flex items-center sm:w-full">
          <Tag size={16} className="absolute left-3 text-gray-400 pointer-events-none" />
          <select
            className="appearance-none py-[0.8rem] pl-9 pr-10 border-[1.5px] border-gray-200 rounded-[14px] text-[0.9rem] bg-white outline-none cursor-pointer min-w-[160px] transition-colors focus:border-[#5a41ef] sm:w-full"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All Event Types</option>
            {eventTypes.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-3 text-gray-400 pointer-events-none" />
        </div>

        {/* Refresh */}
        <button
          className="flex items-center justify-center bg-white border-[1.5px] border-gray-200 rounded-[14px] p-[0.8rem] cursor-pointer text-gray-500 transition-all hover:border-[#331acc] hover:text-[#331acc]"
          onClick={fetchSheets}
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Stats bar */}
      <div className="mb-5">
        <span className="text-[0.85rem] text-gray-500">
          Showing <strong>{filtered.length}</strong> of <strong>{sheets.length}</strong> sheets
        </span>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[220px] bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded-[24px]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400 flex flex-col items-center gap-4">
          <FileText size={56} />
          <p className="text-[0.95rem]">No function sheets found.</p>
          {canManage && (
            <button
              className="bg-[#331acc] text-white border-none rounded-xl px-5 py-2.5 text-[0.9rem] cursor-pointer"
              onClick={() => navigate('/sheets/upload')}
            >
              Upload First Sheet
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-5 sm:grid-cols-1">
          {filtered.map((sheet) => {
            const badge = getDistributionBadge(sheet);
            const incomplete = isIncomplete(sheet);
            const isSelected = selectedIds.includes(sheet.id);
            return (
              <div
                key={sheet.id}
                // 🆕 tambah "relative" untuk posisi checkbox, dan highlight border kalau terpilih
                className={`relative bg-white rounded-[24px] p-6 border shadow-[0_2px_12px_rgba(0,0,0,0.04)] flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] ${isSelected ? 'border-[#331acc] ring-2 ring-[#331acc]/20' : 'border-black/[0.04]'
                  }`}
                // 🆕 kalau selectMode aktif, klik di area card (bukan tombol) langsung toggle pilih
                onClick={() => selectMode && toggleSelect(sheet.id)}
              >
                {/* 🆕 Checkbox pilih, hanya muncul saat selectMode aktif */}
                {selectMode && (
                  <div className="absolute top-3 left-3 z-10 bg-white rounded-md p-0.5 shadow-sm">
                    {isSelected ? (
                      <CheckSquare size={22} className="text-[#331acc]" />
                    ) : (
                      <Square size={22} className="text-gray-300" />
                    )}
                  </div>
                )}

                {/* Card Header */}
                <div className="flex justify-between items-center">
                  <span className={`px-3 py-1.5 rounded-[20px] text-[0.72rem] font-bold tracking-[0.3px] ${badge.cls}`}>
                    {badge.label}
                  </span>
                  <span className="text-[0.75rem] font-semibold text-gray-500">
                    {new Date(sheet.eventDate).toLocaleDateString('id-ID', {
                      day: '2-digit', month: 'short', year: 'numeric',
                    })}
                  </span>
                </div>

                {/* Card Title */}
                <h3 className="text-[1.05rem] font-bold text-gray-900 leading-snug">{sheet.title}</h3>

                {/* Info kelengkapan */}
                {incomplete && (
                  <div className="flex items-center gap-2 text-[0.78rem] text-orange-600 bg-orange-50 rounded-lg px-3 py-2">
                    <AlertCircle size={14} className="flex-shrink-0" />
                    <span>
                      {!sheet.venue && !sheet.pdfFile
                        ? 'Belum ada venue & PDF'
                        : !sheet.venue
                          ? 'Belum ada venue'
                          : 'Belum ada PDF'}
                    </span>
                  </div>
                )}

                {/* Details */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2.5 text-[0.875rem] text-gray-600">
                    <User size={15} className="text-[#331acc] flex-shrink-0" />
                    <span>{sheet.clientName}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[0.875rem] text-gray-600">
                    <MapPin size={15} className="text-[#331acc] flex-shrink-0" />
                    <span>{sheet.venue?.name || <span className="text-gray-400 italic">Belum ditentukan</span>}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[0.875rem] text-gray-600">
                    <Tag size={15} className="text-[#331acc] flex-shrink-0" />
                    <span>{sheet.eventType}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[0.875rem] text-gray-600">
                    <FileText size={15} className="text-[#331acc] flex-shrink-0" />
                    <span className="text-gray-400 text-[0.8rem]">By {sheet.createdBy?.fullName}</span>
                  </div>
                </div>

                {/* Actions — 🆕 disembunyikan saat selectMode aktif biar gak ganggu klik pilih */}
                {!selectMode && (
                  <div className="flex gap-2 mt-auto pt-2">
                    <button
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-[14px] text-[0.8rem] font-bold cursor-pointer transition-all tracking-[0.3px] bg-[#331acc] text-white border border-[#331acc] hover:bg-[#5a41ef]"
                      onClick={() => navigate(`/sheets/${sheet.id}`)}
                    >
                      <Eye size={16} /> VIEW
                    </button>
                    <button
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-[14px] text-[0.8rem] font-bold cursor-pointer transition-all tracking-[0.3px] bg-white text-[#331acc] border-[1.5px] border-[#331acc] hover:bg-[#f0edff] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white"
                      onClick={() => handleDownload(sheet)}
                      disabled={!sheet.pdfFile}
                      title={!sheet.pdfFile ? 'PDF belum diupload' : 'Download PDF'}
                    >
                      <Download size={16} /> DOWNLOAD
                    </button>
                    {canManage && (
                      <button
                        className="flex items-center justify-center py-2.5 px-3 rounded-[14px] text-[0.8rem] font-bold cursor-pointer transition-all bg-white text-red-500 border-[1.5px] border-red-200 hover:bg-red-50 hover:border-red-500"
                        onClick={() => setConfirmDelete(sheet.id)}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-[4px] flex justify-center items-center z-[1000] p-4"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="bg-white rounded-[24px] py-10 px-8 max-w-[400px] w-full text-center shadow-[0_20px_60px_rgba(0,0,0,0.15)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <Trash2 size={28} color="#ef4444" />
            </div>
            <h3 className="text-[1.25rem] font-bold text-gray-900 mb-2">Delete Function Sheet?</h3>
            <p className="text-[0.9rem] text-gray-500 leading-relaxed mb-7">
              This action cannot be undone. The PDF file and all related data will be permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                className="flex-1 py-3 rounded-[14px] text-[0.95rem] font-semibold cursor-pointer transition-all bg-slate-100 text-gray-700 border-none hover:bg-gray-200"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </button>
              <button
                className="flex-1 py-3 rounded-[14px] text-[0.95rem] font-semibold cursor-pointer transition-all bg-red-500 text-white border-none hover:bg-red-600 disabled:opacity-60 disabled:cursor-not-allowed"
                onClick={() => handleDelete(confirmDelete)}
                disabled={!!deletingId}
              >
                {deletingId ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🆕 Floating action bar — muncul kalau ada sheet yang dipilih */}
      {selectMode && selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white rounded-[20px] px-6 py-4 shadow-2xl flex items-center gap-4 z-[900]">
          <span className="text-[0.9rem] font-semibold whitespace-nowrap">
            {selectedIds.length} sheet dipilih
          </span>
          <button
            className="flex items-center gap-2 bg-[#331acc] rounded-xl px-4 py-2 text-[0.85rem] font-bold whitespace-nowrap"
            onClick={handleProceedToDistribute}
          >
            Lanjut ke Distribusi
            <ArrowRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

export default SheetsPage;