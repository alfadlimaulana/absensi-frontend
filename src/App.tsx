import "./App.css";
import { Navigate, Route, Routes } from "react-router-dom";
import AttendancePage from "./pages/AttendancePage";

function App() {
  return (
    <Routes>
      {/* TODO: wrap in a <ProtectedRoute> once the login page exists */}
      <Route path="/" element={<AttendancePage />} />
      <Route
        path="/login"
        element={<p className="p-8">Login page: next step</p>}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
