import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { PublicLayout } from './layouts/PublicLayout';
import { WorkspaceLayout } from './layouts/WorkspaceLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { AboutPage } from './pages/portfolio/AboutPage';
import { ContactPage } from './pages/portfolio/ContactPage';
import { DesignPreviewPage } from './pages/portfolio/DesignPreviewPage';
import { EducationPage } from './pages/portfolio/EducationPage';
import { HomePage } from './pages/portfolio/HomePage';
import { ProjectsPage } from './pages/portfolio/ProjectsPage';
import { StorageTestPage } from './pages/portfolio/StorageTestPage';
import { AssignmentsPage } from './pages/workspace/AssignmentsPage';
import { LibraryPage } from './pages/workspace/LibraryPage';
import { NotesPage } from './pages/workspace/NotesPage';
import { OutlinesPage } from './pages/workspace/OutlinesPage';
import { ResourcesPage } from './pages/workspace/ResourcesPage';
import { SettingsPage } from './pages/workspace/SettingsPage';
import { SubjectsPage } from './pages/workspace/SubjectsPage';
import { WorkspaceDashboardPage } from './pages/workspace/WorkspaceDashboardPage';

/**
 * Root router configuration for public portfolio, login, and academic workspace.
 */
export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/education" element={<EducationPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/design-system" element={<DesignPreviewPage />} />
              <Route path="/storage-test" element={<StorageTestPage />} />
            </Route>

            <Route path="/login" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/workspace" element={<WorkspaceLayout />}>
                <Route index element={<WorkspaceDashboardPage />} />
                <Route path="subjects" element={<SubjectsPage />} />
                <Route path="outlines" element={<OutlinesPage />} />
                <Route path="library" element={<LibraryPage />} />
                <Route path="notes" element={<NotesPage />} />
                <Route path="assignments" element={<AssignmentsPage />} />
                <Route path="resources" element={<ResourcesPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/workspace" replace />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
