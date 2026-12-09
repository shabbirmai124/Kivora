import React from "react";

interface FormSubmitButtonProps {
  loading?: boolean;
  label: string;
  loadingLabel?: string;
  className?: string;
}

export function FormSubmitButton({
  loading = false,
  label,
  loadingLabel = "Submitting...",
  className = "",
}: FormSubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={loading}
      className={`inline-flex items-center justify-center rounded-lg bg-[#0B302A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#245D4D] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap ${className}`}
    >
      {loading ? loadingLabel : label}
    </button>
  );
}
