import { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "default" | "lg";
}

export function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-xl text-sm font-semibold transition disabled:opacity-50",
        variant === "default" &&
          "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:opacity-90",
        variant === "outline" &&
          "border border-white/20 bg-transparent text-white hover:bg-white/5",
        variant === "ghost" && "bg-transparent text-zinc-300 hover:bg-white/5 hover:text-white",
        size === "sm" && "px-3 py-1.5 text-xs",
        size === "default" && "px-4 py-2",
        size === "lg" && "px-6 py-3 text-base",
        className
      )}
      {...props}
    />
  );
}
