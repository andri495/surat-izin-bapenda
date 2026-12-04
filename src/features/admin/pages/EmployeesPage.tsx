'use client';

import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Shield,
  Building,
  Key,
  CheckCircle2,
  X,
  Phone,
  Mail,
  ShieldCheck,
  Pencil,
  Trash2,
} from 'lucide-react';
import { authFetch } from '@/lib/clientAuth';

export default function AdminPegawaiPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal create
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<any | null>(null);
  const [deletingEmployeeId, setDeletingEmployeeId] = useState<string | null>(null);

  // Form states
  const [nip, setNip] = useState('');
  const [name, setName] = useState('');
  const [gender, setGender] = useState('L');
  const [rank, setRank] = useState('Penata Muda (III/a)');
  const [position, setPosition] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('password123');
  const [roleCode, setRoleCode] = useState('PEGAWAI');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [empRes, deptRes] = await Promise.all([
        authFetch('/api/admin/employees'),
        fetch('/api/admin/departments'),
      ]);

      if (empRes.ok) {
        const json = await empRes.json();
        setEmployees(json.data || []);
      }
      if (deptRes.ok) {
        const deptJson = await deptRes.json();
        setDepartments(deptJson.data || []);
        if (deptJson.data?.length > 0) {
          setDepartmentId(deptJson.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const selectedDepartment = departments.find((d) => d.id === departmentId);
  const rooms = selectedDepartment?.rooms || [];

  const openCreateModal = () => {
    setEditingEmployee(null);
    setNip('');
    setName('');
    setGender('L');
    setRank('Penata Muda (III/a)');
    setPosition('');
    setDepartmentId(departments[0]?.id || '');
    setRoomId('');
    setPhone('');
    setEmail('');
    setUsername('');
    setPassword('password123');
    setRoleCode('PEGAWAI');
    setModalError(null);
    setShowModal(true);
  };

  const openEditModal = (employee: any) => {
    setEditingEmployee(employee);
    setNip(employee.nip || '');
    setName(employee.name || '');
    setGender(employee.gender || 'L');
    setRank(employee.rank || '');
    setPosition(employee.position || '');
    setDepartmentId(employee.departmentId || '');
    setRoomId(employee.roomId || '');
    setPhone(employee.phone || '');
    setEmail(employee.email || employee.user?.email || '');
    setUsername(employee.user?.username || '');
    setPassword('');
    setRoleCode(employee.user?.role?.code || 'PEGAWAI');
    setModalError(null);
    setShowModal(true);
  };

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    try {
      setSaving(true);
      const res = await authFetch(
        editingEmployee
          ? `/api/admin/employees/${editingEmployee.id}`
          : '/api/admin/employees',
        {
        method: editingEmployee ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nip,
          name,
          gender,
          rank,
          position,
          phone,
          email,
          departmentId: departmentId || null,
          roomId: roomId || null,
          username: username || null,
          password: password || null,
          roleCode,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || (editingEmployee ? 'Gagal memperbarui pegawai' : 'Gagal menambahkan pegawai'));
      }

      setShowModal(false);
      await fetchData();
    } catch (err: any) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEmployee = async (employee: any) => {
    const confirmed = window.confirm(
      `Hapus data pegawai ${employee.name} (NIP ${employee.nip})? Akun login yang terhubung juga akan dihapus. Data yang memiliki riwayat pengajuan/persetujuan tidak dapat dihapus.`
    );
    if (!confirmed) return;

    setDeletingEmployeeId(employee.id);
    try {
      const res = await authFetch(`/api/admin/employees/${employee.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menghapus data pegawai');
      await fetchData();
    } catch (err: any) {
      window.alert(err.message || 'Gagal menghapus data pegawai');
    } finally {
      setDeletingEmployeeId(null);
    }
  };

  const filtered = employees.filter((emp) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      emp.name.toLowerCase().includes(s) ||
      emp.nip.toLowerCase().includes(s) ||
      emp.position.toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-bapenda-navy-700" />
            Manajemen Data Pegawai & NIP
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Kelola data aparatur, NIP, pangkat, jabatan, hak akses (role), dan identitas TTE.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-bapenda-navy-900 hover:bg-bapenda-navy-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
        >
          <UserPlus className="w-4 h-4 text-amber-400" />
          <span>Tambah Pegawai Baru</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari berdasarkan Nama Pegawai, NIP, atau Jabatan..."
            className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bapenda-navy-800 focus:bg-white"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">NIP & Nama Pegawai</th>
                <th className="py-3 px-4">Pangkat / Golongan</th>
                <th className="py-3 px-4">Jabatan & Unit Kerja</th>
                <th className="py-3 px-4">Akun & Hak Akses</th>
                <th className="py-3 px-4">Sertifikat TTE BSrE</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Memuat data pegawai...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Tidak ditemukan pegawai.
                  </td>
                </tr>
              ) : (
                filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{emp.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">NIP. {emp.nip}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {emp.rank}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{emp.position}</div>
                      <div className="text-[11px] text-slate-500">
                        {emp.department?.name || 'BAPENDA'} • {emp.room?.name || '-'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {emp.user ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-bapenda-navy-50 text-bapenda-navy-900 border border-bapenda-navy-200">
                          <Shield className="w-3.5 h-3.5 text-bapenda-navy-700" />
                          <span>{emp.user.role.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">(@{emp.user.username})</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs">Belum ada akun</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {emp.digitalSignature ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-mono">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          {emp.digitalSignature.certificateNumber}
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">Belum terpasang</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(emp)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800"
                          aria-label={`Edit ${emp.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEmployee(emp)}
                          disabled={deletingEmployeeId === emp.id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label={`Hapus ${emp.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {deletingEmployeeId === emp.id ? 'Menghapus...' : 'Hapus'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/edit employee modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-bapenda-navy-800" />
                {editingEmployee ? 'Edit Data Pegawai' : 'Tambah Pegawai Baru'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSaveEmployee} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    NIP (Nomor Induk Pegawai) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={nip}
                    onChange={(e) => setNip(e.target.value)}
                    placeholder="199403152020121004"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap & Gelar <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Rian Pratama, S.Kom."
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pangkat & Golongan Ruang <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={rank}
                    onChange={(e) => setRank(e.target.value)}
                    placeholder="Penata Muda (III/a)"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jabatan Struktural / Fungsional <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="Pengelola Sistem Informasi Perpajakan"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bidang Kerja</label>
                  <select
                    value={departmentId}
                    onChange={(e) => {
                      setDepartmentId(e.target.value);
                      setRoomId('');
                    }}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                  >
                    <option value="">Pilih Bidang</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ruangan / Seksi</label>
                  <select
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                  >
                    <option value="">Pilih Ruangan</option>
                    {rooms.map((r: any) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* User Account Section */}
              <div className="pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Akun Login Aplikasi
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@lampungprov.go.id"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Username akun"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">
                      Kata Sandi {editingEmployee?.user ? '(kosongkan jika tidak diubah)' : ''}
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={editingEmployee?.user ? 'Kosongkan jika tidak diubah' : 'Minimal 6 karakter'}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs text-slate-600 mb-1">Role Akses</label>
                    <select
                      value={roleCode}
                      onChange={(e) => setRoleCode(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    >
                      <option value="PEGAWAI">Pegawai (Pemohon)</option>
                      <option value="KEPALA_RUANGAN">Kepala Ruangan</option>
                      <option value="KEPALA_BIDANG">Kepala Bidang</option>
                      <option value="KEPALA_BADAN">Kepala Badan</option>
                      <option value="ADMIN">Administrator</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-bapenda-navy-900 text-white rounded-xl text-xs font-bold hover:bg-bapenda-navy-800 transition disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Pegawai'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
