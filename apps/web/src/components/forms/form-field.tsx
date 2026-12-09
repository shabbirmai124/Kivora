import React from "react";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

export function FormField({ id, label, required, hint, error, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-[#16231E]">
        {label}
        {required ? <span className="ml-0.5 text-[#C64D4D]" aria-hidden="true">*</span> : null}
      </label>
      {hint ? <p className="mt-0.5 text-[11px] text-[#64736B]">{hint}</p> : null}
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-[#C64D4D]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
