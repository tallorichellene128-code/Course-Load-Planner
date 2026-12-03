"use client";

import { useState, useRef, useEffect } from "react";
import { exportScheduleCSV } from "@/lib/exportSchedule";
import { ExportModal, type ExportFormat } from "./ExportModal";
import { useLoad } from "./LoadContext";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const { enrolledCourses, pushToast } = useLoad();

  const [exportOpen, setExportOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [exportModalFormat, setExportModalFormat] =
    useState<ExportFormat | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!exportOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [exportOpen]);

  const handleExportCSV = () => {
    if (enrolledCourses.length === 0) {
      pushToast("Enroll in at least one course before exporting.", "warning");
      setExportOpen(false);
      return;
    }
    exportScheduleCSV(enrolledCourses, "term", "schedule");
    pushToast("Exported schedule as CSV", "success");
    setExportOpen(false);
  };

  const openPicker = (format: ExportFormat) => {
    setExportOpen(false);
    if (enrolledCourses.length === 0) {
      pushToast("Enroll in at least one course before downloading.", "warning");
      return;
    }
    setExportModalFormat(format);
  };

  return (
    <>
      <header
        className={`animate-header-in no-print sticky top-0 z-30 transition-all duration-300 ${
          scrolled
            ? "bg-background/85 shadow-md shadow-[#AB82A4]/10 backdrop-blur-2xl"
            : "bg-background/65 backdrop-blur-xl"
        }`}
      >
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          {/* Brand with breathing glow & hover micro-interaction */}
          <div className="group flex cursor-default items-center gap-3">
            <div className="animate-brand-glow flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6999A1] via-[#9295C0] to-[#F06E95] text-white transition-transform duration-300 ease-out group-hover:scale-108 group-hover:rotate-3">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5 transition-transform duration-300 group-hover:scale-105"
                aria-hidden="true"
              >
                <rect width="7" height="7" x="3" y="3" rx="1.5" />
                <rect width="7" height="7" x="14" y="3" rx="1.5" />
                <rect width="7" height="7" x="14" y="14" rx="1.5" />
                <rect width="7" height="7" x="3" y="14" rx="1.5" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-foreground transition-colors duration-200 group-hover:text-[#966A8F] dark:group-hover:text-[#FEE3CA]">
                Course Load Planner
              </span>
              <span className="text-[11px] font-medium text-foreground-subtle">
                Academic Term Registration
              </span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            {/* Export dropdown */}
            <div className="relative" ref={exportRef}>
              <button
                type="button"
                onClick={() => setExportOpen((v) => !v)}
                aria-expanded={exportOpen}
                aria-haspopup="menu"
                className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium shadow-xs transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  exportOpen
                    ? "border-[#F06E95]/50 bg-[#F06E95]/10 text-foreground"
                    : "border-border bg-surface text-foreground hover:-translate-y-0.5 hover:border-[#AB82A4]/50 hover:shadow-sm"
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5 text-foreground-muted transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-[#F06E95]"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" x2="12" y1="15" y2="3" />
                </svg>
                <span className="hidden sm:inline">Export</span>
              </button>

              {exportOpen && (
                <div
                  role="menu"
                  className="animate-modal-in card-surface absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-xl"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportCSV}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-foreground transition-all duration-150 hover:translate-x-0.5 hover:bg-[#6999A1]/12"
                  >
                    <span className="w-7 font-mono text-[10px] font-bold text-[#6999A1]">
                      CSV
                    </span>
                    <span>Spreadsheet (.csv)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openPicker("pdf")}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-foreground transition-all duration-150 hover:translate-x-0.5 hover:bg-[#AB82A4]/12"
                  >
                    <span className="w-7 font-mono text-[10px] font-bold text-[#AB82A4]">
                      PDF
                    </span>
                    <span>Save PDF</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openPicker("photo")}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-foreground transition-all duration-150 hover:translate-x-0.5 hover:bg-[#F06E95]/12"
                  >
                    <span className="w-7 font-mono text-[10px] font-bold text-[#F06E95]">
                      PNG
                    </span>
                    <span>Save Photo</span>
                  </button>
                </div>
              )}
            </div>

            <ThemeToggle />
          </div>
        </div>

        {/* Subtle flowing bottom border hairline */}
        <div
          aria-hidden="true"
          className={`palette-ribbon h-[1px] w-full transition-opacity duration-300 ${
            scrolled ? "opacity-75" : "opacity-35"
          }`}
        />
      </header>

      <ExportModal
        format={exportModalFormat}
        onClose={() => setExportModalFormat(null)}
      />
    </>
  );
}
