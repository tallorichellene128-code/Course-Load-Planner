"use client";

import { useEffect } from "react";
import {
  downloadSchedulePDF,
  downloadSchedulePhoto,
} from "@/lib/exportSchedule";
import { useLoad } from "./LoadContext";
import { useTheme } from "./ThemeProvider";

export type ExportFormat = "pdf" | "photo";

interface ExportModalProps {
  format: ExportFormat | null;
  onClose: () => void;
}

export function ExportModal({ format, onClose }: ExportModalProps) {
  const { enrolledCourses, pushToast } = useLoad();
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!format) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [format, onClose]);

  if (!format) return null;

  const isDark = resolvedTheme === "dark";
  const formatLabel = format === "pdf" ? "PDF" : "Photo (.png)";

  const runExport = async (choice: "timetable" | "both" | "all") => {
    if (enrolledCourses.length === 0) {
      pushToast("Enroll in at least one course before downloading.", "warning");
      onClose();
      return;
    }

    const downloader =
      format === "pdf" ? downloadSchedulePDF : downloadSchedulePhoto;

    if (choice === "all") {
      await downloader(enrolledCourses, "timetable", isDark);
      await new Promise((r) => setTimeout(r, 250));
      await downloader(enrolledCourses, "both", isDark);
      pushToast(`Downloaded both ${formatLabel} files`, "success");
    } else {
      await downloader(enrolledCourses, choice, isDark);
      pushToast(
        `Downloaded ${choice === "timetable" ? "Weekly Timetable" : "Both Views"} as ${formatLabel}`,
        "success"
      );
    }
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="animate-modal-in card-surface relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <span className="inline-flex items-center rounded-md bg-[#F06E95]/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#B8325C] dark:text-[#F06E95]">
              Save {formatLabel}
            </span>
            <h2
              id="export-modal-title"
              className="mt-2 text-lg font-bold tracking-tight text-foreground"
            >
              Choose what to download
            </h2>
            <p className="mt-0.5 text-xs text-foreground-subtle">
              Pick a single view or download both files at once.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close download picker"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-border bg-background-subtle text-foreground-muted hover:text-foreground"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            onClick={() => runExport("timetable")}
            className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-background-subtle/60 px-4 py-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-[#6999A1]/60 hover:bg-[#6999A1]/10"
          >
            <div>
              <p className="text-sm font-semibold text-foreground">
                Weekly Timetable
              </p>
              <p className="mt-0.5 text-xs text-foreground-subtle">
                Mon–Sat schedule grid with sections, LEC/LAB tags, and rooms.
              </p>
            </div>
            <span className="shrink-0 rounded-lg border border-[#6999A1]/35 bg-[#6999A1]/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#2F5F67] dark:text-[#8FC2CA]">
              {format === "pdf" ? ".pdf" : ".png"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => runExport("both")}
            className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-background-subtle/60 px-4 py-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-[#AB82A4]/60 hover:bg-[#AB82A4]/10"
          >
            <div>
              <p className="text-sm font-semibold text-foreground">
                Both Views
              </p>
              <p className="mt-0.5 text-xs text-foreground-subtle">
                Weekly timetable plus your enrolled courses list below it.
              </p>
            </div>
            <span className="shrink-0 rounded-lg border border-[#AB82A4]/35 bg-[#AB82A4]/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#6B4666] dark:text-[#D5B0CF]">
              {format === "pdf" ? ".pdf" : ".png"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => runExport("all")}
            className="btn-sheen flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-[#9295C0] via-[#AB82A4] to-[#F06E95] px-4 py-3.5 text-left text-white shadow-md shadow-[#F06E95]/20 transition-all hover:scale-[1.01] hover:brightness-105"
          >
            <div>
              <p className="text-sm font-semibold">Download Both Files</p>
              <p className="mt-0.5 text-xs text-white/85">
                Saves Weekly Timetable and Both Views as separate {formatLabel}s.
              </p>
            </div>
            <span className="shrink-0 rounded-lg bg-white/20 px-2.5 py-1 font-mono text-[11px] font-bold">
              2 files
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
