import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import DataTable from '@/components/shared/DataTable';
import PageHeader from '@/components/shared/PageHeader';

const emptyForm = { nama: '', nis: '', kelas_id: '', jenis_kelamin: '', alamat: '', telepon_ortu: '' };

export default function ManageSiswa() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSiswa, setEditingSiswa] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filterKelas, setFilterKelas] = useState('all');

  const { data: siswaList = [], isLoading } = useQuery({
    queryKey: ['siswa'],
    queryFn: () => base44.entities.Siswa.list(),
  });
  const { data: kelasList = [] } = useQuery({
    queryKey: ['kelas'],
    queryFn: () => base44.entities.Kelas.list(),
  });

  const filteredSiswa = filterKelas === 'all'
    ? siswaList
    : siswaList.filter(s => s.kelas_id === filterKelas);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Siswa.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['siswa'] });
      toast.success('Siswa berhasil ditambahkan');
      closeDialog();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Siswa.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['siswa'] });
      toast.success('Siswa berhasil diperbarui');
      closeDialog();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Siswa.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['siswa'] });
      toast.success('Siswa berhasil dihapus');
    },
  });

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingSiswa(null);
    setForm(emptyForm);
  };

  const openEdit = (siswa) => {
    setEditingSiswa(siswa);
    setForm({
      nama: siswa.nama,
      nis: siswa.nis,
      kelas_id: siswa.kelas_id,
      jenis_kelamin: siswa.jenis_kelamin || '',
      alamat: siswa.alamat || '',
      telepon_ortu: siswa.telepon_ortu || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!form.nama || !form.nis || !form.kelas_id) {
      toast.error('Nama, NIS, dan Kelas wajib diisi');
      return;
    }
    if (editingSiswa) {
      updateMutation.mutate({ id: editingSiswa.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const columns = [
    { key: 'nama', label: 'Nama Siswa' },
    { key: 'nis', label: 'NIS' },
    {
      key: 'kelas_id', label: 'Kelas',
      render: (row) => {
        const kelas = kelasList.find(k => k.id === row.kelas_id);
        return kelas ? kelas.nama_kelas : '-';
      }
    },
    { key: 'jenis_kelamin', label: 'L/P', render: (r) => r.jenis_kelamin === 'Laki-laki' ? 'L' : r.jenis_kelamin === 'Perempuan' ? 'P' : '-' },
    { key: 'telepon_ortu', label: 'Telepon Ortu', render: (r) => r.telepon_ortu || '-' },
  ];

  return (
    <div>
      <PageHeader
        title="Data Siswa"
        subtitle="Kelola data siswa sekolah"
        actions={
          <div className="flex gap-3">
            <Select value={filterKelas} onValueChange={setFilterKelas}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter kelas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kelas</SelectItem>
                {kelasList.map(k => (
                  <SelectItem key={k.id} value={k.id}>{k.nama_kelas}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" /> Tambah Siswa
            </Button>
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={filteredSiswa}
        isLoading={isLoading}
        emptyMessage="Belum ada data siswa"
        actions={(row) => (
          <div className="flex items-center justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
              <Pencil className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteMutation.mutate(row.id)}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSiswa ? 'Edit Siswa' : 'Tambah Siswa'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nama Lengkap *</Label>
              <Input placeholder="Nama siswa" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>NIS *</Label>
                <Input placeholder="Nomor Induk Siswa" value={form.nis} onChange={(e) => setForm({ ...form, nis: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Kelas *</Label>
                <Select value={form.kelas_id} onValueChange={(v) => setForm({ ...form, kelas_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
                  <SelectContent>
                    {kelasList.map(k => (
                      <SelectItem key={k.id} value={k.id}>{k.nama_kelas}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Jenis Kelamin</Label>
              <Select value={form.jenis_kelamin} onValueChange={(v) => setForm({ ...form, jenis_kelamin: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih jenis kelamin" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                  <SelectItem value="Perempuan">Perempuan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Alamat</Label>
              <Input placeholder="Alamat siswa" value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Telepon Orang Tua</Label>
              <Input placeholder="No. telepon ortu" value={form.telepon_ortu} onChange={(e) => setForm({ ...form, telepon_ortu: e.target.value })} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={closeDialog}>Batal</Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending}>
                {editingSiswa ? 'Simpan' : 'Tambah'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}