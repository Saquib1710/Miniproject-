import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  Mail,
  Lock,
  User,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

/**
 * AuthPage — Login / Create Account page.
 * Entry point for the application with two tabs.
 */
export default function AuthPage() {
  const navigate = useNavigate();
  const { startLogin, signup } = useAuth();

  const [activeTab, setActiveTab] = useState("login"); // "login" | "signup"

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Signup form state
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirm, setSignupConfirm] = useState("");
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Shared state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  /** Handle login submission */
  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);

    if (!loginEmail || !loginPassword) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      await startLogin(loginEmail, loginPassword);
      navigate("/otp-verification");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /** Handle signup submission */
  const handleSignup = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!signupName || !signupEmail || !signupPassword || !signupConfirm) {
      setError("Please fill in all fields.");
      return;
    }

    if (signupPassword !== signupConfirm) {
      setError("Passwords do not match.");
      return;
    }

    if (signupPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      await signup(signupName, signupEmail, signupPassword);
      setSuccessMessage("Account created! Please login.");
      // Reset signup form and switch to login
      setSignupName("");
      setSignupEmail("");
      setSignupPassword("");
      setSignupConfirm("");
      setTimeout(() => {
        setActiveTab("login");
        setLoginEmail(signupEmail);
        setSuccessMessage(null);
      }, 2000);
    } catch (err) {
      setError(err.message || "Account creation failed.");
    } finally {
      setLoading(false);
    }
  };

  /** Switch tab and clear state */
  const switchTab = (tab) => {
    setActiveTab(tab);
    setError(null);
    setSuccessMessage(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] bg-grid flex items-center justify-center p-4">
      {/* Background decorations */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#00d4ff]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#7c3aed]/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00d4ff] to-[#0070f3]
                          flex items-center justify-center shadow-lg shadow-[#00d4ff]/20">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-heading)]">
              SecureAuth
            </h1>
            <p className="text-xs text-[#9ca3af]">Multi-Factor Authentication</p>
          </div>
        </div>

        {/* Card */}
        <div className="glass-card overflow-hidden">
          {/* Tab Switcher */}
          <div className="flex border-b border-[#1f2937]">
            {[
              { key: "login", label: "Login" },
              { key: "signup", label: "Create Account" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => switchTab(tab.key)}
                className={`flex-1 py-3.5 text-sm font-medium transition-all duration-200 relative
                           ${activeTab === tab.key
                             ? "text-[#00d4ff]"
                             : "text-[#6b7280] hover:text-[#9ca3af]"
                           }`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <motion.div
                    layoutId="auth-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00d4ff]"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* Success Message */}
            <AnimatePresence>
              {successMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-4 flex items-center gap-2 p-3 rounded-lg bg-[#10b981]/10 border border-[#10b981]/20"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#10b981] shrink-0" />
                  <p className="text-sm text-[#10b981]">{successMessage}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-4 flex items-center gap-2 p-3 rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/20"
                >
                  <AlertCircle className="w-4 h-4 text-[#ef4444] shrink-0" />
                  <p className="text-sm text-[#ef4444]">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {/* LOGIN TAB */}
              {activeTab === "login" && (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleLogin}
                  className="space-y-4"
                >
                  {/* Email */}
                  <div>
                    <label className="block text-xs font-medium text-[#9ca3af] mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#6b7280]" />
                      <input
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#0a0e1a] border border-[#374151]
                                   text-white placeholder:text-[#4b5563] text-sm
                                   focus:border-[#00d4ff] focus:outline-none
                                   focus:shadow-[0_0_0_3px_rgba(0,212,255,0.1)]
                                   transition-all duration-200"
                        id="login-email"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-medium text-[#9ca3af] mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#6b7280]" />
                      <input
                        type={showLoginPassword ? "text" : "password"}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-11 pr-11 py-3 rounded-xl bg-[#0a0e1a] border border-[#374151]
                                   text-white placeholder:text-[#4b5563] text-sm
                                   focus:border-[#00d4ff] focus:outline-none
                                   focus:shadow-[0_0_0_3px_rgba(0,212,255,0.1)]
                                   transition-all duration-200"
                        id="login-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#9ca3af]
                                   transition-colors"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-4.5 h-4.5" />
                        ) : (
                          <Eye className="w-4.5 h-4.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Login Button */}
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl
                              bg-gradient-to-r from-[#00d4ff] to-[#0070f3]
                              text-white font-medium text-sm
                              shadow-lg shadow-[#00d4ff]/20
                              disabled:opacity-50 disabled:cursor-not-allowed
                              hover:shadow-[#00d4ff]/30 transition-all"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Logging in...
                      </>
                    ) : (
                      <>
                        Login
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>

                  {/* Switch to signup */}
                  <p className="text-center text-sm text-[#6b7280]">
                    Don't have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchTab("signup")}
                      className="text-[#00d4ff] hover:text-[#00a3c7] font-medium transition-colors"
                    >
                      Create one
                    </button>
                  </p>
                </motion.form>
              )}

              {/* CREATE ACCOUNT TAB */}
              {activeTab === "signup" && (
                <motion.form
                  key="signup"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSignup}
                  className="space-y-4"
                >
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-medium text-[#9ca3af] mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#6b7280]" />
                      <input
                        type="text"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#0a0e1a] border border-[#374151]
                                   text-white placeholder:text-[#4b5563] text-sm
                                   focus:border-[#00d4ff] focus:outline-none
                                   focus:shadow-[0_0_0_3px_rgba(0,212,255,0.1)]
                                   transition-all duration-200"
                        id="signup-name"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-xs font-medium text-[#9ca3af] mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#6b7280]" />
                      <input
                        type="email"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#0a0e1a] border border-[#374151]
                                   text-white placeholder:text-[#4b5563] text-sm
                                   focus:border-[#00d4ff] focus:outline-none
                                   focus:shadow-[0_0_0_3px_rgba(0,212,255,0.1)]
                                   transition-all duration-200"
                        id="signup-email"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-medium text-[#9ca3af] mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#6b7280]" />
                      <input
                        type={showSignupPassword ? "text" : "password"}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="Min. 6 characters"
                        className="w-full pl-11 pr-11 py-3 rounded-xl bg-[#0a0e1a] border border-[#374151]
                                   text-white placeholder:text-[#4b5563] text-sm
                                   focus:border-[#00d4ff] focus:outline-none
                                   focus:shadow-[0_0_0_3px_rgba(0,212,255,0.1)]
                                   transition-all duration-200"
                        id="signup-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword(!showSignupPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#9ca3af]
                                   transition-colors"
                      >
                        {showSignupPassword ? (
                          <EyeOff className="w-4.5 h-4.5" />
                        ) : (
                          <Eye className="w-4.5 h-4.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-xs font-medium text-[#9ca3af] mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#6b7280]" />
                      <input
                        type={showSignupPassword ? "text" : "password"}
                        value={signupConfirm}
                        onChange={(e) => setSignupConfirm(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#0a0e1a] border border-[#374151]
                                   text-white placeholder:text-[#4b5563] text-sm
                                   focus:border-[#00d4ff] focus:outline-none
                                   focus:shadow-[0_0_0_3px_rgba(0,212,255,0.1)]
                                   transition-all duration-200"
                        id="signup-confirm"
                      />
                    </div>
                  </div>

                  {/* Signup Button */}
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl
                              bg-gradient-to-r from-[#00d4ff] to-[#0070f3]
                              text-white font-medium text-sm
                              shadow-lg shadow-[#00d4ff]/20
                              disabled:opacity-50 disabled:cursor-not-allowed
                              hover:shadow-[#00d4ff]/30 transition-all"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>

                  {/* Switch to login */}
                  <p className="text-center text-sm text-[#6b7280]">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchTab("login")}
                      className="text-[#00d4ff] hover:text-[#00a3c7] font-medium transition-colors"
                    >
                      Login
                    </button>
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-[#4b5563] mt-6">
          Protected by multi-factor authentication
        </p>
      </motion.div>
    </div>
  );
}
