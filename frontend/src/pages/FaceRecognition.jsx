import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ScanFace,
  Camera,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  ShieldOff,
  Eye,
  UserCheck,
} from "lucide-react";
import StepIndicator from "../components/StepIndicator";
import { useFaceAPI } from "../hooks/useFaceAPI";
import { useAuth } from "../context/AuthContext";

/**
 * FaceRecognition — Step 3 of the MFA flow.
 * Uses face-api.js for webcam-based face detection, registration, and verification.
 */
export default function FaceRecognition() {
  const navigate = useNavigate();
  const { completeLogin } = useAuth();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const {
    isModelLoaded,
    isLoadingModel,
    isDetecting,
    faceDetected,
    isRegistered,
    isVerified,
    matchScore,
    status,
    statusMessage,
    error,
    cameraError,
    loadModels,
    startCamera,
    startDetection,
    stopDetection,
    registerFace,
    verifyFace,
    cleanup,
    setError,
  } = useFaceAPI();

  const [cameraActive, setCameraActive] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Guard: redirect if fingerprint step was not completed
  useEffect(() => {
    if (sessionStorage.getItem("fingerprintVerified") !== "true") {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  /** Initialize: load models, start camera, begin detection */
  const initializeCamera = async () => {
    const modelsLoaded = await loadModels();
    if (modelsLoaded) {
      const camStarted = await startCamera(videoRef);
      if (camStarted) {
        setCameraActive(true);
        // Small delay to let video stream stabilize
        setTimeout(() => {
          startDetection(videoRef, canvasRef);
        }, 500);
      }
    }
  };

  /** Handle face registration */
  const handleRegister = async () => {
    const result = await registerFace(videoRef);
    if (result) {
      // Brief pause before allowing verification
    }
  };

  /** Handle face verification — final MFA step */
  const handleVerify = async () => {
    const result = await verifyFace(videoRef);
    if (result) {
      // All 3 MFA steps complete — officially log in
      try {
        completeLogin();
      } catch (err) {
        console.error("Complete login error:", err);
      }
      setShowToast(true);
      setTimeout(() => {
        cleanup();
        navigate("/dashboard");
      }, 3000);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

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
        currentStep={3}
        completedSteps={isVerified ? [1, 2, 3] : [1, 2]}
      />

      {/* Main Card */}
      <motion.div
        className="glass-card p-8 mt-4"
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00d4ff]/20 to-[#7c3aed]/20 
                          border border-[#00d4ff]/20 flex items-center justify-center mx-auto mb-4">
            <ScanFace className="w-8 h-8 text-[#00d4ff]" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Face Recognition
          </h1>
          <p className="text-sm text-[#9ca3af]">
            Verify your identity using facial recognition
          </p>
        </div>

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
            <h2 className="text-xl font-bold text-[#10b981] mb-1">
              Identity Verified!
            </h2>
            {matchScore && (
              <p className="text-sm text-[#10b981] font-mono mb-2">
                Confidence: {matchScore}%
              </p>
            )}
            <p className="text-sm text-[#9ca3af] mb-6">
              All 3 MFA steps complete. Redirecting to dashboard...
            </p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { cleanup(); try { completeLogin(); } catch(e) {} navigate("/dashboard"); }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl
                         bg-gradient-to-r from-[#10b981] to-[#059669]
                         text-white font-medium text-sm
                         shadow-lg shadow-[#10b981]/20
                         hover:shadow-[#10b981]/30 transition-shadow"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}

        {/* Camera & Detection UI */}
        {!isVerified && (
          <div className="space-y-6">
            {/* Camera View */}
            <div className="relative rounded-2xl overflow-hidden bg-[#0a0e1a] border border-[#1f2937]
                            aspect-video max-w-lg mx-auto">
              {/* Video Element */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${cameraActive ? "block" : "hidden"}`}
              />

              {/* Canvas overlay for face detection drawings */}
              <canvas
                ref={canvasRef}
                className={`absolute top-0 left-0 w-full h-full ${cameraActive ? "block" : "hidden"}`}
              />

              {/* Scanning line overlay */}
              {isDetecting && cameraActive && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                  <div className="face-scan-line absolute left-0 right-0 h-0.5 
                                  bg-gradient-to-r from-transparent via-[#00d4ff] to-transparent
                                  shadow-[0_0_10px_rgba(0,212,255,0.5)]" />
                </div>
              )}

              {/* Corner frame overlays */}
              {cameraActive && (
                <div className="absolute inset-4 pointer-events-none">
                  {/* Top-left */}
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#00d4ff] rounded-tl-lg" />
                  {/* Top-right */}
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#00d4ff] rounded-tr-lg" />
                  {/* Bottom-left */}
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#00d4ff] rounded-bl-lg" />
                  {/* Bottom-right */}
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#00d4ff] rounded-br-lg" />
                </div>
              )}

              {/* Face detection indicator */}
              {cameraActive && isDetecting && (
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75
                                     ${faceDetected ? "bg-[#10b981]" : "bg-[#f59e0b]"}`} />
                    <span className={`relative inline-flex rounded-full h-2.5 w-2.5
                                     ${faceDetected ? "bg-[#10b981]" : "bg-[#f59e0b]"}`} />
                  </span>
                  <span className={`text-xs font-medium
                                   ${faceDetected ? "text-[#10b981]" : "text-[#f59e0b]"}`}>
                    {faceDetected ? "Face Detected" : "No Face"}
                  </span>
                </div>
              )}

              {/* Placeholder when camera is not active */}
              {!cameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                  {isLoadingModel ? (
                    <>
                      <Loader2 className="w-12 h-12 text-[#00d4ff] animate-spin mb-4" />
                      <p className="text-sm text-[#9ca3af]">{statusMessage}</p>
                    </>
                  ) : cameraError ? (
                    <>
                      <ShieldOff className="w-12 h-12 text-[#ef4444] mb-4" />
                      <p className="text-sm text-[#ef4444] mb-2">Camera Access Error</p>
                      <p className="text-xs text-[#6b7280]">{cameraError}</p>
                    </>
                  ) : (
                    <>
                      <Camera className="w-12 h-12 text-[#6b7280] mb-4" />
                      <p className="text-sm text-[#9ca3af]">
                        Click the button below to start the camera
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Status Message */}
            <AnimatePresence mode="wait">
              <motion.div
                key={statusMessage}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="flex items-center justify-center gap-2"
              >
                {status === "detecting" && (
                  <Eye className="w-4 h-4 text-[#00d4ff]" />
                )}
                {status === "registered" && (
                  <UserCheck className="w-4 h-4 text-[#10b981]" />
                )}
                {status === "no-match" && (
                  <XCircle className="w-4 h-4 text-[#ef4444]" />
                )}
                <p
                  className={`text-sm font-medium text-center
                             ${status === "verified" || status === "registered"
                               ? "text-[#10b981]"
                               : status === "error" || status === "no-match"
                                 ? "text-[#ef4444]"
                                 : status === "detecting"
                                   ? "text-[#00d4ff]"
                                   : "text-[#9ca3af]"
                             }`}
                >
                  {statusMessage || "Ready for face recognition"}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              {!cameraActive && !cameraError && (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={initializeCamera}
                  disabled={isLoadingModel}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl
                            bg-gradient-to-r from-[#00d4ff] to-[#0070f3]
                            text-white font-medium text-sm
                            shadow-lg shadow-[#00d4ff]/20
                            disabled:opacity-50 disabled:cursor-not-allowed
                            hover:shadow-[#00d4ff]/30 transition-all"
                >
                  {isLoadingModel ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading Models...
                    </>
                  ) : (
                    <>
                      <Camera className="w-4 h-4" />
                      Start Camera
                    </>
                  )}
                </motion.button>
              )}

              {cameraActive && !isRegistered && (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleRegister}
                  disabled={!faceDetected}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl
                            bg-gradient-to-r from-[#00d4ff] to-[#0070f3]
                            text-white font-medium text-sm
                            shadow-lg shadow-[#00d4ff]/20
                            disabled:opacity-50 disabled:cursor-not-allowed
                            hover:shadow-[#00d4ff]/30 transition-all"
                >
                  <ScanFace className="w-4 h-4" />
                  Register Face
                </motion.button>
              )}

              {cameraActive && isRegistered && (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleVerify}
                  disabled={!faceDetected}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl
                            bg-gradient-to-r from-[#10b981] to-[#059669]
                            text-white font-medium text-sm
                            shadow-lg shadow-[#10b981]/20
                            disabled:opacity-50 disabled:cursor-not-allowed
                            hover:shadow-[#10b981]/30 transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Verify Face
                </motion.button>
              )}

              {cameraError && (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={initializeCamera}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl
                            border border-[#374151] text-[#9ca3af]
                            hover:bg-[#1f2937] hover:text-white transition-all"
                >
                  Retry Camera Access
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

            {/* Privacy Notice */}
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#00d4ff]/5 border border-[#00d4ff]/10">
              <ShieldCheck className="w-4 h-4 text-[#00d4ff] shrink-0 mt-0.5" />
              <p className="text-xs text-[#9ca3af] leading-relaxed">
                <span className="text-[#00d4ff] font-medium">Privacy Notice:</span>{" "}
                Your face data is processed locally on your device and is never uploaded 
                to any server. All biometric data remains in your browser session.
              </p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Success Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
            className="fixed bottom-6 right-6 z-[100] glass-card p-4 glow-success
                       flex items-center gap-3 max-w-sm"
          >
            <div className="w-10 h-10 rounded-lg bg-[#10b981]/15 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-[#10b981]" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#10b981]">
                Authentication Complete!
              </p>
              <p className="text-xs text-[#9ca3af]">
                All 3 MFA steps verified. Redirecting...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
