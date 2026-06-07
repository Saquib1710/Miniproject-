import { useRef, useState, useEffect } from "react";

/**
 * OTPInput — 6-digit OTP input with individual boxes.
 * Supports auto-advance, backspace navigation, paste, and focus glow animation.
 *
 * @param {number} length — Number of OTP digits (default 6)
 * @param {function} onComplete — Called with the full OTP string when all digits entered
 * @param {boolean} hasError — If true, shows error state (red + shake)
 * @param {boolean} disabled — Disables all inputs
 */
export default function OTPInput({ length = 6, onComplete, hasError = false, disabled = false }) {
  const [otp, setOtp] = useState(Array(length).fill(""));
  const inputRefs = useRef([]);
  const [shakeKey, setShakeKey] = useState(0);

  // Trigger shake animation on error
  useEffect(() => {
    if (hasError) {
      setShakeKey((prev) => prev + 1);
    }
  }, [hasError]);

  const handleChange = (index, value) => {
    if (disabled) return;

    // Only allow digits
    const digit = value.replace(/\D/g, "").slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    // Auto-advance to next input
    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Check if OTP is complete
    const fullOtp = newOtp.join("");
    if (fullOtp.length === length && !newOtp.includes("")) {
      onComplete?.(fullOtp);
    }
  };

  const handleKeyDown = (index, e) => {
    if (disabled) return;

    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        // Move to previous input on backspace if current is empty
        inputRefs.current[index - 1]?.focus();
        const newOtp = [...otp];
        newOtp[index - 1] = "";
        setOtp(newOtp);
      } else {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    if (disabled) return;
    e.preventDefault();

    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (pastedData) {
      const newOtp = [...otp];
      pastedData.split("").forEach((digit, i) => {
        newOtp[i] = digit;
      });
      setOtp(newOtp);

      // Focus the next empty input or the last input
      const nextEmpty = newOtp.findIndex((d) => !d);
      const focusIndex = nextEmpty === -1 ? length - 1 : nextEmpty;
      inputRefs.current[focusIndex]?.focus();

      // Check completion
      const fullOtp = newOtp.join("");
      if (fullOtp.length === length && !newOtp.includes("")) {
        onComplete?.(fullOtp);
      }
    }
  };

  const handleFocus = (index) => {
    inputRefs.current[index]?.select();
  };

  // Reset OTP when error clears (external reset)
  const resetOTP = () => {
    setOtp(Array(length).fill(""));
    inputRefs.current[0]?.focus();
  };

  return (
    <div
      key={shakeKey}
      className={`flex gap-3 justify-center ${hasError ? "animate-shake" : ""}`}
    >
      {otp.map((digit, index) => (
        <input
          key={index}
          ref={(el) => (inputRefs.current[index] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={() => handleFocus(index)}
          disabled={disabled}
          autoComplete="one-time-code"
          className={`w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold rounded-xl
                     border-2 bg-[#0a0e1a] outline-none transition-all duration-300
                     ${disabled
                       ? "border-[#374151] text-[#6b7280] cursor-not-allowed opacity-50"
                       : hasError
                         ? "border-[#ef4444] text-[#ef4444] focus:border-[#ef4444] focus:shadow-[0_0_15px_rgba(239,68,68,0.3)]"
                         : digit
                           ? "border-[#00d4ff] text-white shadow-[0_0_10px_rgba(0,212,255,0.2)]"
                           : "border-[#374151] text-white focus:border-[#00d4ff] focus:shadow-[0_0_15px_rgba(0,212,255,0.3)]"
                     }`}
          aria-label={`OTP digit ${index + 1}`}
          id={`otp-input-${index}`}
        />
      ))}
    </div>
  );
}
