import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  // Normalize status styling according to prompt rules:
  // green: Available, Accepted
  // amber: Reserved, Pending
  // red: Sold, Rejected, Inactive, Withdrawn
  let colorClasses = "bg-slate-100 text-slate-700 border-slate-200"

  switch (status) {
    case "Available":
    case "Accepted":
      colorClasses = "bg-emerald-50 text-emerald-700 border-emerald-200"
      break
    case "Reserved":
    case "Pending":
      colorClasses = "bg-amber-50 text-amber-700 border-amber-200"
      break
    case "Sold":
    case "Rejected":
    case "Inactive":
    case "Withdrawn":
      colorClasses = "bg-rose-50 text-rose-700 border-rose-200"
      break
    default:
      colorClasses = "bg-slate-100 text-slate-700 border-slate-200"
  }

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
        colorClasses,
        className
      )}
    >
      {status}
    </span>
  )
}
