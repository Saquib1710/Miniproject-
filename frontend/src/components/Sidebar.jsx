import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  KeyRound,
  Fingerprint,
  ScanFace,
  LogOut,
  Shield,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

/**
 * Navigation items for the sidebar.
 */
const navItems = [
  { path: "/dashboard",                 label: "Dashboard",       icon: LayoutDashboard },
  { path: "/otp-verification",          label: "OTP Verify",      icon: KeyRound },
  { path: "/fingerprint-verification",  label: "Fingerprint",     icon: Fingerprint },
  { path: "/face-recognition",          label: "Face ID",         icon: ScanFace },
];

/**
 * Sidebar — Persistent navigation sidebar with user profile and logout.
 */
export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const userName = user?.name || "User";
  const userAvatar = user?.avatar || "U";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed left-0 top-0 h-screen z-50 flex flex-col
                 bg-[#0d1117] border-r border-[#1f2937]"
    >
      {/* Logo / Brand */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-[#1f2937] shrink-0">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#00d4ff] to-[#0070f3] 
                        flex items-center justify-center shrink-0">
          <Shield className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-lg font-bold font-[family-name:var(--font-heading)] tracking-tight text-white whitespace-nowrap"
          >
            SecureAuth
          </motion.span>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
               transition-all duration-200 group relative
               ${isActive
                 ? "bg-[#00d4ff]/10 text-[#00d4ff]"
                 : "text-[#9ca3af] hover:bg-[#1f2937] hover:text-white"
               }`
            }
          >
            {({ isActive }) => (
              <>
                {/* Active indicator bar */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-indicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full bg-[#00d4ff]"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="whitespace-nowrap"
                  >
                    {label}
                  </motion.span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Profile */}
      <div className="border-t border-[#1f2937] p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-[#1f2937] transition-colors">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00d4ff] to-[#7c3aed]
                            flex items-center justify-center text-sm font-bold text-white shrink-0">
              {userAvatar}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{userName}</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00d4ff] to-[#7c3aed]
                            flex items-center justify-center text-sm font-bold text-white">
              {userAvatar}
            </div>
          </div>
        )}

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 mt-1 rounded-xl
                     text-sm text-[#9ca3af] hover:text-[#ef4444] hover:bg-[#ef4444]/10
                     transition-all duration-200"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full
                   bg-[#1f2937] border border-[#374151] 
                   flex items-center justify-center
                   text-[#9ca3af] hover:text-white hover:bg-[#374151]
                   transition-colors z-10"
      >
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>
    </motion.aside>
  );
}
