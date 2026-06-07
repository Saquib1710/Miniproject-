import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import OTPVerification from "./pages/OTPVerification";
import FingerprintVerification from "./pages/FingerprintVerification";
import FaceRecognition from "./pages/FaceRecognition";

/**
 * PageWrapper — Adds fade+slide page transitions via Framer Motion.
 */
function PageWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

/**
 * ProtectedRoute — Only accessible when user is fully authenticated.
 */
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
}

/**
 * MFAStepRoute — For pages during MFA flow (user is NOT fully logged in yet).
 * Requires pendingAuth in sessionStorage. Sidebar is NOT shown during MFA.
 */
function MFAStepRoute({ children }) {
  const pending = sessionStorage.getItem("pendingAuth");
  if (!pending) {
    return <Navigate to="/" replace />;
  }
  return children;
}

/**
 * AppLayout — Sidebar + main content area for authenticated pages.
 */
function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-[#0a0e1a] bg-grid">
      <Sidebar />
      <main className="flex-1 ml-[72px] lg:ml-[260px] transition-all duration-300">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

/**
 * MFALayout — Centered layout WITHOUT sidebar, used during MFA verification steps.
 */
function MFALayout({ children }) {
  return (
    <div className="min-h-screen bg-[#0a0e1a] bg-grid">
      <main className="max-w-7xl mx-auto p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}

/**
 * App — Root application component with MFA-gated routing.
 *
 * Flow: Login (/) → OTP → Fingerprint → Face → Dashboard
 *
 * During MFA steps, user is NOT fully logged in (only pendingAuth in sessionStorage).
 * After all 3 MFA steps, completeLogin() promotes to authUser in localStorage.
 */
export default function App() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public: Login / Create Account */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthPage />
            )
          }
        />

        {/* MFA Step 1: OTP Verification */}
        <Route
          path="/otp-verification"
          element={
            <MFAStepRoute>
              <MFALayout>
                <PageWrapper>
                  <OTPVerification />
                </PageWrapper>
              </MFALayout>
            </MFAStepRoute>
          }
        />

        {/* MFA Step 2: Fingerprint Verification */}
        <Route
          path="/fingerprint-verification"
          element={
            <MFAStepRoute>
              <MFALayout>
                <PageWrapper>
                  <FingerprintVerification />
                </PageWrapper>
              </MFALayout>
            </MFAStepRoute>
          }
        />

        {/* MFA Step 3: Face Recognition */}
        <Route
          path="/face-recognition"
          element={
            <MFAStepRoute>
              <MFALayout>
                <PageWrapper>
                  <FaceRecognition />
                </PageWrapper>
              </MFALayout>
            </MFAStepRoute>
          }
        />

        {/* Protected: Dashboard (only after full MFA) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AppLayout>
                <PageWrapper>
                  <Dashboard />
                </PageWrapper>
              </AppLayout>
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
