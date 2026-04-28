import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Save } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import PageHeader from '@/components/shared/PageHeader';

const STATUS_OPTIONS = ['Hadir', 'Sakit', 'Izin', 'Alpa'];
const STATUS_COLORS = {
  Hadir: 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200',
  Sakit: 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-200',
  Izin: 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200',
  Alpa: 'bg-red-100 text-red-700 border-red-200 hover:bg-red-200',
};

export default function AbsensiForm() {
  const queryClient = useQueryClient();
  const guruId = localStorage.getItem('absensi_guru_id');
  const [selectedKelas, setSelectedKelas] = useState('');
  const [tanggal, setTanggal] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [attendance, setAttendance] = useState({});
  const [saving, setSaving] = useState(false);

  const { data: kelasList = [] } = useQuery({ queryKey: ['kelas'], queryFn: () => base44.entities.Kelas.list() });
  const { data: siswaList = [] } = useQuery({ queryKey: ['siswa'], queryFn: () => base44.entities.Siswa.list() });
  const { data: existingAbsensi = [] } = useQuery({
    queryKey: ['absensi-existing', selectedKelas, tanggal],
    queryFn: () => selectedKelas && tanggal ? base44.entities.Absensi.filter({ kelas_id: selectedKelas, tanggal }) : [],
    enabled: !!selectedKelas && !!tanggal,
  });

  const filteredSiswa = siswaList.filter(s => s.kelas_id === selectedKelas);

  useEffect(() => {
    if (filteredSiswa.length > 0 && existingAbsensi) {
      const newAttendance = {};
      filteredSiswa.forEach(s => {
        const existing = existingAbsensi.find(a => a.siswa_id === s.id);
        newAttendance[s.id] = existing ? { status: existing.status, absensi_id: existing.id } : { status: 'Hadir', absensi_id: null };
      });
      setAttendance(newAttendance);
    }
  }, [filteredSiswa.length, existingAbsensi]);

  const handleStatusChange = (siswaId, status) => {
    setAttendance(prev => ({
      ...prev,
      [siswaId]: { ...prev[siswaId], status },
    }));
  };

  const handleSave = async () => {
    if (!selectedKelas || !tanggal) {
      toast.error('Pilih kelas dan tanggal terlebih dahulu');
      return;
    }
    setSaving(true);

    const promises = Object.entries(attendance).map(([siswaId, data]) => {
      const payload = {
        siswa_id: siswaId,
        kelas_id: selectedKelas,
        tanggal,
        status: data.status,
        guru_id: guruId,
      };
      if (data.absensi_id) {
        return base44.entities.Absensi.update(data.absensi_id, payload);
      } else {
        return base44.entities.Absensi.create(payload);
      }
    });

    await Promise.all(promises);
    queryClient.invalidateQueries({ queryKey: ['absensi'] });
    toast.success('Absensi berhasil disimpan!');
    setSaving(false);
  };

  return (
    <div>
      <PageHeader title="Absensi Siswa" subtitle="Catat kehadiran siswa per kelas" />

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Pilih Kelas</label>
              <Select value={selectedKelas} onValueChange={setSelectedKelas}>
                <SelectTrigger><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
                <SelectContent>
                  {kelasList.map(k => (
                    <SelectItem key={k.id} value={k.id}>{k.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Tanggal</label>
              <Input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedKelas && filteredSiswa.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">
              Daftar Siswa ({filteredSiswa.length})
            </CardTitle>
            <Button onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Menyimpan...' : 'Simpan Absensi'}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredSiswa.map((siswa, idx) => (
                <div
                  key={siswa.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-secondary/30 gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-medium text-sm">{siswa.nama}</p>
                      <p className="text-xs text-muted-foreground">NIS: {siswa.nis}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {STATUS_OPTIONS.map(status => (
                      <button
                        key={status}
                        onClick={() => handleStatusChange(siswa.id, status)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 ${
                          attendance[siswa.id]?.status === status
                            ? STATUS_COLORS[status] + ' ring-2 ring-offset-1 ring-current'
                            : 'bg-card text-muted-foreground border-border hover:bg-secondary'
                        }`}
                      >
                        {attendance[siswa.id]?.status === status && <Check className="w-3 h-3 inline mr-1" />}
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {selectedKelas && filteredSiswa.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Tidak ada siswa di kelas ini
          </CardContent>
        </Card>
      )}
    </div>
  );
}