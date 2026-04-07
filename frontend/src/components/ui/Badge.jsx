import * as React from "react"
import { cn } from "../../utils/cn"

const badgeVariants = {
  default: "border-transparent bg-slate-900 text-slate-50 hover:bg-slate-900/80 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-50/80",
  secondary: "border-transparent bg-slate-100 text-slate-900 hover:bg-slate-100/80 dark:bg-slate-800 dark:text-slate-50 dark:hover:bg-slate-800/80",
  destructive: "border-transparent bg-rose-500 text-slate-50 hover:bg-rose-500/80 dark:bg-rose-900 dark:text-slate-50 dark:hover:bg-rose-900/80",
  outline: "text-slate-950 dark:text-slate-50",
  fleet: "bg-white/10 text-white uppercase font-black text-[10px] tracking-widest px-2 py-0.5 rounded",
  status_success: "bg-emerald-500/10 text-emerald-500 uppercase font-black text-[10px] tracking-widest px-2 py-0.5 rounded border border-emerald-500/20",
  status_danger: "bg-rose-500/10 text-rose-500 uppercase font-black text-[10px] tracking-widest px-2 py-0.5 rounded border border-rose-500/20",
  status_warning: "bg-amber-500/10 text-amber-500 uppercase font-black text-[10px] tracking-widest px-2 py-0.5 rounded border border-amber-500/20",
  status_info: "bg-fleet/10 text-fleet uppercase font-black text-[10px] tracking-widest px-2 py-0.5 rounded border border-fleet/20",
}

function Badge({
  className,
  variant = "default",
  ...props
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-slate-200 px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 dark:border-slate-800 dark:focus:ring-slate-300",
        badgeVariants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
