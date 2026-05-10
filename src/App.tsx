import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { NotificationProvider } from "./components/common/NotificationProvider";
import Navbar from "./components/layout/Navbar";
import HeroPage from "./components/Home/HeroPage";
import ExpertList from "./components/Experts/ExpertList";
import ExpertDetail from "./components/Experts/ExpertDetail";
import MyBookings from "./components/Bookings/MyBookings";
import Login from "./components/auth/Login";
import Register from "./components/auth/Signup";
import { authService } from "./services/authservice";

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return authService.isAuthenticated() ? (
    <>{children}</>
  ) : (
    <Navigate to="/login" />
  );
};

function App() {
  return (
    <NotificationProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#363636",
                color: "#fff",
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: "#10b981",
                  secondary: "#fff",
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: "#ef4444",
                  secondary: "#fff",
                },
              },
            }}
          />
          <Routes>
            <Route path="/" element={<HeroPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/experts" element={<ExpertList />} />
            <Route path="/expert/:id" element={<ExpertDetail />} />
            <Route
              path="/my-bookings"
              element={
                <PrivateRoute>
                  <MyBookings />
                </PrivateRoute>
              }
            />
          </Routes>
        </div>
      </Router>
    </NotificationProvider>
  );
}

export default App;
