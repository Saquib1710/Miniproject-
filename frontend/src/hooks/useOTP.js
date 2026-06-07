import { useState, useCallback, useRef, useEffect } from "react";
import { sendOTP as mockSendOTP, validateContact } from "../utils/mockData";

/**
 * useOTP — Custom hook for OTP verification flow.
 * Manages OTP generation, verification, countdown timer, and lockout logic.
 */
export function useOTP() {
  const [contact, setContact] = useState("");
  const [contactType, setContactType] = useState(null);
  const [generatedOtp, setGeneratedOtp] = useState(null);
  const [otpSent, setOtpSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);
  const [timer, setTimer] = useState(60);
  const [timerActive, setTimerActive] = useState(false);

  const timerRef = useRef(null);
  const lockTimerRef = useRef(null);
  const MAX_ATTEMPTS = 3;
  const LOCK_DURATION = 120; // 2 minutes lockout

  // Countdown timer for OTP expiry
  useEffect(() => {
    if (timerActive && timer > 0) {
      timerRef.current = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setTimerActive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [timerActive, timer]);

  // Lockout countdown timer
  useEffect(() => {
    if (isLocked && lockTimer > 0) {
      lockTimerRef.current = setInterval(() => {
        setLockTimer((prev) => {
          if (prev <= 1) {
            clearInterval(lockTimerRef.current);
            setIsLocked(false);
            setAttempts(0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(lockTimerRef.current);
  }, [isLocked, lockTimer]);

  /** Validate and send OTP to the given contact */
  const handleSendOTP = useCallback(async (contactInput) => {
    setError(null);

    if (isLocked) {
      setError("Account is temporarily locked. Please wait.");
      return null;
    }

    const validation = validateContact(contactInput);
    if (!validation.valid) {
      setError("Please enter a valid email address or phone number.");
      return null;
    }

    setIsSending(true);
    setContactType(validation.type);
    setContact(contactInput);

    try {
      const otp = await mockSendOTP(contactInput);
      setGeneratedOtp(otp);
      setOtpSent(true);
      setTimer(60);
      setTimerActive(true);
      setIsSending(false);
      return otp;
    } catch (err) {
      setError("Failed to send OTP. Please try again.");
      setIsSending(false);
      return null;
    }
  }, [isLocked]);

  /** Verify the entered OTP against the generated one */
  const verifyOTP = useCallback((inputOtp) => {
    setError(null);

    if (isLocked) {
      setError("Account is temporarily locked. Please wait.");
      return false;
    }

    if (!generatedOtp) {
      setError("Please send an OTP first.");
      return false;
    }

    if (timer === 0) {
      setError("OTP has expired. Please request a new one.");
      return false;
    }

    if (inputOtp === generatedOtp) {
      setIsVerified(true);
      setTimerActive(false);
      clearInterval(timerRef.current);
      return true;
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);

      if (newAttempts >= MAX_ATTEMPTS) {
        setIsLocked(true);
        setLockTimer(LOCK_DURATION);
        setTimerActive(false);
        clearInterval(timerRef.current);
        setError(`Too many failed attempts. Account locked for ${LOCK_DURATION} seconds.`);
      } else {
        setError(`Invalid OTP. ${MAX_ATTEMPTS - newAttempts} attempt(s) remaining.`);
      }
      return false;
    }
  }, [generatedOtp, timer, attempts, isLocked]);

  /** Resend OTP (only when timer has expired) */
  const resendOTP = useCallback(async () => {
    if (timer > 0 || isLocked) return null;
    setGeneratedOtp(null);
    setOtpSent(false);
    return handleSendOTP(contact);
  }, [timer, isLocked, contact, handleSendOTP]);

  /** Reset the entire OTP flow */
  const resetOTP = useCallback(() => {
    setContact("");
    setContactType(null);
    setGeneratedOtp(null);
    setOtpSent(false);
    setIsVerified(false);
    setIsSending(false);
    setError(null);
    setAttempts(0);
    setTimer(60);
    setTimerActive(false);
    clearInterval(timerRef.current);
  }, []);

  return {
    contact,
    contactType,
    generatedOtp,
    otpSent,
    isVerified,
    isSending,
    error,
    attempts,
    maxAttempts: MAX_ATTEMPTS,
    isLocked,
    lockTimer,
    timer,
    timerActive,
    handleSendOTP,
    verifyOTP,
    resendOTP,
    resetOTP,
    setError,
  };
}
