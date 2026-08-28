import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, Calendar, TrendingUp, Users,
  Upload, RefreshCw, Eye, ArrowRight, Clock, Download,
  X, User, MapPin, Tag, Loader2
} from 'lucide-react';
import { functionSheetService } from '../services/functionSheet.service';
import { useAuth } from '../context/AuthContext';
import type { FunctionSheet } from '../types';
import EventCalendar from '../components/EventCalendar';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sheets, setSheets] = useState<FunctionSheet[]>([]);
  const [loading, setLoading] = useState(true);

  const isDepartment = user?.role === 'DEPARTMENT';

  const [detailSheet, setDetailSheet] = useState<FunctionSheet | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    functionSheetService.getAll().then(setSheets).finally(() => setLoading(false));
  }, []);

  const today = new Date();
  const todayStr = today.toDateString();

  // 🆕 Cek apakah sheet sudah lengkap DAN sudah Fully Delivered ke semua department
  const isFullyDelivered = (sheet: FunctionSheet) => {
    if (!sheet.venue || !sheet.pdfFile) return false;
    if (!sheet.distributions || sheet.distributions.length === 0) return false;
    return sheet.distributions.every((d) => d.status === 'DELIVERED');
  };

  // 🆕 Sheet yang boleh dilihat: Department hanya lihat yang Fully Delivered.
  // Marketing/Admin tetap lihat semua sheet apa adanya.
  const visibleSheets = isDepartment ? sheets.filter(isFullyDelivered) : sheets;

  // 🔄 Semua statistik sekarang dihitung dari visibleSheets, bukan sheets langsung
  const todayEvents = visibleSheets.filter(
    (s) => new Date(s.eventDate).toDateString() === todayStr
  ).length;

  const thisWeekEvents = visibleSheets.filter((s) => {
    const d = new Date(s.eventDate);
    const diff = Math.abs(d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  }).length;

  const thisMonthEvents = visibleSheets.filter((s) => {
    const d = new Date(s.eventDate);
    return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
  }).length;

  const thisYearEvents = visibleSheets.filter((s) => {
    const d = new Date(s.eventDate);
    return d.getFullYear() === today.getFullYear();
  }).length;

  // 🔄 Recent sheets juga dari visibleSheets
  const recentSheets = visibleSheets.slice(0, 5);

  const getGreeting = () => {
    const h = today.getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getDistributionBadge = (sheet: FunctionSheet) => {
    if (!sheet.venue || !sheet.pdfFile) {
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

  const openDetail = async (sheet: FunctionSheet) => {
    setDetailSheet(sheet);
    setPreviewUrl(null);
    if (sheet.pdfFile) {
      setPreviewLoading(true);
      try {
        const url = await functionSheetService.getPreviewUrl(sheet.id);
        setPreviewUrl(url);
      } finally {
        setPreviewLoading(false);
      }
    }
  };

  const closeDetail = () => {
    if (previewUrl) window.URL.revokeObjectURL(previewUrl);
    setDetailSheet(null);
    setPreviewUrl(null);
  };

  const handleDownload = async (sheet: FunctionSheet) => {
    if (!sheet.pdfFile) return;
    try {
      await functionSheetService.download(sheet.id, sheet.title);
    } catch {
      // bisa ditambahkan toast error kalau perlu
    }
  };

  const skeletonBase = 'bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded-[20px]';

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-0">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-[1.75rem] font-bold text-gray-900 mb-1">
            {getGreeting()}, {user?.fullName?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-500 text-sm sm:text-[0.95rem]">Here is what's happening at the hotel today.</p>
        </div>

        {!isDepartment && (
          <button
            className="flex items-center justify-center gap-2 bg-[#331acc] text-white border-none rounded-[14px] px-5 py-3 text-sm sm:text-[0.95rem] font-semibold cursor-pointer transition-all whitespace-nowrap hover:bg-[#5a41ef] hover:-translate-y-px hover:shadow-[0_4px_12px_rgba(51,26,204,0.25)] w-full sm:w-auto"
            onClick={() => navigate('/sheets/upload')}
          >
            <Upload size={18} />
            <span>Upload Sheet</span>
          </button>
        )}
      </div>

      {/* 🆕 Kalender event bulanan */}
      <EventCalendar
        sheets={visibleSheets}
        onEventClick={(sheet) => {
          if (isDepartment) {
            openDetail(sheet);
          } else {
            navigate(`/sheets/${sheet.id}`);
          }
        }}
      />


      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 sm:mb-8">
          {[1, 2, 3, 4].map(i => <div key={i} className={`h-[130px] ${skeletonBase}`} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 sm:mb-8">
          {/* Total Sheets — disembunyikan untuk Department */}
          {!isDepartment ? (
            <div className="bg-white rounded-[20px] p-5 sm:p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-[0.8rem] text-gray-500 font-medium mb-2">Total Sheets</p>
                  <h3 className="text-[1.75rem] sm:text-[2rem] font-bold text-gray-900 leading-none">{sheets.length}</h3>
                </div>
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[14px] flex items-center justify-center bg-[#f0edff] text-[#331acc] flex-shrink-0">
                  <FileText size={22} />
                </div>
              </div>
              <p className="text-[0.75rem] text-gray-400">All function sheets</p>
            </div>
          ) : null}

          {/* Today's Events */}
          <div className="bg-white rounded-[20px] p-5 sm:p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-[0.8rem] text-gray-500 font-medium mb-2">Today's Events</p>
                <h3 className="text-[1.75rem] sm:text-[2rem] font-bold text-gray-900 leading-none">{todayEvents}</h3>
              </div>
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[14px] flex items-center justify-center bg-green-50 text-green-600 flex-shrink-0">
                <Calendar size={22} />
              </div>
            </div>
            <p className="text-[0.75rem] text-gray-400">Events happening today</p>
          </div>

          {/* This Week */}
          <div className="bg-white rounded-[20px] p-5 sm:p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-[0.8rem] text-gray-500 font-medium mb-2">This Week</p>
                <h3 className="text-[1.75rem] sm:text-[2rem] font-bold text-gray-900 leading-none">{thisWeekEvents}</h3>
              </div>
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[14px] flex items-center justify-center bg-blue-50 text-blue-600 flex-shrink-0">
                <TrendingUp size={22} />
              </div>
            </div>
            <p className="text-[0.75rem] text-gray-400">Events in the next 7 days</p>
          </div>

          {/* This Month */}
          <div className="bg-white rounded-[20px] p-5 sm:p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-[0.8rem] text-gray-500 font-medium mb-2">This Month</p>
                <h3 className="text-[1.75rem] sm:text-[2rem] font-bold text-gray-900 leading-none">
                  {thisMonthEvents}
                </h3>
              </div>
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[14px] flex items-center justify-center bg-orange-50 text-orange-600 flex-shrink-0">
                <Calendar size={22} />
              </div>
            </div>
            <p className="text-[0.75rem] text-gray-400">Events happening this month</p>
          </div>

          {/* This Year — hanya muncul untuk role Department */}
          {isDepartment && (
            <div className="bg-white rounded-[20px] p-5 sm:p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-[0.8rem] text-gray-500 font-medium mb-2">This Year</p>
                  <h3 className="text-[1.75rem] sm:text-[2rem] font-bold text-gray-900 leading-none">
                    {thisYearEvents}
                  </h3>
                </div>
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[14px] flex items-center justify-center bg-purple-50 text-purple-600 flex-shrink-0">
                  <Calendar size={22} />
                </div>
              </div>
              <p className="text-[0.75rem] text-gray-400">Events happening this year</p>
            </div>
          )}
        </div>
      )}

      {/* Recent Sheets Table */}
      <div className="bg-white rounded-[24px] p-4 sm:p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
        <div className="flex justify-between items-center mb-5 sm:mb-6 gap-3">
          <h2 className="text-base sm:text-[1.1rem] font-bold text-gray-900 flex items-center gap-2">
            <Clock size={20} className="flex-shrink-0" />
            <span className="truncate">Recent Function Sheets</span>
          </h2>
          <button
            className="flex items-center gap-1 bg-none border border-gray-200 text-[#331acc] text-xs sm:text-[0.85rem] font-semibold cursor-pointer px-3 py-1.5 rounded-[10px] transition-all hover:bg-[#f0edff] hover:border-[#5a41ef] whitespace-nowrap flex-shrink-0"
            onClick={() => navigate('/sheets')}
          >
            View All <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-[60px] bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded-xl" />
            ))}
          </div>
        ) : recentSheets.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <FileText size={48} className="mx-auto mb-4 opacity-40" />
            <p className="mb-4 text-[0.95rem]">
              {isDepartment ? 'Belum ada function sheet yang sudah diantar.' : 'No function sheets yet.'}
            </p>
            {!isDepartment && (
              <button
                className="bg-[#331acc] text-white border-none rounded-xl px-5 py-2.5 text-[0.9rem] cursor-pointer transition-colors hover:bg-[#5a41ef]"
                onClick={() => navigate('/sheets/upload')}
              >
                Upload your first sheet
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop / tablet: table view */}
            <div className="hidden sm:block overflow-x-auto rounded-2xl border border-gray-100">
              <table className="w-full border-collapse text-[0.9rem] min-w-[700px]">
                <thead>
                  <tr>
                    {(isDepartment
                      ? ['Title', 'Client', 'Venue', 'Event Date', '']
                      : ['Title', 'Client', 'Venue', 'Event Date', 'Status', 'Uploaded By', '']
                    ).map((h) => (
                      <th key={h} className="bg-gray-50 text-gray-500 text-[0.75rem] font-semibold tracking-[0.5px] uppercase py-3.5 px-4 text-left whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentSheets.map((sheet) => {
                    const badge = getDistributionBadge(sheet);
                    return (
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

                        {isDepartment ? (
                          <td className="py-4 px-4 border-t border-gray-100 align-middle">
                            <button
                              className="bg-[#f0edff] text-[#331acc] border-none rounded-[10px] p-2 cursor-pointer flex items-center transition-all hover:bg-[#331acc] hover:text-white"
                              onClick={() => openDetail(sheet)}
                              title="Lihat Detail"
                            >
                              <Eye size={16} />
                            </button>
                          </td>
                        ) : (
                          <>
                            <td className="py-4 px-4 border-t border-gray-100 align-middle">
                              <span className={`px-3 py-1.5 rounded-[20px] text-[0.75rem] font-semibold whitespace-nowrap ${badge.cls}`}>
                                {badge.label}
                              </span>
                            </td>
                            <td className="py-4 px-4 border-t border-gray-100 align-middle text-gray-700">{sheet.createdBy?.fullName}</td>
                            <td className="py-4 px-4 border-t border-gray-100 align-middle">
                              <button
                                className="bg-[#f0edff] text-[#331acc] border-none rounded-[10px] p-2 cursor-pointer flex items-center transition-all hover:bg-[#331acc] hover:text-white"
                                onClick={() => navigate(`/sheets/${sheet.id}`)}
                              >
                                <Eye size={16} />
                              </button>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile: stacked card view */}
            <div className="flex flex-col gap-3 sm:hidden">
              {recentSheets.map((sheet) => {
                const badge = getDistributionBadge(sheet);

                if (isDepartment) {
                  return (
                    <button
                      key={sheet.id}
                      onClick={() => openDetail(sheet)}
                      className="text-left bg-gray-50 rounded-2xl p-4 border border-gray-100 active:bg-gray-100 transition-colors"
                    >
                      <div className="min-w-0 mb-2">
                        <div className="font-semibold text-gray-900 truncate">{sheet.title}</div>
                        <div className="text-[0.75rem] text-gray-400">{sheet.eventType}</div>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8rem] text-gray-500">
                        <span>{sheet.clientName}</span>
                        <span>{sheet.venue?.name || '-'}</span>
                        <span>
                          {new Date(sheet.eventDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                    </button>
                  );
                }

                return (
                  <button
                    key={sheet.id}
                    onClick={() => navigate(`/sheets/${sheet.id}`)}
                    className="text-left bg-gray-50 rounded-2xl p-4 border border-gray-100 active:bg-gray-100 transition-colors"
                  >
                    <div className="flex justify-between items-start gap-3 mb-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-gray-900 truncate">{sheet.title}</div>
                        <div className="text-[0.75rem] text-gray-400">{sheet.eventType}</div>
                      </div>
                      <span className={`px-2.5 py-1 rounded-[20px] text-[0.7rem] font-semibold whitespace-nowrap flex-shrink-0 ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8rem] text-gray-500">
                      <span>{sheet.clientName}</span>
                      <span>{sheet.venue?.name || '-'}</span>
                      <span>
                        {new Date(sheet.eventDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Modal Detail — khusus role Department, tanpa notes & info delivery */}
      {detailSheet && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-[4px] flex justify-center items-center z-[1000] p-4"
          onClick={closeDetail}
        >
          <div
            className="bg-white rounded-[24px] max-w-[600px] w-full max-h-[85vh] overflow-y-auto shadow-[0_20px_60px_rgba(0,0,0,0.15)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex justify-between items-start p-6 border-b border-gray-100">
              <div>
                <h3 className="text-[1.15rem] font-bold text-gray-900 mb-1">{detailSheet.title}</h3>
                <p className="text-[0.8rem] text-gray-400">{detailSheet.eventType}</p>
              </div>
              <button
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                onClick={closeDetail}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 flex flex-col gap-5">
              {/* Info grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-2.5">
                  <User size={16} className="text-[#331acc] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[0.7rem] text-gray-400 uppercase tracking-wide">Client Name</p>
                    <p className="text-[0.9rem] font-medium text-gray-800">{detailSheet.clientName}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Tag size={16} className="text-[#331acc] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[0.7rem] text-gray-400 uppercase tracking-wide">Event Type</p>
                    <p className="text-[0.9rem] font-medium text-gray-800">{detailSheet.eventType}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar size={16} className="text-[#331acc] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[0.7rem] text-gray-400 uppercase tracking-wide">Event Date</p>
                    <p className="text-[0.9rem] font-medium text-gray-800">
                      {new Date(detailSheet.eventDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin size={16} className="text-[#331acc] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[0.7rem] text-gray-400 uppercase tracking-wide">Venue</p>
                    <p className="text-[0.9rem] font-medium text-gray-800">{detailSheet.venue?.name || '-'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <User size={16} className="text-[#331acc] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[0.7rem] text-gray-400 uppercase tracking-wide">Uploaded By</p>
                    <p className="text-[0.9rem] font-medium text-gray-800">{detailSheet.createdBy?.fullName || '-'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock size={16} className="text-[#331acc] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[0.7rem] text-gray-400 uppercase tracking-wide">Created At</p>
                    <p className="text-[0.9rem] font-medium text-gray-800">
                      {new Date(detailSheet.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              </div>

              {/* PDF Preview */}
              <div>
                <p className="text-[0.7rem] text-gray-400 uppercase tracking-wide mb-2">PDF Preview</p>
                {!detailSheet.pdfFile ? (
                  <div className="flex items-center justify-center h-40 bg-gray-50 rounded-xl text-gray-400 text-[0.85rem]">
                    PDF belum diupload
                  </div>
                ) : previewLoading ? (
                  <div className="flex items-center justify-center h-40 bg-gray-50 rounded-xl text-gray-400">
                    <Loader2 size={24} className="animate-spin" />
                  </div>
                ) : previewUrl ? (
                  <iframe
                    src={previewUrl}
                    title="PDF Preview"
                    className="w-full h-[400px] rounded-xl border border-gray-200"
                  />
                ) : null}
              </div>

              {/* Download button */}
              <button
                className="w-full flex items-center justify-center gap-2 bg-[#331acc] text-white rounded-[14px] py-3 text-[0.9rem] font-bold cursor-pointer transition-all hover:bg-[#5a41ef] disabled:opacity-40 disabled:cursor-not-allowed"
                onClick={() => handleDownload(detailSheet)}
                disabled={!detailSheet.pdfFile}
              >
                <Download size={18} />
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;