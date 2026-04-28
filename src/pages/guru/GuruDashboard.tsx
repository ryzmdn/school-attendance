import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ClipboardList, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import StatCard from '@/components/shared/StatCard';
import PageHeader from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';

export default function GuruDashboard() {
  const guruNama = localStorage.getItem('absensi_guru_nama') || 'Guru';
  const guruId = localStorage.getItem('absensi_guru_id');

  const { data: absensiToday = [] } = useQuery({
    queryKey: ['absensi-guru-today', guruId],
    queryFn: () => base44.entities.Absensi.filter({ guru_id: guruId, tanggal: format(new Date(), 'yyyy-MM-dd') }),
  });

  const { data: allAbsensi = [] } = useQuery({
    queryKey: ['absensi-guru-all', guruId],
    queryFn: () => base44.entities.Absensi.filter({ guru_id: guruId }, '-tanggal', 100),
  });

  const todayStats = {
    hadir: absensiToday.filter(a => a.status === 'Hadir').length,
    sakit: absensiToday.filter(a => a.status === 'Sakit').length,
    izin: absensiToday.filter(a => a.status === 'Izin').length,
    alpa: absensiToday.filter(a => a.status === 'Alpa').length,
  };

  return (
    <div>
      <PageHeader
        title={`Halo, ${guruNama}!`}
        subtitle={`Dashboard Guru — ${format(new Date(), 'dd MMMM yyyy')}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={CheckCircle2} label="Hadir Hari Ini" value={todayStats.hadir} color="bg-green-100 text-green-600" />
        <StatCard icon={Clock} label="Sakit Hari Ini" value={todayStats.sakit} color="bg-yellow-100 text-yellow-600" />
        <StatCard icon={ClipboardList} label="Izin Hari Ini" value={todayStats.izin} color="bg-blue-100 text-blue-600" />
        <StatCard icon={AlertTriangle} label="Alpa Hari Ini" value={todayStats.alpa} color="bg-red-100 text-red-600" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Riwayat Absensi Terakhir</CardTitle>
        </CardHeader>
        <CardContent>
          {allAbsensi.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Belum ada riwayat absensi</p>
          ) : (
            <div className="space-y-2">
              {allAbsensi.slice(0, 10).map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                  <span className="text-sm">{a.tanggal}</span>
                  <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                    a.status === 'Hadir' ? 'bg-green-100 text-green-700' :
                    a.status === 'Sakit' ? 'bg-yellow-100 text-yellow-700' :
                    a.status === 'Izin' ? 'bg-blue-100 text-blue-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {a.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}