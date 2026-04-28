import React from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { AdminOverview, AdminCourses, AdminCourseDetail } from './components/AdminDashboard.jsx';
import { StudentDashboard } from './components/StudentDashboard.jsx';
import { StudentResults } from './components/StudentResults.jsx';
import { Login } from './components/Login.jsx';
import { Register } from './components/Register.jsx';
import { VerifyEmail } from './components/VerifyEmail.jsx';
import { ForgotPassword } from './components/ForgotPassword.jsx';
import { ResetPassword } from './components/ResetPassword.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';

import { AppShell } from './components/AppShell.jsx';
import { AdminShell } from './components/AdminShell.jsx';
import { StudentShell } from './components/StudentShell.jsx';
import { AdminResponses } from './components/admin/AdminResponses.jsx';
import { AdminUsers } from './components/admin/AdminUsers.jsx';
import { AdminSettings } from './components/admin/AdminSettings.jsx';
import { StudentHome } from './components/student/StudentHome.jsx';
import { StudentSubmissions } from './components/student/StudentSubmissions.jsx';
import { StudentProfile } from './components/student/StudentProfile.jsx';

function Home() {
  return (
    <div className="card landing-card">
      <h1>Welcome to the Student Feedback Portal</h1>
      <p className="muted">
        Collect and analyze student feedback for courses, instructors, and institutional services.
      </p>
      <div className="role-grid">
        <div className="role-card">
          <h2>Admin</h2>
          <p>Create feedback forms, manage courses, and analyze responses.</p>
          <Link to="/register/admin" className="btn primary">
            Register as Admin
          </Link>
        </div>
        <div className="role-card">
          <h2>Student</h2>
          <p>Share feedback on your courses and view aggregated results.</p>
          <div className="role-actions">
            <Link to="/register/student" className="btn primary">
              Register as Student
            </Link>
            <Link to="/login" className="btn ghost">
              Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register/student" element={<Register />} />
        <Route path="/register/admin" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="courses/:courseId" element={<AdminCourseDetail />} />
          <Route path="responses" element={<AdminResponses />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route
          path="/student"
          element={
            <ProtectedRoute requiredRole="student">
              <StudentShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentHome />} />
          <Route path="feedback" element={<StudentDashboard />} />
          <Route path="results" element={<StudentResults />} />
          <Route path="submissions" element={<StudentSubmissions />} />
          <Route path="profile" element={<StudentProfile />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
