import React from "react";
import { FormField } from "./form-field";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  options: SelectOption[];
  hint?: string;
  error?: string;
}

export function SelectField({
  id,
  label,
  options,
  required,
  hint,
  error,
  className = "",
  ...props
}: SelectFieldProps) {
  return (
    <FormField id={id} label={label} required={required} hint={hint} error={error}>
      <select
        id={id}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#16231E] outline-none transition ${
          error
            ? "border-[#C64D4D] focus:ring-2 focus:ring-[#C64D4D]/20"
            : "border-[#DFE7E0] focus:border-[#245D4D] focus:ring-2 focus:ring-[#245D4D]/15"
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}
