import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Download, Calendar, MapPin,
  User, Tag, FileText, Clock, AlertCircle, Upload, X,
  CheckCircle2, Circle, Loader2
} from 'lucide-react';
import { functionSheetService } from '../services/functionSheet.service';
import { distributionService } from '../services/distribution.service';
import { venueService, type Venue } from '../services/venue.service';
import type { FunctionSheet, DistributionLog } from '../types';
import { useAuth } from '../context/AuthContext';

const SheetDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'MARKETING';
  const [sheet, setSheet] = useState<FunctionSheet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Untuk form "lengkapi data"
  const [venues, setVenues] = useState<Venue[]>([]);
  const [completeVenueId, setCompleteVenueId] = useState('');
  const [completeFile, setCompleteFile] = useState<File | null>(null);
  const [completing, setCompleting] = useState(false);
  const [completeError, setCompleteError] = useState('');

  // Untuk checklist distribusi
  const [distributions, setDistributions] = useState<DistributionLog[]>([]);
  const [distLoading, setDistLoading] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Untuk PDF Preview
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState(false);

  const loadSheet = async () => {
    if (!id) return;

    try {
      const data = await functionSheetService.getById(id);
      setSheet(data);
    } catch {
      setError('Function Sheet tidak ditemukan.');
    }
  };

  const loadDistributions = (sheetId: string) => {
    setDistLoading(true);
    distributionService.getBySheetId(sheetId)
      .then(setDistributions)
      .catch(() => { })
      .finally(() => setDistLoading(false));
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    loadSheet().finally(() => setLoading(false));
    venueService.getAll().then(setVenues).catch(() => { });
  }, [id]);

  const isComplete = !!sheet?.venue && !!sheet?.pdfFile;

  useEffect(() => {
    if (sheet && isComplete) {
      loadDistributions(sheet.id);
    }
  }, [sheet?.id, isComplete]);

  useEffect(() => {
    let objectUrl: string | null = null;
    if (sheet?.pdfFile) {
      setPreviewError(false);
      functionSheetService.getPreviewUrl(sheet.id)
        .then(url => {
          objectUrl = url;
          setPdfPreviewUrl(url);
        })
        .catch(() => setPreviewError(true));
    }

    return () => {
      if (objectUrl) {
        window.URL.revokeObjectURL(objectUrl);
      }
    };
  }, [sheet?.pdfFile, sheet?.id]);

  const [downloadError, setDownloadError] = useState('');

  const handleDownload = async () => {
    if (!sheet || !sheet.pdfFile) return;
    setDownloadError('');
    try {
      await functionSheetService.download(sheet.id, sheet.title);
    } catch (err: any) {
      setDownloadError(err?.response?.data?.message || 'Gagal mendownload PDF.');
    }
  };

  const handleCompleteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!sheet) return;
    setCompleteError('');
    setCompleting(true);
    try {
      const fd = new FormData();
      // Kirim ulang field yang sudah ada, supaya tidak hilang saat update
      fd.append('title', sheet.title);
      fd.append('clientName', sheet.clientName);
      fd.append('eventType', sheet.eventType);
      fd.append('eventDate', new Date(sheet.eventDate).toISOString());
      fd.append('notes', sheet.notes || '');
      fd.append('venueId', completeVenueId || sheet.venueId || '');
      if (completeFile) fd.append('pdf', completeFile);

      await functionSheetService.updateWithFile(sheet.id, fd);
      await loadSheet();
      setCompleteFile(null);
    } catch (err: any) {
      setCompleteError(err?.response?.data?.message || 'Gagal melengkapi data. Coba lagi.');
    } finally {
      setCompleting(false);
    }
  };

  const handleToggleDelivered = async (dist: DistributionLog) => {
    setTogglingId(dist.id);
    const newStatus = dist.status === 'DELIVERED' ? 'PENDING' : 'DELIVERED';
    try {
      const updated = await distributionService.updateStatus(dist.id, newStatus);
      setDistributions((prev) => prev.map((d) => (d.id === dist.id ? updated : d)));
    } catch {
      // diamkan, biarkan status sebelumnya tetap tampil
    } finally {
      setTogglingId(null);
    }
  };

  const shimmer = 'bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-[shimmer_1.5s_infinite]';

  if (loading) {
    return (
      <div className="max-w-[900px]">
        <div className={`h-[130px] ${shimmer} rounded-[24px] mb-6`} />
        <div className={`h-[400px] ${shimmer} rounded-[20px]`} />
      </div>
    );
  }

  if (error || !sheet) {
    return (
      <div className="max-w-[900px]">
        <div className="text-center py-16 text-red-500 flex flex-col items-center gap-4">
          <AlertCircle size={36} />
          <p className="text-gray-700 text-[0.95rem]">{error || 'Sheet tidak ditemukan.'}</p>
          <button
            className="bg-[#331acc] text-white border-none py-2.5 px-5 rounded-xl cursor-pointer"
            onClick={() => navigate('/sheets')}
          >
            Back to Sheets
          </button>
        </div>
      </div>
    );
  }

  const today = new Date();
  const eventDate = new Date(sheet.eventDate);
  const daysUntil = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  const infos = [
    { icon: <User size={18} />, label: 'Client Name', value: sheet.clientName },
    { icon: <Tag size={18} />, label: 'Event Type', value: sheet.eventType },
    { icon: <Calendar size={18} />, label: 'Event Date', value: eventDate.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }) },
    { icon: <MapPin size={18} />, label: 'Venue', value: sheet.venue?.name || 'Belum ditentukan' },
    { icon: <FileText size={18} />, label: 'Uploaded By', value: sheet.createdBy?.fullName },
    { icon: <Clock size={18} />, label: 'Created At', value: new Date(sheet.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) },
  ];

  const deliveredCount = distributions.filter((d) => d.status === 'DELIVERED').length;

  return (
    <div className="max-w-[900px]">
      {/* Back */}
      <button
        className="flex items-center gap-2 bg-none border-none text-gray-500 cursor-pointer text-[0.9rem] font-medium p-0 mb-6 transition-colors hover:text-[#331acc]"
        onClick={() => navigate('/sheets')}
      >
        <ArrowLeft size={18} />
        Back to Sheets
      </button>

      {/* Header card */}
      <div className="bg-gradient-to-br from-[#331acc] to-[#5a41ef] rounded-[24px] p-6 md:p-8 flex flex-col md:flex-row items-center gap-4 md:gap-6 mb-6 text-white text-center md:text-left">
        <div className="w-[68px] h-[68px] bg-white/15 rounded-[20px] flex items-center justify-center flex-shrink-0">
          <FileText size={32} color="white" />
        </div>
        <div className="flex-1 min-w-0 w-full md:w-auto">
          <h1 className="text-xl md:text-2xl font-bold mb-1 break-words">{sheet.title}</h1>
          <p className="text-[0.8rem] opacity-70">ID: {sheet.id.slice(0, 8).toUpperCase()}</p>
        </div>
        <div className="text-center flex-shrink-0">
          {daysUntil > 0 ? (
            <>
              <span className="block text-[2.5rem] font-bold leading-none">{daysUntil}</span>
              <span className="block text-[0.75rem] opacity-80">days until event</span>
            </>
          ) : daysUntil === 0 ? (
            <span className="bg-white/20 text-white px-4 py-1.5 rounded-[20px] text-[0.8rem] font-bold tracking-wider">TODAY</span>
          ) : (
            <span className="bg-white/10 text-white/70 px-4 py-1.5 rounded-[20px] text-[0.8rem] font-bold">PAST EVENT</span>
          )}
        </div>
      </div>

      {/* 🆕 Peringatan kalau belum lengkap */}
      {!isComplete && (
        <div className="flex items-center gap-2 bg-orange-50 text-orange-700 border border-orange-200 rounded-[14px] px-4 py-3 text-[0.85rem] mb-6">
          <AlertCircle size={16} className="flex-shrink-0" />
          <span>
            Sheet ini belum lengkap ({!sheet.venue && 'venue'}{!sheet.venue && !sheet.pdfFile && ' & '}{!sheet.pdfFile && 'PDF'} belum diisi).
            Lengkapi dulu di bawah supaya bisa didistribusikan ke departemen.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 items-start">
        {/* Info Card */}
        <div className="flex flex-col gap-5">
          <div className="bg-white rounded-[20px] p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
            <h2 className="text-base font-bold text-gray-900 mb-5 pb-3 border-b border-gray-100">Event Information</h2>
            <div className="flex flex-col gap-[1.1rem]">
              {infos.map((info) => (
                <div key={info.label} className="flex gap-4 items-start">
                  <div className="w-9 h-9 bg-[#f0edff] rounded-[10px] flex items-center justify-center text-[#331acc] flex-shrink-0">
                    {info.icon}
                  </div>
                  <div>
                    <p className="text-[0.73rem] text-gray-400 font-semibold uppercase tracking-[0.5px] mb-0.5">{info.label}</p>
                    <p className="text-[0.95rem] font-medium text-gray-900">{info.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {sheet.notes && (
              <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-[14px]">
                <p className="text-[0.75rem] font-bold text-amber-800 uppercase tracking-[0.5px] mb-2">Notes</p>
                <p className="text-[0.9rem] text-amber-900 leading-relaxed">{sheet.notes}</p>
              </div>
            )}
          </div>

          {/* 🆕 Form "Lengkapi Data" — cuma muncul kalau belum lengkap dan role bisa manage */}
          {!isComplete && canManage && (
            <div className="bg-white rounded-[20px] p-6 border-[1.5px] border-orange-200 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <h2 className="text-base font-bold text-gray-900 mb-1">Lengkapi Venue & PDF</h2>
              <p className="text-[0.82rem] text-gray-500 mb-5">
                Isi yang masih kosong, lalu simpan. Checklist distribusi ke departemen akan muncul otomatis setelah ini lengkap.
              </p>

              {completeError && (
                <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-2.5 text-[0.85rem] mb-4">
                  <AlertCircle size={15} className="flex-shrink-0" />
                  {completeError}
                </div>
              )}

              <form onSubmit={handleCompleteSubmit} className="flex flex-col gap-4">
                {!sheet.venue && (
                  <div>
                    <label className="block text-[0.78rem] font-semibold text-gray-700 mb-2">Venue</label>
                    <select
                      className="w-full py-[0.75rem] px-4 border-[1.5px] border-gray-200 rounded-xl text-[0.9rem] outline-none bg-gray-50 focus:border-[#5a41ef] focus:bg-white"
                      value={completeVenueId}
                      onChange={(e) => setCompleteVenueId(e.target.value)}
                    >
                      <option value="">Pilih venue...</option>
                      {venues.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                    </select>
                  </div>
                )}

                {!sheet.pdfFile && (
                  <div>
                    <label className="block text-[0.78rem] font-semibold text-gray-700 mb-2">PDF Function Sheet</label>
                    {completeFile ? (
                      <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-xl">
                        <FileText size={20} className="text-[#331acc]" />
                        <span className="flex-1 text-[0.85rem] font-medium text-gray-800 break-all">{completeFile.name}</span>
                        <button type="button" onClick={() => setCompleteFile(null)} className="text-red-500">
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl py-6 cursor-pointer text-gray-500 text-[0.85rem] hover:border-[#5a41ef] hover:bg-[#f5f3ff] transition-all">
                        <Upload size={18} />
                        Klik untuk pilih file PDF
                        <input
                          type="file"
                          accept="application/pdf"
                          className="hidden"
                          onChange={(e) => setCompleteFile(e.target.files?.[0] || null)}
                        />
                      </label>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={completing || (!completeVenueId && !sheet.venue) && !completeFile && !sheet.pdfFile}
                  className="w-full bg-[#331acc] text-white border-none rounded-xl py-3 font-semibold text-[0.9rem] cursor-pointer transition-all hover:bg-[#5a41ef] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {completing ? 'Menyimpan...' : 'Simpan & Lengkapi'}
                </button>
              </form>
            </div>
          )}

          {/* 🆕 Checklist Distribusi per Departemen */}
          <div className="bg-white rounded-[20px] p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-bold text-gray-900">Distribusi ke Departemen</h2>
              {isComplete && distributions.length > 0 && (
                <span className="text-[0.78rem] font-semibold text-gray-500">
                  {deliveredCount}/{distributions.length} terkirim
                </span>
              )}
            </div>

            {!isComplete ? (
              <p className="text-[0.85rem] text-gray-400 mt-3">
                Checklist akan muncul otomatis setelah venue & PDF dilengkapi.
              </p>
            ) : distLoading ? (
              <div className="flex flex-col gap-2 mt-4">
                {[1, 2, 3].map((i) => <div key={i} className={`h-12 ${shimmer} rounded-xl`} />)}
              </div>
            ) : distributions.length === 0 ? (
              <p className="text-[0.85rem] text-gray-400 mt-3">
                Belum ada departemen terdaftar. Tambahkan lewat menu "Departments".
              </p>
            ) : (
              <ul className="flex flex-col gap-2 mt-4">
                {distributions.map((dist) => {
                  const delivered = dist.status === 'DELIVERED';
                  return (
                    <li
                      key={dist.id}
                      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-colors ${delivered ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-100'
                        }`}
                    >
                      <span className={`text-[0.9rem] font-medium ${delivered ? 'text-green-800' : 'text-gray-700'}`}>
                        {dist.department.name}
                      </span>
                      {canManage ? (
                        <button
                          onClick={() => handleToggleDelivered(dist)}
                          disabled={togglingId === dist.id}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[0.78rem] font-semibold transition-all disabled:opacity-50 ${delivered
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-white text-gray-500 border border-gray-200 hover:border-[#331acc] hover:text-[#331acc]'
                            }`}
                        >
                          {togglingId === dist.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : delivered ? (
                            <CheckCircle2 size={14} />
                          ) : (
                            <Circle size={14} />
                          )}
                          {delivered ? 'Delivered' : 'Tandai selesai'}
                        </button>
                      ) : (
                        <span
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[0.78rem] font-semibold ${delivered
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                            }`}
                        >
                          {delivered ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                          {delivered ? 'Delivered' : 'Pending'}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* 🆕 PDF Preview */}
          {sheet.pdfFile && (
            <div className="bg-white rounded-[20px] p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <h2 className="text-base font-bold text-gray-900 mb-5 pb-3 border-b border-gray-100">PDF Preview</h2>
              {previewError ? (
                <div className="flex flex-col items-center justify-center h-[300px] bg-red-50 rounded-xl border border-red-100">
                  <AlertCircle size={32} className="text-red-400 mb-3" />
                  <p className="text-[0.9rem] text-red-600">Gagal memuat preview PDF.</p>
                </div>
              ) : pdfPreviewUrl ? (
                <div className="w-full h-[400px] md:h-[700px] rounded-xl overflow-hidden border border-gray-200">
                  <iframe src={pdfPreviewUrl} className="w-full h-full border-none" title="PDF Preview" />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-[300px] bg-gray-50 rounded-xl border border-gray-100">
                  <Loader2 size={32} className="animate-spin text-[#331acc] mb-3" />
                  <p className="text-[0.9rem] text-gray-500">Memuat preview PDF...</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions Column */}
        <div className="flex flex-col gap-5">
          {/* Actions Card */}
          <div className="bg-white rounded-[20px] p-6 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
            <h2 className="text-base font-bold text-gray-900 mb-5 pb-3 border-b border-gray-100">Actions</h2>
            {downloadError && (
              <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-xl px-3 py-2 text-[0.8rem] mb-3">
                <AlertCircle size={14} className="flex-shrink-0" />
                {downloadError}
              </div>
            )}
            <div className="flex flex-col gap-3">
              <button
                className="w-full flex items-center justify-center gap-2.5 py-[0.9rem] rounded-[14px] text-[0.95rem] font-semibold cursor-pointer transition-all bg-[#331acc] text-white border-none hover:bg-[#5a41ef] hover:-translate-y-px disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                onClick={handleDownload}
                disabled={!sheet.pdfFile}
                title={!sheet.pdfFile ? 'PDF belum diupload' : 'Download PDF'}
              >
                <Download size={18} />
                Download PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SheetDetailPage;