import React, { useEffect, useState } from 'react';
import { Users, Plus, Pencil, Trash2, X, AlertCircle, Camera, Shield, Building2, Eye, EyeOff, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { userService, type User } from '../services/user.service';
import { departmentService, type Department } from '../services/department.service';
import { useAuth } from '../context/AuthContext';

const roleStyles: Record<string, { badge: string; label: string }> = {
    ADMIN: { badge: 'bg-red-100 text-red-700', label: 'Admin' },
    MARKETING: { badge: 'bg-blue-100 text-blue-700', label: 'Marketing' },
    DEPARTMENT: { badge: 'bg-orange-100 text-orange-700', label: 'Department' },
};

const avatarUrl = (filename?: string | null) =>
    filename ? `http://localhost:3000/uploads/profiles/${filename}` : null;

const UsersPage = () => {
    const { user: currentUser } = useAuth();
    const canManage = currentUser?.role === 'ADMIN' || currentUser?.role === 'MARKETING';

    const [users, setUsers] = useState<User[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        fullName: '',
        email: '',
        password: '',
        role: 'DEPARTMENT',
        departmentId: '',
    });
    const [profilePicture, setProfilePicture] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [existingPicture, setExistingPicture] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const USERS_PER_PAGE = 9;

    const loadData = async () => {
        setLoading(true);
        try {
            const [usersData, deptsData] = await Promise.all([
                userService.getAll(),
                departmentService.getAll(),
            ]);
            setUsers(usersData);
            setDepartments(deptsData);
        } catch (err) {
            setError('Gagal memuat data pengguna');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Buat & bersihkan object URL untuk preview foto yang baru dipilih
    useEffect(() => {
        if (!profilePicture) {
            setPreviewUrl(null);
            return;
        }
        const url = URL.createObjectURL(profilePicture);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [profilePicture]);

    // Kembali ke halaman pertama setiap kali kata kunci pencarian berubah
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handlePictureSelect = (file: File | null) => {
        setProfilePicture(file);
    };

    const resetForm = () => {
        setForm({
            fullName: '',
            email: '',
            password: '',
            role: 'DEPARTMENT',
            departmentId: '',
        });
        setProfilePicture(null);
        setExistingPicture(null);
        setEditingId(null);
        setShowForm(false);
        setShowPassword(false);
    };

    const handleEdit = (u: User) => {
        setForm({
            fullName: u.fullName,
            email: u.email,
            password: '', // Kosongkan password saat edit, biar tidak keriset kalau tidak diubah
            role: u.role,
            departmentId: u.departmentId || '',
        });
        setProfilePicture(null);
        setExistingPicture(u.profilePicture || null);
        setEditingId(u.id);
        setShowForm(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('fullName', form.fullName);
            formData.append('email', form.email);
            formData.append('role', form.role);
            if (form.password) formData.append('password', form.password);
            if (form.departmentId) formData.append('departmentId', form.departmentId);
            if (profilePicture) formData.append('profilePicture', profilePicture);

            if (editingId) {
                const updated = await userService.update(editingId, formData);
                setUsers((prev) =>
                    prev.map((u) =>
                        u.id === editingId
                            ? { ...updated, department: departments.find((d) => d.id === updated.departmentId) }
                            : u
                    )
                );
            } else {
                const created = await userService.create(formData);
                setUsers((prev) => [
                    { ...created, department: departments.find((d) => d.id === created.departmentId) },
                    ...prev,
                ]);
            }
            resetForm();
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Gagal menyimpan pengguna');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Hapus akun pengguna ini? Aksi ini tidak bisa dibatalkan.')) return;
        setError('');
        try {
            await userService.remove(id);
            setUsers((prev) => prev.filter((u) => u.id !== id));
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Gagal menghapus pengguna');
        }
    };

    if (!canManage) return null;

    const formAvatarSrc = previewUrl || avatarUrl(existingPicture);

    const query = searchQuery.trim().toLowerCase();
    const filteredUsers = query
        ? users.filter(
            (u) =>
                u.fullName.toLowerCase().includes(query) ||
                u.email.toLowerCase().includes(query) ||
                u.department?.name.toLowerCase().includes(query)
        )
        : users;

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / USERS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedUsers = filteredUsers.slice((safePage - 1) * USERS_PER_PAGE, safePage * USERS_PER_PAGE);

    return (
        <div className="max-w-[900px] mx-auto px-4 sm:px-0">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1 flex items-center gap-2">
                        <Users className="text-[#331acc]" size={26} />
                        Kelola Pengguna
                    </h1>
                    <p className="text-gray-500 text-sm sm:text-[0.95rem]">
                        Buat dan atur akun untuk tim Marketing atau Departemen (read-only).
                    </p>
                </div>
                {!showForm && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 bg-[#331acc] text-white border-none rounded-[14px] px-5 py-3 text-[0.95rem] font-semibold cursor-pointer transition-all whitespace-nowrap hover:bg-[#5a41ef]"
                    >
                        <Plus size={18} /> Tambah Akun
                    </button>
                )}
            </div>

            {error && (
                <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3 text-sm mb-5">
                    <AlertCircle size={16} className="shrink-0" />
                    {error}
                </div>
            )}

            {/* Form */}
            {showForm && (
                <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-[24px] border border-black/[0.04] shadow-sm mb-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-gray-900">{editingId ? 'Edit Pengguna' : 'Buat Akun Baru'}</h2>
                        <button
                            type="button"
                            onClick={resetForm}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                            aria-label="Tutup formulir"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Foto profil - bagian atas, jadi fokus utama form */}
                    <div className="flex flex-col items-center mb-8">
                        <label
                            htmlFor="profilePictureInput"
                            className="group relative w-28 h-28 sm:w-32 sm:h-32 rounded-full cursor-pointer"
                        >
                            <div className="w-full h-full rounded-full bg-indigo-50 border-2 border-dashed border-indigo-200 overflow-hidden flex items-center justify-center group-hover:border-[#331acc] transition-colors">
                                {formAvatarSrc ? (
                                    <img src={formAvatarSrc} alt="Preview foto profil" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-3xl font-bold text-indigo-300">
                                        {form.fullName ? form.fullName.charAt(0).toUpperCase() : '?'}
                                    </span>
                                )}
                            </div>
                            <span className="absolute bottom-0 right-0 flex items-center justify-center w-9 h-9 rounded-full bg-[#331acc] text-white border-4 border-white shadow-sm group-hover:bg-[#5a41ef] transition-colors">
                                <Camera size={15} />
                            </span>
                            <input
                                id="profilePictureInput"
                                type="file"
                                accept="image/*"
                                onChange={(e) => handlePictureSelect(e.target.files?.[0] || null)}
                                className="sr-only"
                            />
                        </label>
                        <p className="text-[0.8rem] text-gray-400 mt-3">
                            {profilePicture ? profilePicture.name : 'Klik ikon kamera untuk unggah foto (opsional)'}
                        </p>
                        {profilePicture && (
                            <button
                                type="button"
                                onClick={() => handlePictureSelect(null)}
                                className="text-[0.78rem] font-semibold text-red-500 hover:text-red-600 mt-1"
                            >
                                Hapus foto
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[0.78rem] font-semibold text-gray-700 mb-1">Nama Lengkap</label>
                            <input
                                name="fullName"
                                value={form.fullName}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border-[1.5px] border-slate-200 rounded-xl outline-none focus:border-indigo-400"
                            />
                        </div>
                        <div>
                            <label className="block text-[0.78rem] font-semibold text-gray-700 mb-1">Email</label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border-[1.5px] border-slate-200 rounded-xl outline-none focus:border-indigo-400"
                            />
                        </div>
                        <div>
                            <label className="block text-[0.78rem] font-semibold text-gray-700 mb-1">
                                Password{' '}
                                {editingId && <span className="font-normal text-gray-400">(kosongkan jika tak diubah)</span>}
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    required={!editingId}
                                    className="w-full px-4 py-2 pr-11 border-[1.5px] border-slate-200 rounded-xl outline-none focus:border-indigo-400"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-[0.78rem] font-semibold text-gray-700 mb-1">Role</label>
                            <select
                                name="role"
                                value={form.role}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border-[1.5px] border-slate-200 rounded-xl outline-none focus:border-indigo-400 bg-white"
                            >
                                <option value="DEPARTMENT">Department (Read Only)</option>
                                <option value="MARKETING">Marketing (Full Access)</option>
                                <option value="ADMIN">Admin</option>
                            </select>
                        </div>
                        {form.role === 'DEPARTMENT' && (
                            <div className="sm:col-span-2">
                                <label className="block text-[0.78rem] font-semibold text-gray-700 mb-1">Pilih Departemen</label>
                                <select
                                    name="departmentId"
                                    value={form.departmentId}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border-[1.5px] border-slate-200 rounded-xl outline-none focus:border-indigo-400 bg-white"
                                >
                                    <option value="">-- Pilih Departemen --</option>
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3 justify-end mt-6">
                        <button
                            type="button"
                            onClick={resetForm}
                            className="px-5 py-2.5 rounded-xl border-[1.5px] border-gray-200 text-gray-600 font-semibold hover:bg-gray-50"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-5 py-2.5 rounded-xl bg-[#331acc] text-white font-semibold hover:bg-[#5a41ef] disabled:opacity-50"
                        >
                            {submitting ? 'Menyimpan...' : 'Simpan Akun'}
                        </button>
                    </div>
                </form>
            )}

            {/* Search */}
            {!loading && users.length > 0 && (
                <div className="relative mb-4">
                    <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari nama, email, atau departemen..."
                        className="w-full pl-11 pr-10 py-2.5 bg-white border-[1.5px] border-slate-200 rounded-xl outline-none focus:border-indigo-400 text-sm"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            aria-label="Hapus pencarian"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
            )}

            {/* List - kartu dengan foto profil besar di bagian atas */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-52 bg-gray-100 animate-pulse rounded-[24px]" />
                    ))}
                </div>
            ) : users.length === 0 ? (
                <div className="bg-white rounded-[24px] border border-black/[0.04] shadow-sm text-center py-14 text-gray-400">
                    <Users size={40} className="mx-auto mb-3 opacity-40" />
                    <p className="text-sm">Belum ada pengguna terdaftar.</p>
                </div>
            ) : filteredUsers.length === 0 ? (
                <div className="bg-white rounded-[24px] border border-black/[0.04] shadow-sm text-center py-14 text-gray-400">
                    <Search size={40} className="mx-auto mb-3 opacity-40" />
                    <p className="text-sm">Tidak ada pengguna yang cocok dengan "{searchQuery}".</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {paginatedUsers.map((u) => {
                            const style = roleStyles[u.role] ?? { badge: 'bg-gray-100 text-gray-700', label: u.role };
                            const src = avatarUrl(u.profilePicture);
                            return (
                                <div
                                    key={u.id}
                                    className="bg-white rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(0,0,0,0.04)] p-5 flex flex-col items-center text-center hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-shadow"
                                >
                                    {/* Foto profil di bagian paling atas kartu */}
                                    <div className="w-20 h-20 rounded-full bg-indigo-100 overflow-hidden flex items-center justify-center shrink-0 mb-3 ring-4 ring-indigo-50">
                                        {src ? (
                                            <img src={src} alt={u.fullName} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-indigo-600 font-bold text-xl">{u.fullName.charAt(0).toUpperCase()}</span>
                                        )}
                                    </div>

                                    <p className="font-semibold text-gray-900 leading-tight">{u.fullName}</p>
                                    <p className="text-[0.8rem] text-gray-500 mb-3 break-all">{u.email}</p>

                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[0.7rem] font-bold tracking-wide ${style.badge}`}>
                                        <Shield size={11} /> {style.label}
                                    </span>

                                    {u.department && (
                                        <p className="text-[0.75rem] text-gray-500 mt-2 flex items-center gap-1">
                                            <Building2 size={12} /> {u.department.name}
                                        </p>
                                    )}

                                    <div className="flex items-center justify-center gap-2 mt-4 pt-4 border-t border-gray-50 w-full">
                                        <button
                                            onClick={() => handleEdit(u)}
                                            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-gray-50 text-[#331acc] hover:bg-[#331acc] hover:text-white rounded-lg text-[0.8rem] font-semibold transition-colors"
                                        >
                                            <Pencil size={14} /> Edit
                                        </button>
                                        {u.id !== currentUser?.id && (
                                            <button
                                                onClick={() => handleDelete(u.id)}
                                                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg text-[0.8rem] font-semibold transition-colors"
                                            >
                                                <Trash2 size={14} /> Hapus
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Info jumlah hasil + pagination */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-5">
                        <p className="text-[0.8rem] text-gray-400">
                            Menampilkan {(safePage - 1) * USERS_PER_PAGE + 1}–
                            {Math.min(safePage * USERS_PER_PAGE, filteredUsers.length)} dari {filteredUsers.length} pengguna
                        </p>

                        {totalPages > 1 && (
                            <div className="flex items-center gap-1.5">
                                <button
                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    disabled={safePage === 1}
                                    className="p-2 rounded-lg border-[1.5px] border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    aria-label="Halaman sebelumnya"
                                >
                                    <ChevronLeft size={16} />
                                </button>

                                {Array.from({ length: totalPages }, (_, i) => i + 1)
                                    .filter((page) => page === 1 || page === totalPages || Math.abs(page - safePage) <= 1)
                                    .reduce<number[]>((acc, page) => {
                                        if (acc.length && page - acc[acc.length - 1] > 1) acc.push(-1); // penanda "..."
                                        acc.push(page);
                                        return acc;
                                    }, [])
                                    .map((page, idx) =>
                                        page === -1 ? (
                                            <span key={`gap-${idx}`} className="px-1.5 text-gray-300 text-sm select-none">
                                                &hellip;
                                            </span>
                                        ) : (
                                            <button
                                                key={page}
                                                onClick={() => setCurrentPage(page)}
                                                className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors ${page === safePage
                                                        ? 'bg-[#331acc] text-white'
                                                        : 'text-gray-500 hover:bg-gray-50 border-[1.5px] border-gray-200'
                                                    }`}
                                            >
                                                {page}
                                            </button>
                                        )
                                    )}

                                <button
                                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={safePage === totalPages}
                                    className="p-2 rounded-lg border-[1.5px] border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    aria-label="Halaman berikutnya"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default UsersPage;