import { Toaster } from "@/components/ui/sonner";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClientInstance } from "@/lib/query-client";
import { BrowserRouter as Router, Route, Routes } from "react-router";
import PageNotFound from "./lib/PageNotFound";
import { AuthProvider, useAuth } from "@/lib/AuthContext";
import UserNotRegisteredError from "@/components/UserNotRegisteredError";
import RoleSelect from "@/pages/RoleSelect";
import AppLayout from "@/components/layout/AppLayout";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import ManageKelas from "@/pages/admin/ManageKelas";
import ManageGuru from "@/pages/admin/ManageGuru";
import ManageSiswa from "@/pages/admin/ManageSiswa";
import RekapAdmin from "@/pages/admin/RekapAdmin";
import GuruDashboard from "@/pages/guru/GuruDashboard";
import AbsensiForm from "@/pages/guru/AbsensiForm";
import RekapGuru from "@/pages/guru/RekapGuru";

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } =
    useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === "user_not_registered") {
      return <UserNotRegisteredError />;
    } else if (authError.type === "auth_required") {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // old
  return (
    <Routes>
      <Route path="/" element={<RoleSelect />} />
      <Route element={<AppLayout role="pengelola" />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/kelas" element={<ManageKelas />} />
        <Route path="/admin/guru" element={<ManageGuru />} />
        <Route path="/admin/siswa" element={<ManageSiswa />} />
        <Route path="/admin/rekap" element={<RekapAdmin />} />
      </Route>
      <Route element={<AppLayout role="guru" />}>
        <Route path="/guru" element={<GuruDashboard />} />
        <Route path="/guru/absensi" element={<AbsensiForm />} />
        <Route path="/guru/rekap" element={<RekapGuru />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;
