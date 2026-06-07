import { useState, useCallback, useEffect } from "react";

/**
 * useWebAuthn — Custom hook for WebAuthn fingerprint authentication.
 * Handles device compatibility checks, credential registration, and verification.
 */
export function useWebAuthn() {
  const [isSupported, setIsSupported] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | scanning | success | error
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState(null);
  const [credentialId, setCredentialId] = useState(null);

  // Check WebAuthn support on mount
  useEffect(() => {
    checkSupport();
  }, []);

  /** Check if the device/browser supports WebAuthn */
  const checkSupport = useCallback(async () => {
    setIsChecking(true);
    try {
      const available =
        window.PublicKeyCredential !== undefined &&
        typeof window.PublicKeyCredential === "function";

      if (available) {
        // Also check if platform authenticator (fingerprint/face) is available
        const platformAuth = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        setIsSupported(platformAuth);
        if (!platformAuth) {
          setStatusMessage("Platform authenticator not available. You may use a security key instead.");
        }
      } else {
        setIsSupported(false);
        setStatusMessage("WebAuthn is not supported in this browser.");
      }
    } catch (err) {
      setIsSupported(false);
      setStatusMessage("Could not check biometric support.");
    } finally {
      setIsChecking(false);
    }
  }, []);

  /** Register a new biometric credential */
  const registerCredential = useCallback(async () => {
    setError(null);
    setStatus("scanning");
    setStatusMessage("Place your finger on the sensor...");

    try {
      // Generate a random challenge and user ID for the WebAuthn ceremony
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);
      const userId = new Uint8Array(16);
      crypto.getRandomValues(userId);

      const publicKeyOptions = {
        challenge,
        rp: {
          name: "SecureAuth MFA",
          id: window.location.hostname,
        },
        user: {
          id: userId,
          name: "arjun@example.com",
          displayName: "Arjun Sharma",
        },
        pubKeyCredParams: [
          { alg: -7, type: "public-key" },   // ES256
          { alg: -257, type: "public-key" },  // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
        },
        timeout: 60000,
        attestation: "none",
      };

      const credential = await navigator.credentials.create({
        publicKey: publicKeyOptions,
      });

      if (credential) {
        setCredentialId(credential.id);
        setIsRegistered(true);
        setStatus("success");
        setStatusMessage("Fingerprint registered successfully!");
        return true;
      }
    } catch (err) {
      setStatus("error");
      if (err.name === "NotAllowedError") {
        setError("Authentication was cancelled or timed out.");
        setStatusMessage("Registration cancelled.");
      } else if (err.name === "SecurityError") {
        setError("WebAuthn requires HTTPS or localhost. Please use a secure connection.");
        setStatusMessage("Security error — HTTPS required.");
      } else {
        setError(err.message || "Registration failed. Please try again.");
        setStatusMessage("Registration failed.");
      }
      return false;
    }
  }, []);

  /** Authenticate with a previously registered credential */
  const authenticateCredential = useCallback(async () => {
    setError(null);
    setStatus("scanning");
    setStatusMessage("Scanning fingerprint...");

    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const publicKeyOptions = {
        challenge,
        timeout: 60000,
        userVerification: "required",
        rpId: window.location.hostname,
      };

      // If we have a stored credential ID, include it as an allowed credential
      if (credentialId) {
        // Convert string ID back to ArrayBuffer
        const idBuffer = Uint8Array.from(atob(credentialId.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
        publicKeyOptions.allowCredentials = [
          { id: idBuffer, type: "public-key", transports: ["internal"] },
        ];
      }

      const assertion = await navigator.credentials.get({
        publicKey: publicKeyOptions,
      });

      if (assertion) {
        setIsVerified(true);
        setStatus("success");
        setStatusMessage("Fingerprint verified successfully!");
        return true;
      }
    } catch (err) {
      setStatus("error");
      if (err.name === "NotAllowedError") {
        setError("Authentication was cancelled or timed out.");
        setStatusMessage("Verification cancelled.");
      } else if (err.name === "SecurityError") {
        setError("WebAuthn requires HTTPS or localhost.");
        setStatusMessage("Security error — HTTPS required.");
      } else {
        setError(err.message || "Verification failed.");
        setStatusMessage("Verification failed.");
      }
      return false;
    }
  }, [credentialId]);

  /** Reset state */
  const resetWebAuthn = useCallback(() => {
    setStatus("idle");
    setStatusMessage("");
    setError(null);
    setIsVerified(false);
  }, []);

  return {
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
  };
}
