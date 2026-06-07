import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Fingerprint,
  CheckCircle2,
  XCircle,
  ArrowRight,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Info,
} from "lucide-react";
import StepIndicator from "../components/StepIndicator";
import { useWebAuthn } from "../hooks/useWebAuthn";

/**
 * FingerprintVerification — Step 2 of the MFA flow.
 * Handles biometric fingerprint registration and authentication via WebAuthn.
 */
export default function FingerprintVerification() {
  const navigate = useNavigate();
  const {
    isSupported,
    isChecking,
    isRegistered,
    isVerified,
    status,
    statusMessage,
    error,
    registerCredential,
    authenticateCredential,
    resetWebAuthn,
  } = useWebAuthn();

  const [showSkipConfirm, setShowSkipConfirm] = useState(false);

  // Guard: redirect if OTP step was not completed
  useEffect(() => {
    if (sessionStorage.getItem("otpVerified") !== "true") {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  /** Proceed to face recognition */
  const handleProceed = () => {
    sessionStorage.setItem("fingerprintVerified", "true");
    navigate("/face-recognition");
  };

  /** Skip this step (still counts as passing for demo) */
  const handleSkip = () => {
    sessionStorage.setItem("fingerprintVerified", "true");
    navigate("/face-recognition");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto"
    >
      {/* Step Indicator */}
      <StepIndicator
        currentStep={2}
        completedSteps={isVerified ? [1, 2] : [1]}
      />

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
            <Fingerprint className="w-8 h-8 text-[#00d4ff]" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Fingerprint Authentication
          </h1>
          <p className="text-sm text-[#9ca3af]">
            Use your device's biometric sensor to verify your identity
          </p>
        </div>

        {/* Loading State */}
        {isChecking && (
          <div className="flex flex-col items-center py-12">
            <Loader2 className="w-8 h-8 text-[#00d4ff] animate-spin mb-3" />
            <p className="text-sm text-[#9ca3af]">Checking device compatibility...</p>
          </div>
        )}

        {/* Unsupported Device */}
        {!isChecking && !isSupported && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="p-5 rounded-xl bg-[#f59e0b]/10 border border-[#f59e0b]/20">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#f59e0b] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-[#f59e0b]">
                    Biometric Authentication Not Available
                  </p>
                  <p className="text-xs text-[#9ca3af] mt-1 leading-relaxed">
                    Your device does not support fingerprint authentication, or it requires 
                    a secure context (HTTPS/localhost). Please use a compatible device or skip this step.
                  </p>
                  {statusMessage && (
                    <p className="text-xs text-[#6b7280] mt-2">{statusMessage}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleSkip}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl
                          bg-gradient-to-r from-[#00d4ff] to-[#0070f3]
                          text-white font-medium text-sm
                          shadow-lg shadow-[#00d4ff]/20"
              >
                Skip to Face Recognition
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Supported Device — Main Flow */}
        {!isChecking && isSupported && !isVerified && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            {/* Fingerprint Visual */}
            <div className="flex justify-center">
              <div className="relative">
                {/* Outer pulse rings */}
                {status === "scanning" && (
                  <>
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-[#00d4ff]/30"
                      animate={{ scale: [1, 1.5, 1.5], opacity: [0.5, 0, 0] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                    />
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-[#00d4ff]/20"
                      animate={{ scale: [1, 1.8, 1.8], opacity: [0.3, 0, 0] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.3 }}
                    />
                  </>
                )}

                {/* Main fingerprint circle */}
                <motion.div
                  animate={
                    status === "scanning"
                      ? { scale: [1, 1.05, 1] }
                      : {}
                  }
                  transition={
                    status === "scanning"
                      ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
                      : {}
                  }
                  className={`w-36 h-36 rounded-full flex items-center justify-center
                             border-2 transition-all duration-500
                             ${status === "scanning"
                               ? "bg-[#00d4ff]/10 border-[#00d4ff] shadow-[0_0_40px_rgba(0,212,255,0.2)]"
                               : status === "success"
                                 ? "bg-[#10b981]/10 border-[#10b981] shadow-[0_0_40px_rgba(16,185,129,0.2)]"
                                 : status === "error"
                                   ? "bg-[#ef4444]/10 border-[#ef4444] shadow-[0_0_40px_rgba(239,68,68,0.2)]"
                                   : "bg-[#1f2937]/50 border-[#374151]"
                             }`}
                >
                  {status === "scanning" ? (
                    <Loader2 className="w-16 h-16 text-[#00d4ff] animate-spin" />
                  ) : status === "success" ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <CheckCircle2 className="w-16 h-16 text-[#10b981]" />
                    </motion.div>
                  ) : status === "error" ? (
                    <XCircle className="w-16 h-16 text-[#ef4444]" />
                  ) : (
                    <Fingerprint className="w-16 h-16 text-[#6b7280]" />
                  )}
                </motion.div>

                {/* Scan line overlay */}
                {status === "scanning" && (
                  <div className="absolute inset-0 rounded-full overflow-hidden">
                    <div className="scan-line absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#00d4ff] to-transparent" />
                  </div>
                )}
              </div>
            </div>

            {/* Status Message */}
            <AnimatePresence mode="wait">
              <motion.p
                key={statusMessage || status}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`text-center text-sm font-medium
                           ${status === "success"
                             ? "text-[#10b981]"
                             : status === "error"
                               ? "text-[#ef4444]"
                               : status === "scanning"
                                 ? "text-[#00d4ff]"
                                 : "text-[#9ca3af]"
                           }`}
              >
                {statusMessage || "Ready to scan your fingerprint"}
              </motion.p>
            </AnimatePresence>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              {!isRegistered && (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={registerCredential}
                  disabled={status === "scanning"}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl
                            bg-gradient-to-r from-[#00d4ff] to-[#0070f3]
                            text-white font-medium text-sm
                            shadow-lg shadow-[#00d4ff]/20
                            disabled:opacity-50 disabled:cursor-not-allowed
                            hover:shadow-[#00d4ff]/30 transition-all"
                >
                  <Fingerprint className="w-4 h-4" />
                  Register Fingerprint
                </motion.button>
              )}

              {isRegistered && (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={authenticateCredential}
                  disabled={status === "scanning"}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl
                            bg-gradient-to-r from-[#10b981] to-[#059669]
                            text-white font-medium text-sm
                            shadow-lg shadow-[#10b981]/20
                            disabled:opacity-50 disabled:cursor-not-allowed
                            hover:shadow-[#10b981]/30 transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Authenticate with Fingerprint
                </motion.button>
              )}

              {status === "error" && (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={resetWebAuthn}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl
                            border border-[#374151] text-[#9ca3af]
                            hover:bg-[#1f2937] hover:text-white transition-all"
                >
                  Try Again
                </motion.button>
              )}
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 p-3 rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/20"
                >
                  <AlertTriangle className="w-4 h-4 text-[#ef4444] shrink-0" />
                  <p className="text-sm text-[#ef4444]">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Skip option */}
            <div className="text-center">
              <button
                onClick={() => setShowSkipConfirm(true)}
                className="text-xs text-[#6b7280] hover:text-[#9ca3af] transition-colors"
              >
                Skip this step →
              </button>
            </div>

            {/* Skip confirmation */}
            <AnimatePresence>
              {showSkipConfirm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-4 rounded-xl bg-[#f59e0b]/5 border border-[#f59e0b]/20"
                >
                  <div className="flex items-start gap-3">
                    <Info className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-[#f59e0b]">
                        Skipping reduces your security score.
                      </p>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={handleSkip}
                          className="px-4 py-1.5 rounded-lg bg-[#f59e0b]/15 text-[#f59e0b] text-xs font-medium
                                     hover:bg-[#f59e0b]/25 transition-colors"
                        >
                          Skip Anyway
                        </button>
                        <button
                          onClick={() => setShowSkipConfirm(false)}
                          className="px-4 py-1.5 rounded-lg text-[#9ca3af] text-xs font-medium
                                     hover:text-white transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Verified Success State */}
        {isVerified && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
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
              Fingerprint Verified!
            </h2>
            <p className="text-sm text-[#9ca3af] mb-6">
              Step 2 complete. Proceed to face recognition.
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
              Proceed to Face Recognition
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
