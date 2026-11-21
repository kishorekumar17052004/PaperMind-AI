import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProtectedRoute } from './components/common/ProtectedRoute.jsx';
import { Navbar } from './components/layout/Navbar.jsx';

// Pages
import { LandingPage } from './features/landing/LandingPage.jsx';
import { LoginPage } from './features/auth/LoginPage.jsx';
import { RegisterPage } from './features/auth/RegisterPage.jsx';
import { DashboardPage } from './features/dashboard/DashboardPage.jsx';
import { LibraryPage } from './features/documents/LibraryPage.jsx';
import { ResearchWorkspace } from './features/chat/ResearchWorkspace.jsx';
import { ConversationHistoryPage } from './features/chat/ConversationHistoryPage.jsx';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-background text-textColor">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/library"
                element={
                  <ProtectedRoute>
                    <LibraryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/workspace/:documentId"
                element={
                  <ProtectedRoute>
                    <ResearchWorkspace />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <ConversationHistoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/history/:conversationId"
                element={
                  <ProtectedRoute>
                    <ConversationHistoryPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
