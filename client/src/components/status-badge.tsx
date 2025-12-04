interface StatusBadgeProps {
  status: string;
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const colorMap: Record<string, string> = {
    pending: "bg-[#FACC15] text-[#111827]",
    requested: "bg-[#FACC15] text-[#111827]",
    tentative: "bg-[#FACC15] text-[#111827]",
    accepted: "bg-[#3B82F6] text-white",
    confirmed: "bg-[#3B82F6] text-white",
    in_service: "bg-[#8B5CF6] text-white",
    in_progress: "bg-[#8B5CF6] text-white",
    completed: "bg-[#10B981] text-white",
    cancelled: "bg-red-600 text-white",
    canceled: "bg-red-600 text-white",
    rejected: "bg-red-600 text-white",
  };

  const displayLabel = label || status.charAt(0).toUpperCase() + status.slice(1).replace("_", " ");
  const colorClass = colorMap[status] || colorMap.pending;

  return (
    <span className={`inline-flex px-3 py-1.5 rounded-full text-xs font-semibold border-0 ${colorClass}`}>
      {displayLabel}
    </span>
  );
}
