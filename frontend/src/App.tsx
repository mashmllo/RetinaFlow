import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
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
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/patients/new" element={<CreatePatientPage />} />
          <Route path="/cases/new" element={<CreateCasePage />} />
          <Route path="/cases/:caseId/images" element={<UploadImagesPage />} />
          <Route path="/cases/:caseId/review" element={<ReviewCasePage />} />
          <Route path="/cases/:caseId/report" element={<ReportPage />} />
          <Route path="/audit-logs" element={<AuditLogPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
