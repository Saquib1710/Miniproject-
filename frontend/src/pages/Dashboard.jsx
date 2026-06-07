import { motion } from "framer-motion";
import {
  Shield,
  Activity,
  AlertTriangle,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Bell,
  TrendingUp,
  Lock,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import SecurityScoreCard from "../components/SecurityScoreCard";
import ActivityTable from "../components/ActivityTable";
import StatusBadge from "../components/StatusBadge";
import {
  mockNotifications,
  mockSessions,
} from "../utils/mockData";

/**
 * Dashboard — Main landing page showing security overview, stats, and activity.
 */
export default function Dashboard() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(mockNotifications);

  const userName = user?.name || "User";
  const userAvatar = user?.avatar || "U";

  // Read real login history from localStorage
  const loginHistory = (() => {
    try {
      return JSON.parse(localStorage.getItem("loginHistory") || "[]");
    } catch {
      return [];
    }
  })();

  // Compute real stats from login history
  const totalLogins = loginHistory.filter((e) => e.status === "Success").length;
  const failedAttempts = loginHistory.filter((e) => e.status === "Failed").length;
  
  const lastSuccessLogin = loginHistory.find(e => e.status === 'Success');
  const lastLogin = lastSuccessLogin 
    ? new Date(lastSuccessLogin.dateTime).toLocaleString('en-IN', {
        day: '2-digit', 
        month: 'short', 
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: true
      })
    : 'First login';

  const activeSessions = user ? 1 : 0;

  // MFA status (in production, this would come from user settings)
  const mfaStatus = { otp: true, fingerprint: true, face: true };

  // Time-based greeting
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Container animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <motion.div
        variants={itemVariants}
        className="glass-card p-6 relative overflow-hidden"
      >
        {/* Background gradient decoration */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-[#00d4ff]/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-[#7c3aed]/10 to-transparent rounded-full translate-y-1/2 -translate-x-1/4" />

        <div className="relative flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00d4ff] to-[#7c3aed]
                          flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-[#00d4ff]/20">
            {userAvatar}
          </div>
          <div>
            <p className="text-[#9ca3af] text-sm">{greeting},</p>
            <h1 className="text-2xl font-bold text-white">
              {userName}
            </h1>
            <p className="text-sm text-[#9ca3af] mt-0.5">
              Your account is fully secured with multi-factor authentication.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Security Status + MFA Methods */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-[#00d4ff]" />
          <h2 className="text-sm font-medium text-[#9ca3af] uppercase tracking-wider">
            MFA Status
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "OTP Verification", enabled: mfaStatus.otp, icon: Lock },
            { label: "Fingerprint Auth", enabled: mfaStatus.fingerprint, icon: Shield },
            { label: "Face Recognition", enabled: mfaStatus.face, icon: Users },
          ].map(({ label, enabled, icon: Icon }) => (
            <div
              key={label}
              className={`flex items-center gap-3 p-4 rounded-xl border transition-all
                         ${enabled
                           ? "bg-[#10b981]/5 border-[#10b981]/20"
                           : "bg-[#1f2937]/50 border-[#374151]"
                         }`}
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center
                           ${enabled ? "bg-[#10b981]/15" : "bg-[#374151]"}`}
              >
                <Icon className={`w-5 h-5 ${enabled ? "text-[#10b981]" : "text-[#6b7280]"}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-white">{label}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {enabled ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#10b981]" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-[#6b7280]" />
                  )}
                  <span className={`text-xs ${enabled ? "text-[#10b981]" : "text-[#6b7280]"}`}>
                    {enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Logins",
            value: totalLogins,
            icon: TrendingUp,
            color: "#00d4ff",
            bg: "from-[#00d4ff]/10 to-[#00d4ff]/5",
          },
          {
            label: "Failed Attempts",
            value: failedAttempts,
            icon: AlertTriangle,
            color: "#ef4444",
            bg: "from-[#ef4444]/10 to-[#ef4444]/5",
          },
          {
            label: "Active Sessions",
            value: activeSessions,
            icon: Activity,
            color: "#10b981",
            bg: "from-[#10b981]/10 to-[#10b981]/5",
          },
          {
            label: "Last Login",
            value: lastLogin,
            icon: Clock,
            color: "#f59e0b",
            bg: "from-[#f59e0b]/10 to-[#f59e0b]/5",
            isText: true,
          },
        ].map(({ label, value, icon: Icon, color, bg, isText }, index) => (
          <motion.div
            key={label}
            variants={itemVariants}
            transition={{ delay: 0.2 + index * 0.05 }}
            className="glass-card p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#9ca3af] uppercase tracking-wider">
                {label}
              </span>
              <div
                className={`w-9 h-9 rounded-lg bg-gradient-to-br ${bg} flex items-center justify-center`}
              >
                <Icon className="w-4.5 h-4.5" style={{ color }} />
              </div>
            </div>
            <p
              className={`font-bold text-white ${isText ? "text-lg" : "text-3xl"}`}
            >
              {value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid: Activity Table + Score + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Table (spans 2 columns) */}
        <div className="lg:col-span-2">
          <ActivityTable data={loginHistory.slice(0, 5)} />
        </div>

        {/* Right Column: Score + Notifications */}
        <div className="space-y-6">
          {/* Security Score */}
          <SecurityScoreCard mfaStatus={mfaStatus} />

          {/* Notifications Panel */}
          <motion.div
            variants={itemVariants}
            className="glass-card overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#1f2937] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#00d4ff]" />
                <h3 className="text-sm font-medium text-[#9ca3af] uppercase tracking-wider">
                  Alerts
                </h3>
              </div>
              {notifications.filter((n) => !n.read).length > 0 && (
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full
                               bg-[#ef4444] text-[10px] font-bold text-white">
                  {notifications.filter((n) => !n.read).length}
                </span>
              )}
            </div>

            <div className="divide-y divide-[#1f2937]/50 max-h-64 overflow-y-auto">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`px-4 py-3 flex items-start gap-3 group hover:bg-[#1f2937]/30 transition-colors
                             ${!notif.read ? "bg-[#1f2937]/20" : ""}`}
                >
                  <div className="mt-0.5 shrink-0">
                    {notif.type === "warning" && (
                      <AlertTriangle className="w-4 h-4 text-[#f59e0b]" />
                    )}
                    {notif.type === "info" && (
                      <Bell className="w-4 h-4 text-[#00d4ff]" />
                    )}
                    {notif.type === "success" && (
                      <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#d1d5db] leading-relaxed">
                      {notif.message}
                    </p>
                    <p className="text-[10px] text-[#6b7280] mt-1">{notif.time}</p>
                  </div>
                  <button
                    onClick={() => dismissNotification(notif.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                  >
                    <X className="w-3.5 h-3.5 text-[#6b7280] hover:text-white" />
                  </button>
                </div>
              ))}
              {notifications.length === 0 && (
                <div className="px-4 py-6 text-center text-xs text-[#6b7280]">
                  No alerts
                </div>
              )}
            </div>
          </motion.div>

          {/* Active Sessions */}
          <motion.div variants={itemVariants} className="glass-card p-5">
            <h3 className="text-sm font-medium text-[#9ca3af] uppercase tracking-wider mb-3">
              Active Sessions
            </h3>
            <div className="space-y-3">
              {mockSessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-[#0a0e1a]/50 border border-[#1f2937]/50"
                >
                  <div>
                    <p className="text-sm text-white">{session.device}</p>
                    <p className="text-xs text-[#6b7280]">
                      {session.location} · {session.ip}
                    </p>
                  </div>
                  <StatusBadge
                    status={session.active ? "active" : "info"}
                    label={session.active ? "Active" : session.lastActive}
                    pulse={session.active}
                  />
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
