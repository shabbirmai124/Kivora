import React from "react";
import { FormField } from "./form-field";

interface TextAreaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

export function TextAreaField({
  id,
  label,
  required,
  hint,
  error,
  className = "",
  ...props
}: TextAreaFieldProps) {
  return (
    <FormField id={id} label={label} required={required} hint={hint} error={error}>
      <textarea
        id={id}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#16231E] placeholder-[#64736B]/70 outline-none transition ${
          error
            ? "border-[#C64D4D] focus:ring-2 focus:ring-[#C64D4D]/20"
            : "border-[#DFE7E0] focus:border-[#245D4D] focus:ring-2 focus:ring-[#245D4D]/15"
        } ${className}`}
        {...props}
      />
    </FormField>
  );
}
