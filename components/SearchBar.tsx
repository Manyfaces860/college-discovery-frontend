"use client";

import { useCallback } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChange,
  placeholder = "Search colleges...",
}: SearchBarProps) {
  const handleClear = useCallback(() => onChange(""), [onChange]);

  return (
    <div className="relative w-full group">
      <Search
        size={18}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 group-focus-within:text-amber-500 transition-colors duration-200"
      />

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-11 pr-10 py-3.5 bg-white border border-ink-200 rounded-xl text-ink-900 placeholder-ink-400 font-body text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all duration-200 shadow-sm"
      />

      {value && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-ink-100 transition-colors"
          aria-label="Clear search"
        >
          <X size={14} className="text-ink-400" />
        </button>
      )}
    </div>
  );
}