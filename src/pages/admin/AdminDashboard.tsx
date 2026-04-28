import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { School, Users, GraduationCap, ClipboardList } from 'lucide-react';
import StatCard from '@/components/shared/StatCard';
import PageHeader from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';

export default function AdminDashboard() {
  const { data: kelas = [] } = useQuery({
    queryKey: ['kelas'],
    queryFn: () => base44.entities.Kelas.list(),
  });
  const { data: guru = [] } = useQuery({
    queryKey: ['guru'],
    queryFn: () => base44.entities.Guru.list(),
  });
  const { data: siswa = [] } = useQuery({
    queryKey: ['siswa'],
    queryFn: () => base44.entities.Siswa.list(),
  });
  const { data: absensi = [] } = useQuery({
    queryKey: ['absensi-today'],
    queryFn: () => base44.entities.Absensi.filter({ tanggal: format(new Date(), 'yyyy-MM-dd') }),
  });

  const todayStats = {
    hadir: absensi.filter(a => a.status === 'Hadir').length,
    sakit: absensi.filter(a => a.status === 'Sakit').length,
    izin: absensi.filter(a => a.status === 'Izin').length,
    alpa: absensi.filter(a => a.status === 'Alpa').length,
  };

  return (
    <div>
      <PageHeader
        title="Dashboard Pengelola"
        subtitle={`Selamat datang! Hari ini ${format(new Date(), 'dd MMMM yyyy')}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={School} label="Total Kelas" value={kelas.length} color="bg-primary/10 text-primary" />
        <StatCard icon={Users} label="Total Guru" value={guru.length} color="bg-accent/10 text-accent" />
        <StatCard icon={GraduationCap} label="Total Siswa" value={siswa.length} color="bg-chart-3/10 text-chart-3" />
        <StatCard icon={ClipboardList} label="Absensi Hari Ini" value={absensi.length} color="bg-chart-5/10 text-chart-5" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Ringkasan Kehadiran Hari Ini</CardTitle>
        </CardHeader>
        <CardContent>
          {absensi.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">Belum ada data absensi hari ini</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-xl bg-green-50 border border-green-100">
                <p className="text-2xl font-bold text-green-600">{todayStats.hadir}</p>
                <p className="text-sm text-green-600/70">Hadir</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-yellow-50 border border-yellow-100">
                <p className="text-2xl font-bold text-yellow-600">{todayStats.sakit}</p>
                <p className="text-sm text-yellow-600/70">Sakit</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-blue-50 border border-blue-100">
                <p className="text-2xl font-bold text-blue-600">{todayStats.izin}</p>
                <p className="text-sm text-blue-600/70">Izin</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-red-50 border border-red-100">
                <p className="text-2xl font-bold text-red-600">{todayStats.alpa}</p>
                <p className="text-sm text-red-600/70">Alpa</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}