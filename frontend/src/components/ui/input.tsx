import React, { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, Check } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-text-primary mb-1.5"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          "h-11 w-full rounded-xl border border-border px-4 text-base text-text-primary",
          "placeholder:text-text-muted bg-white",
          "focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20",
          "transition-colors duration-200",
          error && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export function Select({ label, error, options, className, id, value, onChange, ...props }: SelectProps) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, "-");
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  const handleSelect = (selectedValue: string) => {
    if (onChange) {
      onChange({
        target: { name: props.name, value: selectedValue },
        currentTarget: { name: props.name, value: selectedValue },
      } as React.ChangeEvent<HTMLSelectElement>);
    }
    setIsOpen(false);
  };

  return (
    <div className="w-full" ref={dropdownRef}>
      {label && (
        <label id={`${selectId}-label`} className="block text-sm font-medium text-text-primary mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-labelledby={`${selectId}-label`}
          className={cn(
            "h-11 w-full rounded-xl border border-border px-4 pr-10 text-left text-base text-text-primary relative",
            "bg-white cursor-pointer select-none",
            "focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 hover:border-border-hover",
            "transition-all duration-200",
            isOpen && "border-primary ring-1 ring-primary/20 shadow-sm",
            error && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
            className
          )}
        >
          <span className={cn("block truncate", !selectedOption && "text-text-muted")}>
            {selectedOption ? selectedOption.label : "Select..."}
          </span>
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-text-secondary">
            <ChevronDown size={18} className={cn("transition-transform duration-200", isOpen && "rotate-180")} />
          </span>
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-2 bg-white border border-border rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top">
            <ul
              className="max-h-60 overflow-auto py-1.5 focus:outline-none"
              role="listbox"
            >
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    className={cn(
                      "relative cursor-pointer select-none py-2.5 pl-4 pr-10 text-sm",
                      isSelected ? "bg-primary/5 text-primary font-bold" : "text-text-primary hover:bg-bg-main font-medium"
                    )}
                  >
                    <span className="block truncate">{opt.label}</span>
                    {isSelected && (
                      <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-primary">
                        <Check size={16} strokeWidth={3} />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-600 font-medium">{error}</p>}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className, id, ...props }: TextareaProps) {
  const textareaId = id || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-text-primary mb-1.5"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={cn(
          "w-full rounded-xl border border-border px-4 py-3 text-base text-text-primary",
          "placeholder:text-text-muted bg-white resize-none",
          "focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20",
          "transition-colors duration-200",
          error && "border-red-500",
          className
        )}
        rows={4}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
