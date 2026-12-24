import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { DocsLayout } from './components/DocsLayout';
import { HomePage } from './pages/HomePage';
import { ProjectOverviewPage } from './pages/ProjectOverviewPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { RolesPage } from './pages/RolesPage';
import { ModulesPage } from './pages/ModulesPage';
import { ModuleDetailPage } from './pages/ModuleDetailPage';
import { WorkflowsPage } from './pages/WorkflowsPage';
import { DatabasePage } from './pages/DatabasePage';
import { ApiPage } from './pages/ApiPage';
import { UiScreensPage } from './pages/UiScreensPage';
import { TestingPage } from './pages/TestingPage';
import { DeploymentPage } from './pages/DeploymentPage';
import { EnhancementsPage } from './pages/EnhancementsPage';
import { LibraryPage } from './pages/LibraryPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<DocsLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/overview" element={<ProjectOverviewPage />} />
              <Route path="/architecture" element={<ArchitecturePage />} />
              <Route path="/roles" element={<RolesPage />} />
              <Route path="/modules" element={<ModulesPage />} />
              <Route path="/modules/:slug" element={<ModuleDetailPage />} />
              <Route path="/workflows" element={<WorkflowsPage />} />
              <Route path="/database" element={<DatabasePage />} />
              <Route path="/api" element={<ApiPage />} />
              <Route path="/ui-screens" element={<UiScreensPage />} />
              <Route path="/testing" element={<TestingPage />} />
              <Route path="/deployment" element={<DeploymentPage />} />
              <Route path="/enhancements" element={<EnhancementsPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </MotionConfig>
  );
}
