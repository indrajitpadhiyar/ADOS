import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check } from "lucide-react";

export default function ModernSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select an option",
  className = "",
  buttonClassName = "",
  menuClassName = "",
  accent = "blue",
  align = "left",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const focusRing =
    accent === "orange"
      ? "border-[#ff4a22] ring-2 ring-[#ff4a22]/20 bg-white"
      : "border-[#2563eb] ring-2 ring-[#2563eb]/15 bg-white";

  const activeOptionStyle =
    accent === "orange"
      ? "bg-orange-50/90 text-[#ff4a22] font-bold"
      : "bg-blue-50/90 text-[#2563eb] font-bold";

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-slate-800 transition-all duration-200 cursor-pointer select-none ${
          isOpen
            ? focusRing
            : "bg-slate-50/90 hover:bg-white border-slate-200/90 hover:border-slate-300"
        } ${buttonClassName}`}
      >
        <span className="truncate text-left">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="shrink-0 text-slate-400 flex items-center"
        >
          <ChevronDown className="w-4 h-4" />
        </motion.span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute ${
              align === "right" ? "right-0" : "left-0"
            } mt-1.5 w-full min-w-[180px] bg-white/95 backdrop-blur-xl rounded-2xl border border-slate-200/90 shadow-[0_18px_42px_-12px_rgba(15,23,42,0.16)] p-1.5 z-50 max-h-64 overflow-y-auto ${menuClassName}`}
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs text-left transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? activeOptionStyle
                      : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-950 font-medium"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
