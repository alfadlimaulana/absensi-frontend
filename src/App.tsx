import "./App.css";
import { Navigate, Route, Routes } from "react-router-dom";
import AttendancePage from "./pages/AttendancePage";
import AdminPage from "./pages/AdminPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import EmployeesPage from "./pages/EmployeesPage";
import LoginPage from "./pages/LoginPage";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* Any signed-in user */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<AttendancePage />} />
      </Route>

      {/* Admins only */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/employees" element={<EmployeesPage />} />
        <Route path="/admin/departments" element={<DepartmentsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
