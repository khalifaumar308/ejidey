import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";

interface Option {
  label: string;
  value: string;
}

interface SearchableSelectProps {
  label: string;
  placeText?: string;
  value: string | string[];
  name: string;
  options: Option[];
  onChange: (value: string) => void;
}

const SearchableSelect = ({
  label,
  value,
  placeText,
  options,
  onChange,
}: SearchableSelectProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = options.filter((opt) =>
    opt.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="relative">
      <label className="text-sm font-semibold text-[var(--text-dark)]">
        {label}
      </label>

      {/* Display Box */}
      <div
        onClick={() => setOpen(!open)}
        className="mt-1 px-4 py-3 w-full bg-white border border-gray-200 rounded-xl flex items-center justify-between cursor-pointer hover:border-[var(--primary)] transition"
      >
        <span className="text-[var(--text-dark)]">
          {options.find((o) => o.value === value)?.label ||
            `Select  ${placeText ? placeText : "Form Master"}`}
        </span>
        <ChevronDown
          size={16}
          className={`transition ${open ? "rotate-180" : ""}`}
        />
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute top-full mt-2 w-full rounded-xl bg-white border border-gray-200 shadow-xl z-50 animate-fadeIn">
          {/* Search Bar */}
          <div className="flex mb-1 items-center gap-2 px-3 py-2  bg-[var(--bg-light)]">
            <Search size={14} className="text-gray-500" />
            <input
              className="w-full bg-transparent outline-none text-sm"
              placeholder={`Search ${
                placeText ? placeText.toLowerCase() : "form master"
              }...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {/* Options */}
          <div className="max-h-56 overflow-y-auto">
            {filtered.length === 0 && (
              <p className="p-4 text-center text-sm text-gray-400">
                No results found
              </p>
            )}

            {filtered.map((opt) => (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                  setQuery("");
                }}
                className="px-4 py-3 hover:bg-[var(--primary)]/10 cursor-pointer text-sm"
              >
                {opt.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;
