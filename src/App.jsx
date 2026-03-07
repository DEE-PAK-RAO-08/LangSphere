import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Signup from './pages/Signup';
import Login from './pages/Login';
import UnifiedDashboard from './pages/UnifiedDashboard';
import HandwritingTutor from './pages/HandwritingTutor';
import WritingCanvas from './pages/WritingCanvas';
import VoiceTutor from './pages/VoiceTutor';
import Lessons from './pages/Lessons';
import LessonDetail from './pages/LessonDetail';
import CulturalStories from './pages/CulturalStories';
import StoryDetail from './pages/StoryDetail';
import Games from './pages/Games';
import EpicStore from './pages/EpicStore';
import TopBar from './components/TopBar';

// Protected Route Component
const ProtectedRoute = ({ children, mode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (mode && user.mode !== mode) {
    return <Navigate to={user.mode === 'student' ? '/dashboard' : '/parent-dashboard'} />;
  }

  return (
    <>
      <TopBar />
      {children}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen forest-bg">
          <Routes>
            {/* Public Routes */}
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />

            {/* Student Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <UnifiedDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/handwriting/:language?"
              element={
                <ProtectedRoute mode="student">
                  <HandwritingTutor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/writing-canvas/:language?"
              element={
                <ProtectedRoute mode="student">
                  <WritingCanvas />
                </ProtectedRoute>
              }
            />
            <Route
              path="/voice-tutor/:language?"
              element={
                <ProtectedRoute mode="student">
                  <VoiceTutor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/lessons/:language"
              element={
                <ProtectedRoute mode="student">
                  <Lessons />
                </ProtectedRoute>
              }
            />
            <Route
              path="/lesson/:id"
              element={
                <ProtectedRoute mode="student">
                  <LessonDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/stories/:language"
              element={
                <ProtectedRoute mode="student">
                  <CulturalStories />
                </ProtectedRoute>
              }
            />
            <Route
              path="/story/:id"
              element={
                <ProtectedRoute mode="student">
                  <StoryDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/games/:language?"
              element={
                <ProtectedRoute mode="student">
                  <Games />
                </ProtectedRoute>
              }
            />
            <Route
              path="/store"
              element={
                <ProtectedRoute mode="student">
                  <EpicStore />
                </ProtectedRoute>
              }
            />

            {/* Parent Routes */}
            <Route
              path="/parent-dashboard"
              element={<Navigate to="/dashboard" />}
            />

            {/* Default Route */}
            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
