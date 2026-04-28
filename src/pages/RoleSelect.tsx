import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { BookOpen, ShieldCheck, GraduationCap, Eye, EyeOff } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

export default function RoleSelect() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);
  const [nip, setNip] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePengelolaLogin = () => {
    localStorage.setItem('absensi_role', 'pengelola');
    navigate('/admin');
  };

  const handleGuruLogin = async () => {
    if (!nip || !pin) {
      toast.error('Masukkan NIP dan PIN');
      return;
    }
    setLoading(true);
    const gurus = await base44.entities.Guru.filter({ nip });
    if (gurus.length === 0) {
      toast.error('NIP tidak ditemukan');
      setLoading(false);
      return;
    }
    const guru = gurus[0];
    if (guru.pin !== pin) {
      toast.error('PIN salah');
      setLoading(false);
      return;
    }
    localStorage.setItem('absensi_role', 'guru');
    localStorage.setItem('absensi_guru_id', guru.id);
    localStorage.setItem('absensi_guru_nama', guru.nama);
    navigate('/guru');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/25">
            <BookOpen className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Sistem Absensi</h1>
          <p className="text-muted-foreground mt-2">Manajemen kehadiran siswa sekolah</p>
        </div>

        <AnimatePresence mode="wait">
          {!selectedRole ? (
            <motion.div
              key="role-select"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <p className="text-center text-sm text-muted-foreground mb-4">Pilih peran Anda</p>
              <Card
                className="cursor-pointer hover:shadow-lg hover:border-primary/30 transition-all duration-300 group"
                onClick={() => setSelectedRole('pengelola')}
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <ShieldCheck className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Pengelola</h3>
                    <p className="text-sm text-muted-foreground">Kelola data kelas, guru, dan siswa</p>
                  </div>
                </CardContent>
              </Card>
              <Card
                className="cursor-pointer hover:shadow-lg hover:border-accent/30 transition-all duration-300 group"
                onClick={() => setSelectedRole('guru')}
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                    <GraduationCap className="w-7 h-7 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Guru</h3>
                    <p className="text-sm text-muted-foreground">Absensi dan rekap kehadiran siswa</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : selectedRole === 'pengelola' ? (
            <motion.div
              key="pengelola-login"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="text-center mb-2">
                    <ShieldCheck className="w-10 h-10 text-primary mx-auto mb-2" />
                    <h3 className="font-semibold">Login Pengelola</h3>
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    Pengelola menggunakan akun platform yang sudah login.
                  </p>
                  <Button className="w-full" onClick={handlePengelolaLogin}>
                    Masuk sebagai Pengelola
                  </Button>
                  <Button variant="ghost" className="w-full" onClick={() => setSelectedRole(null)}>
                    Kembali
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="guru-login"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="text-center mb-2">
                    <GraduationCap className="w-10 h-10 text-accent mx-auto mb-2" />
                    <h3 className="font-semibold">Login Guru</h3>
                  </div>
                  <div className="space-y-2">
                    <Label>NIP</Label>
                    <Input
                      placeholder="Masukkan NIP"
                      value={nip}
                      onChange={(e) => setNip(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>PIN</Label>
                    <div className="relative">
                      <Input
                        type={showPin ? 'text' : 'password'}
                        placeholder="Masukkan PIN"
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleGuruLogin()}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin(!showPin)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <Button className="w-full" onClick={handleGuruLogin} disabled={loading}>
                    {loading ? 'Memproses...' : 'Masuk'}
                  </Button>
                  <Button variant="ghost" className="w-full" onClick={() => setSelectedRole(null)}>
                    Kembali
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}