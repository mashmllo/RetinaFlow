import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { RoleRoute } from "./auth/RoleRoute";
import { AppLayout } from "./components/AppLayout";
import { AuditLogPage } from "./pages/AuditLogPage";
import { CreateCasePage } from "./pages/CreateCasePage";
import { CreatePatientPage } from "./pages/CreatePatientPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { ReportPage } from "./pages/ReportPage";
import { ReviewCasePage } from "./pages/ReviewCasePage";
import { UploadImagesPage } from "./pages/UploadImagesPage";
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route
                path="/patients/new"
                element={
                  <RoleRoute allowedRoles={["ADMIN", "CLINIC_STAFF"]}>
                    <CreatePatientPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/cases/new"
                element={
                  <RoleRoute allowedRoles={["ADMIN", "CLINIC_STAFF"]}>
                    <CreateCasePage />
                  </RoleRoute>
                }
              />
              <Route path="/cases/:caseId/images" element={<UploadImagesPage />} />
              <Route path="/cases/:caseId/review" element={<ReviewCasePage />} />
              <Route path="/cases/:caseId/report" element={<ReportPage />} />
              <Route path="/audit-logs" element={<AuditLogPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
