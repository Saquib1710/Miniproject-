import { createContext, useContext, useState, useCallback } from "react";
import { getBrowserDevice } from "../utils/deviceInfo";

/**
 * AuthContext — Manages the full MFA login flow:
 *   Login → pendingAuth (sessionStorage) → OTP → Fingerprint → Face → authUser (localStorage)
 */
const AuthContext = createContext(null);

/** Generate initials from a full name */
function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function AuthProvider({ children }) {
  // Fully authenticated user (survives page refresh)
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("authUser");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const isAuthenticated = !!user;

  /**
   * Step 1: Validate credentials and start MFA flow.
   * Does NOT fully log in — stores pendingAuth in sessionStorage.
   */
  const startLogin = useCallback(async (email, password) => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (!email || !password) {
      throw new Error("Email and password are required.");
    }

    // Check for a registered user
    let name;
    try {
      const registered = JSON.parse(localStorage.getItem("registeredUser"));
      if (registered && registered.email === email) {
        if (registered.password !== password) {
          throw new Error("Incorrect password. Please try again.");
        }
        name = registered.name;
      } else {
        // No registered user — derive name from email for demo
        const emailName = email.split("@")[0];
        name = emailName
          .split(/[._-]/)
          .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
          .join(" ");
      }
    } catch (err) {
      if (err.message.includes("Incorrect password")) throw err;
      const emailName = email.split("@")[0];
      name = emailName
        .split(/[._-]/)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(" ");
    }

    const pendingUser = {
      name,
      email,
      avatar: getInitials(name),
    };

    // Save to sessionStorage — NOT fully logged in yet
    sessionStorage.setItem("pendingAuth", JSON.stringify(pendingUser));

    return pendingUser;
  }, []);

  /** Create a new account (saves to localStorage for later login) */
  const signup = useCallback(async (fullName, email, password) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (!fullName || !email || !password) {
      throw new Error("All fields are required.");
    }

    localStorage.setItem(
      "registeredUser",
      JSON.stringify({ name: fullName, email, password })
    );

    return { success: true, message: "Account created successfully!" };
  }, []);

  /**
   * Final step: Complete login after ALL 3 MFA steps pass.
   * Moves pendingAuth → authUser and logs the login record.
   */
  const completeLogin = useCallback(() => {
    const raw = sessionStorage.getItem("pendingAuth");
    if (!raw) throw new Error("No pending authentication found.");

    const pendingUser = JSON.parse(raw);

    // Build login record
    const loginRecord = {
      name: pendingUser.name,
      email: pendingUser.email,
      dateTime: new Date().toISOString(),
      device: getBrowserDevice(),
      status: "Success",
    };

    // Save to login history (keep last 20 records)
    const history = JSON.parse(localStorage.getItem("loginHistory") || "[]");
    history.unshift(loginRecord);
    localStorage.setItem("loginHistory", JSON.stringify(history.slice(0, 20)));

    // Now officially log in
    localStorage.setItem("authUser", JSON.stringify(pendingUser));
    setUser(pendingUser);

    // Clear MFA session data
    sessionStorage.removeItem("pendingAuth");
    sessionStorage.removeItem("otpVerified");
    sessionStorage.removeItem("fingerprintVerified");
  }, []);

  /** Log out — clear everything */
  const logout = useCallback(() => {
    localStorage.removeItem("authUser");
    sessionStorage.clear();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        startLogin,
        signup,
        completeLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Hook to access auth context */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
