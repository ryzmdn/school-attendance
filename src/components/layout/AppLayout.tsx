import React from 'react';
import { Outlet, useNavigate } from 'react-router';
import Sidebar from './Sidebar';

export default function AppLayout({ role }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('absensi_role');
    localStorage.removeItem('absensi_guru_id');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar role={role} onLogout={handleLogout} />
      <main className="ml-64 p-8">
        <Outlet />
      </main>
    </div>
  );
}