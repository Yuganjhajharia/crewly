import React, { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, Search, Check } from "lucide-react";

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
  options: readonly { value: string; label: string }[];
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

interface AutocompleteProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'onSelect'> {
  label?: string;
  error?: string;
  options: readonly string[];
  onSelect: (value: string) => void;
  value: string;
}

export function Autocomplete({ label, error, options, className, id, value, onSelect, placeholder, ...props }: AutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredOptions, setFilteredOptions] = useState<string[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const autocompleteId = id || label?.toLowerCase().replace(/\s+/g, "-");

  useEffect(() => {
    const query = value.toLowerCase();
    const filtered = options.filter(opt => 
      opt.toLowerCase().includes(query) && 
      opt.toLowerCase() !== query
    );
    // Sort to show exact starts-with matches first
    const sorted = [...filtered].sort((a, b) => {
      const aStarts = a.toLowerCase().startsWith(query);
      const bStarts = b.toLowerCase().startsWith(query);
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;
      return 0;
    });
    setFilteredOptions(sorted.slice(0, 15));
  }, [value, options]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSelect(e.target.value);
    setIsOpen(true);
    setHighlightedIndex(-1);
  };

  const handleOptionClick = (option: string) => {
    onSelect(option);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsOpen(true);
      setHighlightedIndex(prev => (prev < filteredOptions.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex(prev => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault();
      handleOptionClick(filteredOptions[highlightedIndex]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const showDropdown = isOpen && (filteredOptions.length > 0 || (value.length > 0 && filteredOptions.length === 0));

  return (
    <div className="w-full relative" ref={containerRef}>
      {label && (
        <label htmlFor={autocompleteId} className="block text-sm font-semibold text-text-primary mb-1.5 ml-1">
          {label}
        </label>
      )}
      <div className="relative group">
        <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-text-muted/50 group-focus-within:text-primary transition-colors">
          <Search size={18} strokeWidth={2.5} />
        </div>
        <input
          id={autocompleteId}
          type="text"
          autoComplete="off"
          value={value}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={cn(
            "h-12 w-full rounded-2xl border border-border pl-11 pr-10 text-base text-text-primary font-medium",
            "placeholder:text-text-muted/60 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)]",
            "focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5",
            "transition-all duration-300",
            showDropdown && "rounded-b-none border-b-transparent shadow-none border-primary/40",
            error && "border-red-500 focus:border-red-500 focus:ring-red-500/5",
            className
          )}
          {...props}
        />
        <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-text-muted/40">
          <ChevronDown size={18} strokeWidth={2.5} className={cn("transition-transform duration-300 ease-out", isOpen && "rotate-180")} />
        </div>

        {showDropdown && (
          <div className="absolute z-[100] w-full bg-white border border-primary/40 border-t-0 rounded-b-2xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300 ease-out">
            <ul className="max-h-64 overflow-auto py-2 focus:outline-none scrollbar-elegant">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option, index) => (
                  <li
                    key={option}
                    onClick={() => handleOptionClick(option)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={cn(
                      "cursor-pointer px-5 py-3 text-[15px] transition-all flex items-center justify-between",
                      index === highlightedIndex 
                        ? "bg-primary/10 text-primary font-bold translate-x-1" 
                        : "text-text-primary hover:bg-bg-main font-medium"
                    )}
                  >
                    <span className="truncate">{option}</span>
                    {value.toLowerCase() === option.toLowerCase() && (
                      <Check size={16} className="text-primary" strokeWidth={3} />
                    )}
                  </li>
                ))
              ) : (
                <li className="px-5 py-4 text-sm text-text-muted italic flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-text-muted/30" />
                  No matching results found
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-600 font-semibold ml-1">{error}</p>}
    </div>
  );
}
