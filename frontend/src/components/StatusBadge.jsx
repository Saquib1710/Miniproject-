/**
 * StatusBadge — Reusable colored badge for displaying status indicators.
 *
 * @param {string} status — "success" | "failed" | "warning" | "info" | "active"
 * @param {string} label — Display text
 * @param {boolean} pulse — Whether to show a pulsing dot animation
 */
export default function StatusBadge({ status = "info", label, pulse = false }) {
  const styles = {
    success: {
      bg: "bg-[#10b981]/15",
      text: "text-[#10b981]",
      dot: "bg-[#10b981]",
    },
    failed: {
      bg: "bg-[#ef4444]/15",
      text: "text-[#ef4444]",
      dot: "bg-[#ef4444]",
    },
    warning: {
      bg: "bg-[#f59e0b]/15",
      text: "text-[#f59e0b]",
      dot: "bg-[#f59e0b]",
    },
    info: {
      bg: "bg-[#00d4ff]/15",
      text: "text-[#00d4ff]",
      dot: "bg-[#00d4ff]",
    },
    active: {
      bg: "bg-[#10b981]/15",
      text: "text-[#10b981]",
      dot: "bg-[#10b981]",
    },
  };

  const style = styles[status] || styles.info;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
                  ${style.bg} ${style.text}`}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${style.dot}`}
          />
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${style.dot}`}
          />
        </span>
      )}
      {!pulse && (
        <span className={`inline-flex w-1.5 h-1.5 rounded-full ${style.dot}`} />
      )}
      {label}
    </span>
  );
}
