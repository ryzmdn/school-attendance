import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import DataTable from '@/components/shared/DataTable';
import PageHeader from '@/components/shared/PageHeader';

const emptyForm = { nama: '', nip: '', email: '', telepon: '', mata_pelajaran: '', pin: '' };

export default function ManageGuru() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGuru, setEditingGuru] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const { data: guruList = [], isLoading } = useQuery({
    queryKey: ['guru'],
    queryFn: () => base44.entities.Guru.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Guru.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guru'] });
      toast.success('Guru berhasil ditambahkan');
      closeDialog();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Guru.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guru'] });
      toast.success('Guru berhasil diperbarui');
      closeDialog();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Guru.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guru'] });
      toast.success('Guru berhasil dihapus');
    },
  });

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingGuru(null);
    setForm(emptyForm);
  };

  const openEdit = (guru) => {
    setEditingGuru(guru);
    setForm({
      nama: guru.nama,
      nip: guru.nip,
      email: guru.email || '',
      telepon: guru.telepon || '',
      mata_pelajaran: guru.mata_pelajaran || '',
      pin: guru.pin || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!form.nama || !form.nip) {
      toast.error('Nama dan NIP wajib diisi');
      return;
    }
    if (editingGuru) {
      updateMutation.mutate({ id: editingGuru.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const columns = [
    { key: 'nama', label: 'Nama' },
    { key: 'nip', label: 'NIP' },
    { key: 'email', label: 'Email', render: (r) => r.email || '-' },
    { key: 'mata_pelajaran', label: 'Mata Pelajaran', render: (r) => r.mata_pelajaran || '-' },
    { key: 'telepon', label: 'Telepon', render: (r) => r.telepon || '-' },
  ];

  return (
    <div>
      <PageHeader
        title="Data Guru"
        subtitle="Kelola data guru sekolah"
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Tambah Guru
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={guruList}
        isLoading={isLoading}
        emptyMessage="Belum ada data guru"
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
            <DialogTitle>{editingGuru ? 'Edit Guru' : 'Tambah Guru'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nama Lengkap *</Label>
              <Input placeholder="Nama guru" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>NIP *</Label>
              <Input placeholder="Nomor Induk Pegawai" value={form.nip} onChange={(e) => setForm({ ...form, nip: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Telepon</Label>
                <Input placeholder="No. telepon" value={form.telepon} onChange={(e) => setForm({ ...form, telepon: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Mata Pelajaran</Label>
              <Input placeholder="Mata pelajaran" value={form.mata_pelajaran} onChange={(e) => setForm({ ...form, mata_pelajaran: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>PIN Login</Label>
              <Input type="password" placeholder="PIN untuk login guru" value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={closeDialog}>Batal</Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending}>
                {editingGuru ? 'Simpan' : 'Tambah'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}