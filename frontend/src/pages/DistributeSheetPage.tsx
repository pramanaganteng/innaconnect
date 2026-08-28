import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FileText, Calendar, MapPin, Send, ArrowLeft, CheckSquare, Square } from 'lucide-react';
import { distributionService } from '../services/distribution.service';
import type { FunctionSheet, Department } from '../types';
import { useEffect } from 'react';

const DistributeSheetPage = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Ambil sheet yang dikirim dari SheetsPage
    const sheets: FunctionSheet[] = location.state?.sheets || [];

    const [departments, setDepartments] = useState<Department[]>([]);
    const [selectedDeptIds, setSelectedDeptIds] = useState<string[]>([]);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        distributionService.getDepartments().then(setDepartments).catch(() => { });
    }, []);

    // Kalau halaman ini diakses langsung tanpa pilih sheet dulu, balik ke SheetsPage
    useEffect(() => {
        if (sheets.length === 0) {
            navigate('/sheets');
        }
    }, [sheets, navigate]);

    const toggleDept = (id: string) => {
        setSelectedDeptIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const handleSubmit = async () => {
        if (selectedDeptIds.length === 0) return;
        setSubmitting(true);
        try {
            const sheetIds = sheets.map((s) => s.id);
            await distributionService.bulkMarkDelivered(sheetIds, selectedDeptIds, notes || undefined);
            setSuccess(true);
            setTimeout(() => navigate('/sheets'), 1500);
        } finally {
            setSubmitting(false);
        }
    };

    if (sheets.length === 0) return null;

    return (
        <div className="max-w-[800px]">
            {/* Header */}
            <button
                className="flex items-center gap-2 text-gray-500 text-[0.9rem] mb-4 hover:text-[#331acc]"
                onClick={() => navigate('/sheets')}
            >
                <ArrowLeft size={16} /> Kembali
            </button>

            <h1 className="text-[1.75rem] font-bold text-gray-900 mb-1">Distribusikan Function Sheet</h1>
            <p className="text-gray-500 text-[0.9rem] mb-6">
                Tandai bahwa sheet berikut sudah diantar ke department yang dipilih.
            </p>

            {/* Recap sheet yang dibawa */}
            <div className="bg-white rounded-[20px] p-5 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)] mb-6">
                <h3 className="text-[0.9rem] font-bold text-gray-700 mb-3">
                    Sheet yang dibawa ({sheets.length})
                </h3>
                <div className="flex flex-col gap-2">
                    {sheets.map((sheet) => (
                        <div
                            key={sheet.id}
                            className="flex items-center gap-3 py-2 px-3 bg-gray-50 rounded-xl"
                        >
                            <FileText size={16} className="text-[#331acc] flex-shrink-0" />
                            <div className="flex-1">
                                <p className="text-[0.85rem] font-semibold text-gray-900">{sheet.title}</p>
                                <div className="flex items-center gap-3 text-[0.75rem] text-gray-500 mt-0.5">
                                    <span className="flex items-center gap-1">
                                        <Calendar size={12} />
                                        {new Date(sheet.eventDate).toLocaleDateString('id-ID', {
                                            day: '2-digit', month: 'short', year: 'numeric',
                                        })}
                                    </span>
                                    {sheet.venue && (
                                        <span className="flex items-center gap-1">
                                            <MapPin size={12} />
                                            {sheet.venue.name}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Pilih department */}
            <div className="bg-white rounded-[20px] p-5 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)] mb-6">
                <h3 className="text-[0.9rem] font-bold text-gray-700 mb-3">
                    Diantar ke Department
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
                    {departments.map((d) => (
                        <label
                            key={d.id}
                            className="flex items-center gap-2.5 py-2.5 px-3 rounded-xl cursor-pointer border border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                            {selectedDeptIds.includes(d.id) ? (
                                <CheckSquare size={18} className="text-[#331acc] flex-shrink-0" onClick={() => toggleDept(d.id)} />
                            ) : (
                                <Square size={18} className="text-gray-300 flex-shrink-0" onClick={() => toggleDept(d.id)} />
                            )}
                            <span className="text-[0.85rem] text-gray-700">{d.name}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Catatan opsional */}
            <div className="bg-white rounded-[20px] p-5 border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)] mb-6">
                <h3 className="text-[0.9rem] font-bold text-gray-700 mb-3">Catatan (opsional)</h3>
                <textarea
                    className="w-full border-[1.5px] border-gray-200 rounded-[14px] p-3 text-[0.9rem] outline-none focus:border-[#5a41ef] resize-none"
                    rows={3}
                    placeholder="Misal: diterima langsung oleh kepala shift"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                />
            </div>

            {/* Submit */}
            <button
                className="w-full flex items-center justify-center gap-2 bg-[#331acc] text-white rounded-[14px] py-3.5 text-[0.95rem] font-bold cursor-pointer transition-all hover:bg-[#5a41ef] disabled:opacity-40 disabled:cursor-not-allowed"
                onClick={handleSubmit}
                disabled={selectedDeptIds.length === 0 || submitting}
            >
                <Send size={18} />
                {submitting
                    ? 'Menyimpan...'
                    : success
                        ? 'Berhasil disimpan ✓'
                        : `Tandai Terkirim ke ${selectedDeptIds.length || 0} Department`}
            </button>
        </div>
    );
};

export default DistributeSheetPage;