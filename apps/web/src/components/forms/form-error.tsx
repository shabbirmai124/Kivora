import React from "react";
import { AlertCircle } from "lucide-react";

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#9E2A2B]"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
