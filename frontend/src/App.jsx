import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./layouts/AppShell.jsx";
import HomePage from "./pages/HomePage.jsx";
import LibraryDetailPage from "./pages/LibraryDetailPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import OwnerDashboardPage from "./pages/OwnerDashboardPage.jsx";
import BookingsPage from "./pages/BookingsPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import AdminCheckinsPage from "./pages/AdminCheckinsPage.jsx";
import AdminLiveSeatsPage from "./pages/AdminLiveSeatsPage.jsx";
import AdminScanPage from "./pages/AdminScanPage.jsx";
import { useAuth } from "./context/AuthContext.jsx";

const ProtectedRoute = ({ children, roles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/libraries/:id" element={<LibraryDetailPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={["owner", "admin"]}>
              <OwnerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute roles={["college_admin", "public_admin", "admin"]}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/checkins"
          element={
            <ProtectedRoute roles={["college_admin", "public_admin", "admin"]}>
              <AdminCheckinsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/live-seats"
          element={
            <ProtectedRoute roles={["college_admin", "public_admin", "admin"]}>
              <AdminLiveSeatsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/scan"
          element={
            <ProtectedRoute roles={["college_admin", "public_admin", "admin"]}>
              <AdminScanPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <BookingsPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AppShell>
  );
}
