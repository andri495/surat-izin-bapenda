'use client';

import React, { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  DoorOpen,
  Users,
  X,
  CheckCircle2,
} from 'lucide-react';

export default function AdminUnitKerjaPage() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal create
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'DEPT' | 'ROOM'>('DEPT');
  const [saving, setSaving] = useState(false);

  // Form states
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [headNip, setHeadNip] = useState('');

  const fetchUnits = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/departments');
      if (res.ok) {
        const json = await res.json();
        setDepartments(json.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch('/api/admin/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: modalType,
          code,
          name,
          description,
          departmentId: modalType === 'ROOM' ? departmentId : undefined,
          headNip: headNip || null,
        }),
      });

      if (res.ok) {
        setShowModal(false);
        setCode('');
        setName('');
        setDescription('');
        setHeadNip('');
        fetchUnits();
      } else {
        const errJson = await res.json();
        alert(errJson.error || 'Gagal menyimpan');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Building2 className="w-6 h-6 text-bapenda-navy-700" />
            Struktur Organisasi: Bidang & Ruangan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Pengelolaan bidang kedinasan, subbagian, dan seksi lingkungan BAPENDA Provinsi Lampung.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setModalType('DEPT');
              setShowModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-bapenda-navy-900 text-white rounded-xl text-xs font-bold shadow-sm hover:bg-bapenda-navy-800 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Bidang</span>
          </button>
          <button
            onClick={() => {
              setModalType('ROOM');
              if (departments.length > 0) setDepartmentId(departments[0].id);
              setShowModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 text-bapenda-navy-950 rounded-xl text-xs font-bold shadow-sm hover:bg-amber-400 transition"
          >
            <DoorOpen className="w-4 h-4" />
            <span>Tambah Ruangan / Seksi</span>
          </button>
        </div>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 py-12 text-center text-slate-400">
            Memuat data bidang dan ruangan...
          </div>
        ) : (
          departments.map((dept) => (
            <div
              key={dept.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between"
            >
              <div className="p-5 border-b border-slate-100 bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-bapenda-navy-800 bg-bapenda-navy-100 px-2 py-0.5 rounded">
                    {dept.code}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {dept._count?.employees || 0} Pegawai
                  </span>
                </div>
                <h3 className="font-extrabold text-slate-900 text-base mt-2">{dept.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{dept.description || '-'}</p>
                {dept.headNip && (
                  <div className="mt-2 text-[11px] text-slate-700 bg-white p-2 rounded-lg border border-slate-200">
                    <span className="font-semibold text-bapenda-navy-800">Kepala Bidang:</span> NIP. {dept.headNip}
                  </div>
                )}
              </div>

              {/* Rooms in department */}
              <div className="p-5 space-y-2 flex-1">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Daftar Ruangan / Seksi ({dept.rooms?.length || 0}):
                </h4>
                {dept.rooms?.length === 0 ? (
                  <div className="text-xs text-slate-400 italic py-2">
                    Belum ada ruangan/seksi dalam bidang ini.
                  </div>
                ) : (
                  dept.rooms.map((room: any) => (
                    <div
                      key={room.id}
                      className="p-2.5 rounded-xl border border-slate-200/80 bg-slate-50 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <DoorOpen className="w-4 h-4 text-amber-600" />
                        <div>
                          <span className="font-semibold text-slate-900 block">{room.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{room.code}</span>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-slate-500">
                        {room._count?.employees || 0} Pegawai
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-900 text-base">
                {modalType === 'DEPT' ? 'Tambah Bidang Baru' : 'Tambah Ruangan / Seksi Baru'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              {modalType === 'ROOM' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bidang Induk</label>
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kode Singkat</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Contoh: PAJAK_DAERAH / SEKSI_PENDATAAN"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama bidang atau ruangan..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">NIP Kepala (Opsional)</label>
                <input
                  type="text"
                  value={headNip}
                  onChange={(e) => setHeadNip(e.target.value)}
                  placeholder="NIP Pejabat Kepala"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono"
                />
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
                  className="px-5 py-2 bg-bapenda-navy-900 text-white rounded-xl text-xs font-bold hover:bg-bapenda-navy-800 transition"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

