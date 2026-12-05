import "./App.css";
import { Navigate, Route, Routes } from "react-router-dom";
import AttendancePage from "./pages/AttendancePage";
import AdminPage from "./pages/AdminPage";
import EmployeesPage from "./pages/EmployeesPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<AttendancePage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/admin/employees" element={<EmployeesPage />} />
      <Route
        path="/login"
        element={<p className="p-8">Login page: next step</p>}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
