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

export default function ManageKelas() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingKelas, setEditingKelas] = useState(null);
  const [form, setForm] = useState({ nama_kelas: '', tingkat: '', tahun_ajaran: '', guru_id: '' });

  const { data: kelasList = [], isLoading } = useQuery({
    queryKey: ['kelas'],
    queryFn: () => base44.entities.Kelas.list(),
  });
  const { data: guruList = [] } = useQuery({
    queryKey: ['guru'],
    queryFn: () => base44.entities.Guru.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Kelas.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kelas'] });
      toast.success('Kelas berhasil ditambahkan');
      closeDialog();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Kelas.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kelas'] });
      toast.success('Kelas berhasil diperbarui');
      closeDialog();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Kelas.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kelas'] });
      toast.success('Kelas berhasil dihapus');
    },
  });

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingKelas(null);
    setForm({ nama_kelas: '', tingkat: '', tahun_ajaran: '', guru_id: '' });
  };

  const openEdit = (kelas) => {
    setEditingKelas(kelas);
    setForm({
      nama_kelas: kelas.nama_kelas,
      tingkat: kelas.tingkat,
      tahun_ajaran: kelas.tahun_ajaran,
      guru_id: kelas.guru_id || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!form.nama_kelas || !form.tingkat || !form.tahun_ajaran) {
      toast.error('Lengkapi semua field wajib');
      return;
    }
    if (editingKelas) {
      updateMutation.mutate({ id: editingKelas.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const columns = [
    { key: 'nama_kelas', label: 'Nama Kelas' },
    { key: 'tingkat', label: 'Tingkat' },
    { key: 'tahun_ajaran', label: 'Tahun Ajaran' },
    {
      key: 'guru_id', label: 'Wali Kelas',
      render: (row) => {
        const guru = guruList.find(g => g.id === row.guru_id);
        return guru ? guru.nama : '-';
      }
    },
  ];

  return (
    <div>
      <PageHeader
        title="Data Kelas"
        subtitle="Kelola data kelas sekolah"
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Tambah Kelas
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={kelasList}
        isLoading={isLoading}
        emptyMessage="Belum ada data kelas"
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
            <DialogTitle>{editingKelas ? 'Edit Kelas' : 'Tambah Kelas'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nama Kelas *</Label>
              <Input placeholder="Contoh: X-A" value={form.nama_kelas} onChange={(e) => setForm({ ...form, nama_kelas: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Tingkat *</Label>
              <Select value={form.tingkat} onValueChange={(v) => setForm({ ...form, tingkat: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih tingkat" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="X">X</SelectItem>
                  <SelectItem value="XI">XI</SelectItem>
                  <SelectItem value="XII">XII</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tahun Ajaran *</Label>
              <Input placeholder="Contoh: 2025/2026" value={form.tahun_ajaran} onChange={(e) => setForm({ ...form, tahun_ajaran: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Wali Kelas</Label>
              <Select value={form.guru_id} onValueChange={(v) => setForm({ ...form, guru_id: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih guru" /></SelectTrigger>
                <SelectContent>
                  {guruList.map(g => (
                    <SelectItem key={g.id} value={g.id}>{g.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={closeDialog}>Batal</Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending}>
                {editingKelas ? 'Simpan' : 'Tambah'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}