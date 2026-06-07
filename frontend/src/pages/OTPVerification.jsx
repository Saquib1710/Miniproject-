import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Phone,
  Send,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Lock,
  ShieldCheck,
} from "lucide-react";
import StepIndicator from "../components/StepIndicator";
import OTPInput from "../components/OTPInput";
import { useOTP } from "../hooks/useOTP";
import { getBrowserDevice } from "../utils/deviceInfo";

/**
 * OTPVerification — Step 1 of the MFA flow.
 * Handles sending, entering, and verifying a 6-digit OTP.
 */
export default function OTPVerification() {
  const navigate = useNavigate();

  // Read pending user from sessionStorage (set during login)
  const pendingUser = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("pendingAuth"));
    } catch {
      return null;
    }
  })();

  // Redirect if no pending auth (user navigated here directly)
  useEffect(() => {
    if (!pendingUser) {
      navigate("/", { replace: true });
    }
  }, [pendingUser, navigate]);

  const {
    generatedOtp,
    otpSent,
    isVerified,
    isSending,
    error,
    attempts,
    maxAttempts,
    isLocked,
    lockTimer,
    timer,
    timerActive,
    handleSendOTP,
    verifyOTP,
    resendOTP,
    setError,
  } = useOTP();

  const [contactInput, setContactInput] = useState(pendingUser?.email || "");
  const [otpError, setOtpError] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastOtp, setToastOtp] = useState("");

  /** Send OTP and show demo toast */
  const handleSend = async () => {
    const otp = await handleSendOTP(contactInput);
    if (otp) {
      setToastOtp(otp);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 8000);
    }
  };

  /** Verify the entered OTP */
  const handleVerify = useCallback(
    (inputOtp) => {
      const result = verifyOTP(inputOtp);
      setOtpError(!result);
      if (result) {
        // OTP success — mark step complete and proceed
        sessionStorage.setItem("otpVerified", "true");
      } else {
        // Clear error state after shake animation
        setTimeout(() => setOtpError(false), 600);
      }
    },
    [verifyOTP]
  );

  /** Resend OTP */
  const handleResend = async () => {
    setOtpError(false);
    const otp = await resendOTP();
    if (otp) {
      setToastOtp(otp);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 8000);
    }
  };

  /** Proceed to fingerprint step */
  const handleProceed = () => {
    navigate("/fingerprint-verification");
  };

  /** Log a failed login attempt when user gets locked out */
  useEffect(() => {
    if (isLocked && pendingUser) {
      const failRecord = {
        name: pendingUser?.name || 'Unknown',
        email: pendingUser?.email || '-',
        dateTime: new Date().toISOString(),
        device: getBrowserDevice(),
        status: 'Failed'
      };
      const history = JSON.parse(localStorage.getItem("loginHistory") || "[]");
      // Only add if the most recent entry isn't already this failure (prevent double logging on re-renders)
      if (!history[0] || (Date.now() - new Date(history[0].dateTime).getTime()) > 5000) {
        history.unshift(failRecord);
        localStorage.setItem("loginHistory", JSON.stringify(history.slice(0, 20)));
      }
    }
  }, [isLocked, pendingUser]);

  // Timer display
  const timerMinutes = Math.floor(timer / 60);
  const timerSeconds = timer % 60;
  const timerDisplay = `${timerMinutes}:${timerSeconds.toString().padStart(2, "0")}`;

  // Timer progress percentage
  const timerProgress = (timer / 60) * 100;

  // Lock timer display
  const lockMinutes = Math.floor(lockTimer / 60);
  const lockSeconds = lockTimer % 60;
  const lockDisplay = `${lockMinutes}:${lockSeconds.toString().padStart(2, "0")}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto"
    >
      {/* Step Indicator */}
      <StepIndicator currentStep={1} completedSteps={isVerified ? [1] : []} />

      {/* Main Card */}
      <motion.div
        className="glass-card p-8 mt-4"
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00d4ff]/20 to-[#7c3aed]/20 
                          border border-[#00d4ff]/20 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8 text-[#00d4ff]" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            OTP Verification
          </h1>
          <p className="text-sm text-[#9ca3af]">
            Enter your email or phone to receive a one-time verification code
          </p>
        </div>

        {/* Lockout State */}
        <AnimatePresence>
          {isLocked && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-4 rounded-xl bg-[#ef4444]/10 border border-[#ef4444]/20"
            >
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-[#ef4444] shrink-0" />
                <div>
                  <p className="text-sm font-medium text-[#ef4444]">
                    Account Temporarily Locked
                  </p>
                  <p className="text-xs text-[#9ca3af] mt-1">
                    Too many failed attempts. Try again in{" "}
                    <span className="text-[#ef4444] font-mono font-bold">{lockDisplay}</span>
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success State */}
        <AnimatePresence>
          {isVerified && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              {/* Animated checkmark */}
              <div className="w-20 h-20 rounded-full bg-[#10b981]/15 border-2 border-[#10b981]
                              flex items-center justify-center mx-auto mb-4 glow-success">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, delay: 0.2 }}
                >
                  <CheckCircle2 className="w-10 h-10 text-[#10b981]" />
                </motion.div>
              </div>
              <h2 className="text-xl font-bold text-[#10b981] mb-2">
                OTP Verified Successfully!
              </h2>
              <p className="text-sm text-[#9ca3af] mb-6">
                Step 1 complete. Proceed to fingerprint authentication.
              </p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleProceed}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl
                           bg-gradient-to-r from-[#00d4ff] to-[#0070f3]
                           text-white font-medium text-sm
                           shadow-lg shadow-[#00d4ff]/20
                           hover:shadow-[#00d4ff]/30 transition-shadow"
              >
                Proceed to Fingerprint
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input & OTP Flow (hidden when verified) */}
        {!isVerified && (
          <>
            {/* Contact Input */}
            {!otpSent && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    {contactInput.includes("@") ? (
                      <Mail className="w-5 h-5 text-[#6b7280]" />
                    ) : (
                      <Phone className="w-5 h-5 text-[#6b7280]" />
                    )}
                  </div>
                  <input
                    type="text"
                    value={contactInput}
                    onChange={(e) => setContactInput(e.target.value)}
                    placeholder="Enter email or phone number"
                    disabled={isLocked}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl
                              bg-[#0a0e1a] border border-[#374151]
                              text-white placeholder:text-[#6b7280]
                              focus:border-[#00d4ff] focus:outline-none
                              focus:shadow-[0_0_0_3px_rgba(0,212,255,0.1)]
                              transition-all duration-200
                              disabled:opacity-50 disabled:cursor-not-allowed"
                    id="contact-input"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleSend}
                  disabled={isSending || isLocked || !contactInput}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl
                            bg-gradient-to-r from-[#00d4ff] to-[#0070f3]
                            text-white font-medium text-sm
                            shadow-lg shadow-[#00d4ff]/20
                            disabled:opacity-50 disabled:cursor-not-allowed
                            hover:shadow-[#00d4ff]/30 transition-all"
                >
                  {isSending ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send OTP
                    </>
                  )}
                </motion.button>
              </motion.div>
            )}

            {/* OTP Entry (shown after OTP is sent) */}
            {otpSent && !isLocked && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <p className="text-center text-sm text-[#9ca3af]">
                  Enter the 6-digit code sent to{" "}
                  <span className="text-[#00d4ff] font-medium">{contactInput}</span>
                </p>

                {/* OTP Input Boxes */}
                <OTPInput
                  length={6}
                  onComplete={handleVerify}
                  hasError={otpError}
                  disabled={isLocked}
                />

                {/* Timer */}
                <div className="flex flex-col items-center gap-3">
                  {/* Countdown Timer Ring */}
                  <div className="relative w-16 h-16">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 60 60">
                      <circle
                        cx="30" cy="30" r="26"
                        fill="none" stroke="#1f2937" strokeWidth="3"
                      />
                      <circle
                        cx="30" cy="30" r="26"
                        fill="none"
                        stroke={timer > 10 ? "#00d4ff" : "#ef4444"}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={163.36}
                        strokeDashoffset={163.36 - (timerProgress / 100) * 163.36}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span
                        className={`text-sm font-mono font-bold
                                   ${timer > 10 ? "text-[#00d4ff]" : "text-[#ef4444]"}`}
                      >
                        {timerDisplay}
                      </span>
                    </div>
                  </div>

                  {/* Resend Button */}
                  <button
                    onClick={handleResend}
                    disabled={timer > 0}
                    className={`text-sm font-medium transition-colors
                               ${timer > 0
                                 ? "text-[#6b7280] cursor-not-allowed"
                                 : "text-[#00d4ff] hover:text-[#00a3c7] cursor-pointer"
                               }`}
                  >
                    {timer > 0 ? "Resend OTP after timer expires" : "Resend OTP"}
                  </button>
                </div>

                {/* Attempts counter */}
                {attempts > 0 && !isLocked && (
                  <p className="text-center text-xs text-[#f59e0b]">
                    {maxAttempts - attempts} attempt(s) remaining
                  </p>
                )}
              </motion.div>
            )}

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-4 flex items-center gap-2 p-3 rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/20"
                >
                  <AlertCircle className="w-4 h-4 text-[#ef4444] shrink-0" />
                  <p className="text-sm text-[#ef4444]">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </motion.div>

      {/* Demo OTP Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
            className="fixed bottom-6 right-6 z-[100] glass-card p-4 glow-primary
                       flex items-center gap-3 max-w-sm"
          >
            <div className="w-10 h-10 rounded-lg bg-[#00d4ff]/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#00d4ff]" />
            </div>
            <div>
              <p className="text-xs text-[#9ca3af]">Demo OTP Code</p>
              <p className="text-xl font-mono font-bold text-[#00d4ff] tracking-[0.3em]">
                {toastOtp}
              </p>
            </div>
            <button
              onClick={() => setShowToast(false)}
              className="ml-2 text-[#6b7280] hover:text-white transition-colors"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
