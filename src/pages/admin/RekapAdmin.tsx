import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import PageHeader from '@/components/shared/PageHeader';
import DataTable from '@/components/shared/DataTable';

const PIE_COLORS = ['hsl(142, 60%, 45%)', 'hsl(38, 92%, 50%)', 'hsl(210, 70%, 50%)', 'hsl(0, 72%, 51%)'];

export default function RekapAdmin() {
  const [selectedKelas, setSelectedKelas] = useState('all');

  const { data: kelasList = [] } = useQuery({ queryKey: ['kelas'], queryFn: () => base44.entities.Kelas.list() });
  const { data: siswaList = [] } = useQuery({ queryKey: ['siswa'], queryFn: () => base44.entities.Siswa.list() });
  const { data: absensiList = [] } = useQuery({ queryKey: ['absensi-all'], queryFn: () => base44.entities.Absensi.list('-tanggal', 500) });

  const filteredAbsensi = selectedKelas === 'all' ? absensiList : absensiList.filter(a => a.kelas_id === selectedKelas);

  const statusSummary = useMemo(() => {
    const hadir = filteredAbsensi.filter(a => a.status === 'Hadir').length;
    const sakit = filteredAbsensi.filter(a => a.status === 'Sakit').length;
    const izin = filteredAbsensi.filter(a => a.status === 'Izin').length;
    const alpa = filteredAbsensi.filter(a => a.status === 'Alpa').length;
    return [
      { name: 'Hadir', value: hadir },
      { name: 'Sakit', value: sakit },
      { name: 'Izin', value: izin },
      { name: 'Alpa', value: alpa },
    ];
  }, [filteredAbsensi]);

  const kelasChart = useMemo(() => {
    return kelasList.map(k => {
      const kelasAbsensi = absensiList.filter(a => a.kelas_id === k.id);
      return {
        kelas: k.nama_kelas,
        hadir: kelasAbsensi.filter(a => a.status === 'Hadir').length,
        sakit: kelasAbsensi.filter(a => a.status === 'Sakit').length,
        izin: kelasAbsensi.filter(a => a.status === 'Izin').length,
        alpa: kelasAbsensi.filter(a => a.status === 'Alpa').length,
      };
    });
  }, [kelasList, absensiList]);

  const siswaRekap = useMemo(() => {
    const targetSiswa = selectedKelas === 'all' ? siswaList : siswaList.filter(s => s.kelas_id === selectedKelas);
    return targetSiswa.map(s => {
      const siswaAbsensi = absensiList.filter(a => a.siswa_id === s.id);
      const kelas = kelasList.find(k => k.id === s.kelas_id);
      return {
        id: s.id,
        nama: s.nama,
        nis: s.nis,
        kelas: kelas?.nama_kelas || '-',
        hadir: siswaAbsensi.filter(a => a.status === 'Hadir').length,
        sakit: siswaAbsensi.filter(a => a.status === 'Sakit').length,
        izin: siswaAbsensi.filter(a => a.status === 'Izin').length,
        alpa: siswaAbsensi.filter(a => a.status === 'Alpa').length,
        total: siswaAbsensi.length,
      };
    });
  }, [selectedKelas, siswaList, absensiList, kelasList]);

  const rekapColumns = [
    { key: 'nama', label: 'Nama Siswa' },
    { key: 'nis', label: 'NIS' },
    { key: 'kelas', label: 'Kelas' },
    { key: 'hadir', label: 'Hadir', render: (r) => <span className="text-green-600 font-medium">{r.hadir}</span> },
    { key: 'sakit', label: 'Sakit', render: (r) => <span className="text-yellow-600 font-medium">{r.sakit}</span> },
    { key: 'izin', label: 'Izin', render: (r) => <span className="text-blue-600 font-medium">{r.izin}</span> },
    { key: 'alpa', label: 'Alpa', render: (r) => <span className="text-red-600 font-medium">{r.alpa}</span> },
    { key: 'total', label: 'Total' },
  ];

  return (
    <div>
      <PageHeader
        title="Rekap Laporan"
        subtitle="Laporan kehadiran seluruh kelas"
        actions={
          <Select value={selectedKelas} onValueChange={setSelectedKelas}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Filter kelas" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kelas</SelectItem>
              {kelasList.map(k => (
                <SelectItem key={k.id} value={k.id}>{k.nama_kelas}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader><CardTitle className="text-base">Distribusi Kehadiran</CardTitle></CardHeader>
          <CardContent>
            {filteredAbsensi.length === 0 ? (
              <p className="text-center text-muted-foreground py-12">Belum ada data</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={statusSummary} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                    {statusSummary.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Kehadiran per Kelas</CardTitle></CardHeader>
          <CardContent>
            {kelasChart.length === 0 ? (
              <p className="text-center text-muted-foreground py-12">Belum ada data</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={kelasChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 90%)" />
                  <XAxis dataKey="kelas" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="hadir" fill="hsl(142, 60%, 45%)" name="Hadir" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="sakit" fill="hsl(38, 92%, 50%)" name="Sakit" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="izin" fill="hsl(210, 70%, 50%)" name="Izin" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="alpa" fill="hsl(0, 72%, 51%)" name="Alpa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <DataTable columns={rekapColumns} data={siswaRekap} emptyMessage="Belum ada data rekap" />
    </div>
  );
}