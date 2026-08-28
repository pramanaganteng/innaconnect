import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { functionSheetService } from '../services/functionSheet.service';
import { venueService, type Venue } from '../services/venue.service';

const UploadSheetPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [venues, setVenues] = useState<Venue[]>([]);

  React.useEffect(() => {
    venueService.getAll().then(setVenues).catch(() => console.error('Gagal mengambil venue'));
  }, []);

  const [form, setForm] = useState({
    title: '',
    clientName: '',
    eventType: '',
    eventDate: '',
    venueId: '',
    notes: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (f: File | null) => {
    if (f && f.type !== 'application/pdf') {
      setError('Only PDF files are allowed.');
      return;
    }
    setError('');
    setFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    handleFileChange(f);
  };

  // 🆕 Dipakai untuk pesan sukses & keputusan "sudah lengkap atau belum"
  const isComplete = !!form.venueId && !!file;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // 🔄 SEBELUMNYA: PDF wajib ada sebelum submit
    // 🔄 SEKARANG: PDF & venue boleh kosong dulu (catat order cepat),
    // dilengkapi belakangan lewat halaman detail sheet.
    setError('');
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('clientName', form.clientName);
      fd.append('eventType', form.eventType);
      fd.append('eventDate', new Date(form.eventDate).toISOString());
      if (form.venueId) fd.append('venueId', form.venueId);
      fd.append('notes', form.notes);
      if (file) fd.append('pdf', file); // 🔄 hanya dilampirkan kalau ada

      await functionSheetService.create(fd);
      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls = 'w-full py-[0.8rem] px-4 border-[1.5px] border-gray-200 rounded-xl text-[0.95rem] outline-none bg-gray-50 text-gray-900 transition-all focus:border-[#5a41ef] focus:bg-white focus:shadow-[0_0_0_3px_rgba(90,65,239,0.08)] placeholder:text-[#b0b0b0]';

  if (success) {
    return (
      <div className="max-w-[1000px]">
        <div className="max-w-[480px] mx-auto mt-8 sm:mt-16 bg-white rounded-[28px] py-10 px-6 sm:py-12 sm:px-8 text-center border border-black/[0.04] shadow-[0_8px_40px_rgba(0,0,0,0.06)]">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} color="#16a34a" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            {isComplete ? 'Sheet Uploaded!' : 'Order Tersimpan!'}
          </h2>
          <p className="text-gray-500 text-[0.95rem] leading-relaxed mb-8">
            {isComplete ? (
              <>
                <strong>{form.title}</strong> has been successfully uploaded and is ready for distribution.
              </>
            ) : (
              <>
                <strong>{form.title}</strong> sudah tersimpan sebagai catatan order. Lengkapi venue & PDF
                nanti lewat halaman detail sheet supaya bisa didistribusikan ke departemen.
              </>
            )}
          </p>
          <div className="flex flex-col gap-3">
            <button
              className="bg-[#331acc] text-white border-none rounded-[14px] py-[0.9rem] text-[0.95rem] font-semibold cursor-pointer"
              onClick={() => navigate('/sheets')}
            >
              View All Sheets
            </button>
            <button
              className="bg-white text-[#331acc] border-[1.5px] border-[#331acc] rounded-[14px] py-[0.9rem] text-[0.95rem] font-semibold cursor-pointer"
              onClick={() => {
                setSuccess(false);
                setFile(null);
                setForm({ title: '', clientName: '', eventType: '', eventDate: '', venueId: '', notes: '' });
              }}
            >
              Upload Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  const eventTypes = ['Meeting', 'Wedding', 'Birthday', 'Conference', 'Seminar', 'Training', 'Gala Dinner', 'Product Launch', 'Exhibition', 'Other'];

  return (
    <div className="max-w-[1000px]">
      <button
        className="flex items-center gap-2 bg-none border-none text-gray-500 cursor-pointer text-[0.9rem] font-medium p-0 mb-6 transition-colors hover:text-[#331acc]"
        onClick={() => navigate('/sheets')}
      >
        <ArrowLeft size={18} />
        Back to Sheets
      </button>

      <div className="mb-6">
        <h1 className="text-[1.75rem] font-bold text-gray-900 mb-1">Upload Function Sheet</h1>
        <p className="text-gray-500 text-[0.9rem]">
          Isi detail event yang sudah diketahui. Venue & PDF boleh dikosongkan dulu kalau belum fix — bisa dilengkapi belakangan.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-[14px] py-[0.85rem] px-4 text-[0.9rem] mb-5">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 items-start">
        {/* Left: Form Fields */}
        <div className="bg-white rounded-[20px] p-5 sm:p-7 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
          <h2 className="text-base font-bold text-gray-900 mb-6 pb-3 border-b border-gray-100">Event Details</h2>

          <div className="mb-5">
            <label className="block text-[0.78rem] font-semibold text-gray-700 tracking-[0.3px] mb-2">
              Title <span className="text-red-500 ml-0.5">*</span>
            </label>
            <input name="title" className={inputCls} placeholder="e.g. Annual Gala Dinner 2024" value={form.title} onChange={handleChange} required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="mb-5">
              <label className="block text-[0.78rem] font-semibold text-gray-700 tracking-[0.3px] mb-2">
                Client Name <span className="text-red-500 ml-0.5">*</span>
              </label>
              <input name="clientName" className={inputCls} placeholder="Client or organization" value={form.clientName} onChange={handleChange} />
            </div>
            <div className="mb-5">
              <label className="block text-[0.78rem] font-semibold text-gray-700 tracking-[0.3px] mb-2">
                Event Type <span className="text-red-500 ml-0.5">*</span>
              </label>
              <select name="eventType" className={inputCls} value={form.eventType} onChange={handleChange}>
                <option value="">Select type...</option>
                {eventTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="mb-5">
              <label className="block text-[0.78rem] font-semibold text-gray-700 tracking-[0.3px] mb-2">
                Event Date <span className="text-red-500 ml-0.5">*</span>
              </label>
              <input type="date" name="eventDate" className={inputCls} value={form.eventDate} onChange={handleChange} required />
            </div>
            <div className="mb-5">
              <label className="block text-[0.78rem] font-semibold text-gray-700 tracking-[0.3px] mb-2">
                Venue <span className="text-gray-400 font-normal">(boleh dilengkapi nanti)</span>
              </label>
              <select name="venueId" className={inputCls} value={form.venueId} onChange={handleChange}>
                <option value="">Select venue...</option>
                {venues.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
          </div>

          <div className="mb-5">
            <label className="block text-[0.78rem] font-semibold text-gray-700 tracking-[0.3px] mb-2">
              Notes <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              name="notes"
              className={`${inputCls} resize-y min-h-[100px]`}
              placeholder="Additional notes for departments..."
              value={form.notes}
              onChange={handleChange}
              rows={4}
            />
          </div>
        </div>

        {/* Right: File Upload + Submit */}
        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-[20px] p-5 sm:p-7 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
            <h2 className="text-base font-bold text-gray-900 mb-1 pb-3 border-b border-gray-100 flex items-center justify-between">
              <span>PDF Document</span>
              <span className="text-[0.7rem] font-medium text-gray-400 normal-case">boleh nanti</span>
            </h2>

            <div
              className={`border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all mt-4
                ${dragOver ? 'border-[#331acc] bg-[#f0edff]' : ''}
                ${file ? 'border-solid border-green-300 bg-green-50 px-4 py-5' : 'border-gray-300 bg-gray-50 px-6 py-10 hover:border-[#5a41ef] hover:bg-[#f5f3ff]'}
              `}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById('fileInput')?.click()}
            >
              {file ? (
                <div className="flex items-center gap-3">
                  <FileText size={32} className="text-[#331acc]" />
                  <div className="flex-1 text-left">
                    <p className="text-[0.9rem] font-semibold text-gray-900 break-all">{file.name}</p>
                    <p className="text-[0.75rem] text-gray-400 mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button
                    type="button"
                    className="flex items-center justify-center w-7 h-7 bg-red-50 text-red-500 border-none rounded-lg cursor-pointer flex-shrink-0"
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <Upload size={36} className="text-gray-400 mx-auto mb-3 block" />
                  <p className="text-[0.95rem] font-semibold text-gray-700 mb-1">Drag & drop PDF here</p>
                  <p className="text-[0.8rem] text-gray-400 mb-3">or click to browse files</p>
                  <span className="inline-block bg-indigo-100 text-indigo-700 text-[0.75rem] font-semibold px-3 py-1 rounded-[20px]">
                    PDF only
                  </span>
                </>
              )}
            </div>
            <input
              id="fileInput"
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            />
          </div>

          {/* 🆕 Info kecil biar marketing tau konsekuensi kalau submit belum lengkap */}
          {!isComplete && (
            <div className="flex items-start gap-2.5 bg-orange-50 text-orange-700 border border-orange-200 rounded-[14px] px-4 py-3 text-[0.82rem] leading-relaxed">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>
                Venue atau PDF belum diisi. Sheet tetap bisa disimpan sebagai catatan order, tapi
                belum akan didistribusikan ke departemen sampai kedua hal ini dilengkapi.
              </span>
            </div>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2.5 bg-[#331acc] text-white border-none rounded-[14px] py-4 text-base font-bold cursor-pointer transition-all min-h-[52px] hover:bg-[#5a41ef] hover:-translate-y-px hover:shadow-[0_4px_16px_rgba(51,26,204,0.3)] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            disabled={loading}
          >
            {loading ? (
              <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><Upload size={18} /> {isComplete ? 'Upload Function Sheet' : 'Simpan Catatan Order'}</>
            )}
          </button>

          <button
            type="button"
            className="w-full bg-white text-gray-500 border-[1.5px] border-gray-200 rounded-[14px] py-[0.85rem] text-[0.95rem] cursor-pointer transition-all hover:bg-gray-50 hover:text-gray-700"
            onClick={() => navigate('/sheets')}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default UploadSheetPage;