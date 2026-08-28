import React, { useEffect, useState } from 'react';
import { Building2, Plus, Pencil, Trash2, X, Check, AlertCircle } from 'lucide-react';
import { departmentService, type Department } from '../services/department.service';
import { useAuth } from '../context/AuthContext';

const DepartmentsPage = () => {
    const { user } = useAuth();
    const canManage = user?.role === 'ADMIN' || user?.role === 'MARKETING';

    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [newName, setNewName] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');

    const load = () => {
        setLoading(true);
        departmentService
            .getAll()
            .then(setDepartments)
            .catch(() => setError('Gagal memuat daftar departemen'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        load();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newName.trim()) return;
        setError('');
        setSubmitting(true);
        try {
            const created = await departmentService.create(newName.trim());
            setDepartments((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
            setNewName('');
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Gagal menambahkan departemen');
        } finally {
            setSubmitting(false);
        }
    };

    const startEdit = (dept: Department) => {
        setEditingId(dept.id);
        setEditName(dept.name);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditName('');
    };

    const handleUpdate = async (id: string) => {
        if (!editName.trim()) return;
        setError('');
        try {
            const updated = await departmentService.update(id, editName.trim());
            setDepartments((prev) => prev.map((d) => (d.id === id ? updated : d)));
            cancelEdit();
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Gagal mengubah departemen');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Hapus departemen ini? Aksi ini tidak bisa dibatalkan.')) return;
        setError('');
        try {
            await departmentService.remove(id);
            setDepartments((prev) => prev.filter((d) => d.id !== id));
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Gagal menghapus departemen');
        }
    };

    return (
        <div className="w-full max-w-[720px] mx-auto px-4 sm:px-0">
            {/* Header */}
            <div className="mb-6 sm:mb-8">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1 flex items-center gap-2">
                    <Building2 className="text-[#331acc]" size={26} />
                    Kelola Departemen
                </h1>
                <p className="text-gray-500 text-sm sm:text-[0.95rem]">
                    {canManage
                        ? 'Tambah, ubah, atau hapus daftar departemen yang menerima distribusi function sheet.'
                        : 'Daftar departemen yang terdaftar di sistem.'}
                </p>
            </div>

            {error && (
                <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3 text-sm mb-5">
                    <AlertCircle size={16} className="shrink-0" />
                    {error}
                </div>
            )}

            {/* Form tambah - hanya Admin/Marketing */}
            {canManage && (
                <form onSubmit={handleCreate} className="flex gap-3 mb-6">
                    <input
                        type="text"
                        placeholder="Nama departemen baru (misal: Front Office)"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="flex-1 px-4 py-3 border-[1.5px] border-slate-200 rounded-2xl bg-slate-50 text-gray-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-400 focus:bg-white focus:ring-3 focus:ring-indigo-100"
                    />
                    <button
                        type="submit"
                        disabled={submitting || !newName.trim()}
                        className="flex items-center gap-2 bg-[#331acc] hover:bg-[#5a41ef] text-white font-semibold px-5 py-3 rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                        <Plus size={18} />
                        Tambah
                    </button>
                </form>
            )}

            {/* List */}
            <div className="bg-white rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)] overflow-hidden">
                {loading ? (
                    <div className="flex flex-col gap-2 p-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-14 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded-xl" />
                        ))}
                    </div>
                ) : departments.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                        <Building2 size={40} className="mx-auto mb-3 opacity-40" />
                        <p className="text-sm">Belum ada departemen. {canManage && 'Tambahkan yang pertama di atas.'}</p>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {departments.map((dept) => (
                            <li key={dept.id} className="flex items-center justify-between gap-3 px-5 py-4">
                                {editingId === dept.id ? (
                                    <>
                                        <input
                                            type="text"
                                            value={editName}
                                            onChange={(e) => setEditName(e.target.value)}
                                            autoFocus
                                            className="flex-1 px-3 py-2 border-[1.5px] border-indigo-300 rounded-xl bg-white text-gray-900 outline-none focus:ring-3 focus:ring-indigo-100"
                                        />
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            <button
                                                onClick={() => handleUpdate(dept.id)}
                                                className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                                                title="Simpan"
                                            >
                                                <Check size={16} />
                                            </button>
                                            <button
                                                onClick={cancelEdit}
                                                className="p-2 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
                                                title="Batal"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <span className="font-medium text-gray-800">{dept.name}</span>
                                        {canManage && (
                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                <button
                                                    onClick={() => startEdit(dept)}
                                                    className="p-2 rounded-lg bg-[#f0edff] text-[#331acc] hover:bg-[#331acc] hover:text-white transition-colors"
                                                    title="Ubah nama"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(dept.id)}
                                                    className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                                                    title="Hapus"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default DepartmentsPage;