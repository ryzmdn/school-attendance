import React, { useState, useMemo, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import PageHeader from '@/components/shared/PageHeader';
import DataTable from '@/components/shared/DataTable';
import jsPDF from 'jspdf';

export default function RekapGuru() {
  const guruId = localStorage.getItem('absensi_guru_id');
  const [selectedKelas, setSelectedKelas] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data: kelasList = [] } = useQuery({ queryKey: ['kelas'], queryFn: () => base44.entities.Kelas.list() });
  const { data: siswaList = [] } = useQuery({ queryKey: ['siswa'], queryFn: () => base44.entities.Siswa.list() });
  const { data: absensiList = [] } = useQuery({
    queryKey: ['absensi-guru-rekap', guruId],
    queryFn: () => base44.entities.Absensi.filter({ guru_id: guruId }, '-tanggal', 500),
  });

  const filteredSiswa = siswaList.filter(s => s.kelas_id === selectedKelas);

  const filteredAbsensi = useMemo(() => {
    let data = absensiList;
    if (selectedKelas) data = data.filter(a => a.kelas_id === selectedKelas);
    if (startDate) data = data.filter(a => a.tanggal >= startDate);
    if (endDate) data = data.filter(a => a.tanggal <= endDate);
    return data;
  }, [absensiList, selectedKelas, startDate, endDate]);

  const rekapData = useMemo(() => {
    return filteredSiswa.map(s => {
      const sa = filteredAbsensi.filter(a => a.siswa_id === s.id);
      return {
        id: s.id,
        nama: s.nama,
        nis: s.nis,
        hadir: sa.filter(a => a.status === 'Hadir').length,
        sakit: sa.filter(a => a.status === 'Sakit').length,
        izin: sa.filter(a => a.status === 'Izin').length,
        alpa: sa.filter(a => a.status === 'Alpa').length,
        total: sa.length,
      };
    });
  }, [filteredSiswa, filteredAbsensi]);

  const kelasName = kelasList.find(k => k.id === selectedKelas)?.nama_kelas || '';

  const exportExcel = () => {
    if (rekapData.length === 0) { toast.error('Tidak ada data untuk diekspor'); return; }
    const headers = ['No', 'Nama Siswa', 'NIS', 'Hadir', 'Sakit', 'Izin', 'Alpa', 'Total'];
    const rows = rekapData.map((r, i) => [i + 1, r.nama, r.nis, r.hadir, r.sakit, r.izin, r.alpa, r.total]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Rekap_${kelasName}_${startDate || 'all'}_${endDate || 'all'}.csv`;
    link.click();
    toast.success('File CSV berhasil diunduh');
  };

  const exportPDF = () => {
    if (rekapData.length === 0) { toast.error('Tidak ada data untuk diekspor'); return; }
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Rekap Kehadiran Siswa', 14, 20);
    doc.setFontSize(10);
    doc.text(`Kelas: ${kelasName}`, 14, 30);
    doc.text(`Periode: ${startDate || '-'} s/d ${endDate || '-'}`, 14, 36);
    doc.text(`Tanggal cetak: ${format(new Date(), 'dd/MM/yyyy')}`, 14, 42);

    const headers = ['No', 'Nama', 'NIS', 'Hadir', 'Sakit', 'Izin', 'Alpa', 'Total'];
    const colWidths = [12, 50, 30, 18, 18, 18, 18, 18];
    let y = 55;

    // Header
    doc.setFillColor(59, 91, 219);
    doc.rect(14, y - 5, 182, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    let x = 14;
    headers.forEach((h, i) => {
      doc.text(h, x + 2, y);
      x += colWidths[i];
    });
    y += 8;

    // Rows
    doc.setTextColor(0, 0, 0);
    rekapData.forEach((r, idx) => {
      if (y > 280) { doc.addPage(); y = 20; }
      if (idx % 2 === 0) {
        doc.setFillColor(245, 247, 250);
        doc.rect(14, y - 5, 182, 7, 'F');
      }
      x = 14;
      const row = [idx + 1, r.nama, r.nis, r.hadir, r.sakit, r.izin, r.alpa, r.total];
      row.forEach((cell, i) => {
        doc.text(String(cell), x + 2, y);
        x += colWidths[i];
      });
      y += 7;
    });

    doc.save(`Rekap_${kelasName}_${startDate || 'all'}_${endDate || 'all'}.pdf`);
    toast.success('File PDF berhasil diunduh');
  };

  const columns = [
    { key: 'nama', label: 'Nama Siswa' },
    { key: 'nis', label: 'NIS' },
    { key: 'hadir', label: 'Hadir', render: (r) => <span className="text-green-600 font-medium">{r.hadir}</span> },
    { key: 'sakit', label: 'Sakit', render: (r) => <span className="text-yellow-600 font-medium">{r.sakit}</span> },
    { key: 'izin', label: 'Izin', render: (r) => <span className="text-blue-600 font-medium">{r.izin}</span> },
    { key: 'alpa', label: 'Alpa', render: (r) => <span className="text-red-600 font-medium">{r.alpa}</span> },
    { key: 'total', label: 'Total' },
  ];

  return (
    <div>
      <PageHeader
        title="Rekap Kehadiran"
        subtitle="Lihat dan ekspor data kehadiran siswa"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportExcel}>
              <Download className="w-4 h-4 mr-2" /> Excel (CSV)
            </Button>
            <Button variant="outline" onClick={exportPDF}>
              <FileText className="w-4 h-4 mr-2" /> PDF
            </Button>
          </div>
        }
      />

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Kelas</label>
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
              <label className="text-sm font-medium">Dari Tanggal</label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Sampai Tanggal</label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedKelas ? (
        <DataTable columns={columns} data={rekapData} emptyMessage="Belum ada data rekap untuk kelas ini" />
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Pilih kelas untuk melihat rekap kehadiran
          </CardContent>
        </Card>
      )}
    </div>
  );
}