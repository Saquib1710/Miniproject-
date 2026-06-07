import { useEffect, useState } from "react";
import { motion } from "framer-motion";

/**
 * SecurityScoreCard — Circular progress meter showing the user's security score.
 * Score is calculated based on enabled MFA methods.
 *
 * @param {object} mfaStatus — { otp: boolean, fingerprint: boolean, face: boolean }
 */
export default function SecurityScoreCard({ mfaStatus = {} }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  // Calculate score: each MFA method adds points
  const baseScore = 10; // baseline
  const otpScore = mfaStatus.otp ? 30 : 0;
  const fingerprintScore = mfaStatus.fingerprint ? 30 : 0;
  const faceScore = mfaStatus.face ? 30 : 0;
  const totalScore = baseScore + otpScore + fingerprintScore + faceScore;

  // Animated count-up
  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const increment = totalScore / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= totalScore) {
        setAnimatedScore(totalScore);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [totalScore]);

  // SVG circle properties
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (totalScore / 100) * circumference;

  // Color based on score
  const getScoreColor = () => {
    if (totalScore >= 80) return "#10b981";
    if (totalScore >= 50) return "#f59e0b";
    return "#ef4444";
  };

  const getScoreLabel = () => {
    if (totalScore >= 80) return "Excellent";
    if (totalScore >= 50) return "Good";
    return "Needs Improvement";
  };

  const color = getScoreColor();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass-card p-6 flex flex-col items-center"
    >
      <h3 className="text-sm font-medium text-[#9ca3af] mb-4 uppercase tracking-wider">
        Security Score
      </h3>

      {/* Circular Progress Ring */}
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          {/* Background circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#1f2937"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <motion.circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ filter: `drop-shadow(0 0 6px ${color}40)` }}
          />
        </svg>

        {/* Score text in the center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color }}>
            {animatedScore}
          </span>
          <span className="text-xs text-[#9ca3af]">/ 100</span>
        </div>
      </div>

      {/* Score label */}
      <p className="mt-3 text-sm font-medium" style={{ color }}>
        {getScoreLabel()}
      </p>

      {/* MFA method breakdown */}
      <div className="mt-4 w-full space-y-2">
        {[
          { label: "OTP Verification", enabled: mfaStatus.otp, points: 30 },
          { label: "Fingerprint", enabled: mfaStatus.fingerprint, points: 30 },
          { label: "Face Recognition", enabled: mfaStatus.face, points: 30 },
        ].map(({ label, enabled, points }) => (
          <div key={label} className="flex items-center justify-between text-xs">
            <span className={enabled ? "text-[#f9fafb]" : "text-[#6b7280]"}>
              {enabled ? "✅" : "⬜"} {label}
            </span>
            <span className={enabled ? "text-[#10b981]" : "text-[#6b7280]"}>
              +{enabled ? points : 0}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
