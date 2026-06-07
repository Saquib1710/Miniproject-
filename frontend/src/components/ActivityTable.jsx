import { motion } from "framer-motion";
import StatusBadge from "./StatusBadge";
import { Monitor, Smartphone, Globe, Tablet } from "lucide-react";

/**
 * Get device icon based on the device string.
 */
function getDeviceIcon(device) {
  const lower = device.toLowerCase();
  if (lower.includes("iphone") || lower.includes("android")) return Smartphone;
  if (lower.includes("ipad") || lower.includes("tablet")) return Tablet;
  return Monitor;
}

/**
 * ActivityTable — Displays recent login activity in a styled table.
 * @param {Array} data — Array of login history objects
 */
export default function ActivityTable({ data = [] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="glass-card overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-[#1f2937]">
        <h3 className="text-sm font-medium text-[#9ca3af] uppercase tracking-wider">
          Recent Login Activity
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1f2937]">
              <th className="text-left px-6 py-3 text-xs font-medium text-[#6b7280] uppercase tracking-wider">
                Date/Time
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-[#6b7280] uppercase tracking-wider">
                Device
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-[#6b7280] uppercase tracking-wider">
                User
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-[#6b7280] uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: "center", color: "#9ca3af", padding: "40px 20px" }}>
                  No login history yet
                </td>
              </tr>
            ) : (
              data.map((entry, index) => {
                const DeviceIcon = getDeviceIcon(entry.device);
                return (
                  <motion.tr
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="border-b border-[#1f2937]/50 hover:bg-[#1f2937]/30 transition-colors"
                  >
                    <td className="px-6 py-3.5 text-[#d1d5db] whitespace-nowrap">
                      {new Date(entry.dateTime).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      })}
                    </td>
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <DeviceIcon className="w-4 h-4 text-[#6b7280]" />
                        <span className="text-[#d1d5db]">{entry.device}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <div>
                        <div className="font-medium text-[#d1d5db]">{entry.name}</div>
                        <div className="text-[12px] text-[#9ca3af]">{entry.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <span
                        style={{
                          background: entry.status === "Success" ? "#052e16" : "#450a0a",
                          color: entry.status === "Success" ? "#4ade80" : "#f87171",
                          padding: "3px 10px",
                          borderRadius: "999px",
                          fontSize: "12px",
                        }}
                      >
                        • {entry.status}
                      </span>
                    </td>
                  </motion.tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
