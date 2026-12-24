// @ts-nocheck
"use client";
import { AlertCircle } from "lucide-react";

export function FormField({
  label,
  type,
  value,
  onChange,
  error,
  required,
  placeholder,
  options,
  ...props
}) {
  return (
    <div>
      <label className="block text-white/80 text-sm font-medium mb-2">
        {label} {required && <span className="text-red-400">*</span>}
      </label>

      {type === "textarea" ? (
        <textarea
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full bg-white/10 border rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] transition-colors resize-none ${
            error ? "border-red-400" : "border-white/20 focus:border-[#9333EA]"
          }`}
          rows={4}
          {...props}
        />
      ) : type === "select" ? (
        <select
          value={value}
          onChange={onChange}
          className={`w-full bg-white/10 border rounded-lg px-4 py-3 text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] transition-colors ${
            error ? "border-red-400" : "border-white/20 focus:border-[#9333EA]"
          }`}
          {...props}
        >
          {options?.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-gray-800"
            >
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full bg-white/10 border rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] transition-colors ${
            error ? "border-red-400" : "border-white/20 focus:border-[#9333EA]"
          }`}
          {...props}
        />
      )}

      {error && (
        <p className="mt-1 text-red-400 text-sm flex items-center space-x-1">
          <AlertCircle size={14} />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
