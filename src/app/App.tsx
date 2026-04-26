import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuthStore } from '@/state/useAuthStore';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import CreateProjectPage from '@/pages/CreateProjectPage';
import BuilderPage from '@/pages/BuilderPage';
import BuilderHubPage from '@/pages/BuilderHubPage';
import ProjectsPage from '@/pages/ProjectsPage';
import TemplatesPage from '@/pages/TemplatesPage';
import SystemsLibraryPage from '@/pages/SystemsLibraryPage';
import AssetsPage from '@/pages/AssetsPage';
import SettingsPage from '@/pages/SettingsPage';
import UpdateNotifier from '@/components/UpdateNotifier';

function Protected({ children }: { children: JSX.Element }) {
  const isAuthed = useAuthStore((s) => s.isAuthed);
  if (!isAuthed) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<Protected><DashboardPage /></Protected>} />
        <Route path="/projects" element={<Protected><ProjectsPage /></Protected>} />
        <Route path="/new" element={<Protected><CreateProjectPage /></Protected>} />
        <Route path="/builder" element={<Protected><BuilderHubPage /></Protected>} />
        <Route path="/builder/:projectId" element={<Protected><BuilderPage /></Protected>} />
        <Route path="/templates" element={<Protected><TemplatesPage /></Protected>} />
        <Route path="/systems" element={<Protected><SystemsLibraryPage /></Protected>} />
        <Route path="/assets" element={<Protected><AssetsPage /></Protected>} />
        <Route path="/settings" element={<Protected><SettingsPage /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <UpdateNotifier />
    </>
  );
}
