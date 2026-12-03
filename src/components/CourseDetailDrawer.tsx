"use client";

import { useEffect } from "react";
import { formatHour, getCourseConflicts } from "@/data/courses";
import { useLoad } from "./LoadContext";

export function CourseDetailDrawer() {
  const {
    selectedCourse,
    setSelectedCourse,
    isEnrolled,
    toggleCourse,
    enrolledCourses,
    selectedOptions,
    selectScheduleOption,
    openEditCourseModal,
    deleteCustomCourse,
  } = useLoad();

  useEffect(() => {
    if (!selectedCourse) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedCourse(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedCourse, setSelectedCourse]);

  if (!selectedCourse) return null;

  const enrolled = isEnrolled(selectedCourse.id);
  const conflicts = getCourseConflicts(selectedCourse, enrolledCourses);
  const seatPercent = Math.min(
    Math.round((selectedCourse.seatsTaken / selectedCourse.seatsTotal) * 100),
    100
  );
  const isFull = selectedCourse.seatsTaken >= selectedCourse.seatsTotal;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-course-title"
    >
      {/* Backdrop */}
      <div
        className="animate-fade-in fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => setSelectedCourse(null)}
      />

      {/* Panel */}
      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-surface-elevated shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-border bg-background-subtle px-2 py-0.5 font-mono text-xs font-semibold text-foreground">
                {selectedCourse.code}
              </span>
              <span className="rounded-md border border-border bg-background-subtle px-2 py-0.5 text-[11px] font-medium text-foreground-muted">
                {selectedCourse.section} · {selectedCourse.classType}
              </span>
              {selectedCourse.isCustom && (
                <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
                  Custom
                </span>
              )}
            </div>
            <h2
              id="drawer-course-title"
              className="mt-2.5 text-xl font-bold tracking-tight text-foreground"
            >
              {selectedCourse.title}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-foreground-subtle">
              {selectedCourse.department} · {selectedCourse.units}{" "}
              {selectedCourse.units === 1 ? "unit" : "units"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedCourse(null)}
            aria-label="Close course details"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-background-subtle text-foreground-muted transition-colors hover:text-foreground"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <p className="text-sm leading-relaxed text-foreground-muted">
            {selectedCourse.description}
          </p>

          {/* Warnings */}
          {conflicts.length > 0 && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              Overlaps with your enrolled schedule:{" "}
              {conflicts.map((c) => c.code).join(", ")}
            </div>
          )}

          {/* Schedule Options */}
          {selectedCourse.scheduleOptions &&
            selectedCourse.scheduleOptions.length > 1 && (
              <div className="rounded-xl border border-border bg-background-subtle/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground-subtle">
                    Schedule Options ({selectedCourse.scheduleOptions.length})
                  </h3>
                  <span className="text-[11px] text-foreground-subtle">
                    Select a section
                  </span>
                </div>
                <div className="mt-3 space-y-2">
                  {selectedCourse.scheduleOptions.map((opt) => {
                    const activeId =
                      selectedOptions[selectedCourse.id] ??
                      selectedCourse.scheduleOptions?.[0]?.id;
                    const isSelected = activeId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          selectScheduleOption(selectedCourse.id, opt.id)
                        }
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left text-xs transition-all ${
                          isSelected
                            ? "border-[#AB82A4] bg-[#AB82A4]/12 text-foreground ring-1 ring-[#AB82A4]/30"
                            : "border-border bg-surface/70 text-foreground-muted hover:border-border-strong hover:text-foreground"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-foreground">
                              {opt.section}
                            </span>
                            <span className="text-[11px] text-foreground-subtle">
                              {opt.room}
                            </span>
                          </div>
                          <div className="mt-1 space-y-0.5 text-[11px] tabular-nums">
                            {opt.schedule.map((slot, i) => (
                              <div key={i} className="leading-snug">
                                <span className="font-semibold">
                                  {slot.type ?? "LEC"}
                                </span>{" "}
                                · {slot.day} {formatHour(slot.startHour)}–
                                {formatHour(slot.endHour)}{" "}
                                {slot.room ? `(${slot.room})` : ""}
                              </div>
                            ))}
                          </div>
                        </div>
                        <span className="shrink-0 font-medium text-foreground-subtle tabular-nums">
                          {opt.seatsTaken}/{opt.seatsTotal}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

          {/* Schedule & Location */}
          <div className="rounded-xl border border-border bg-background-subtle/60 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground-subtle">
              Schedule & Logistics
            </h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-foreground-subtle">Instructor</dt>
                <dd className="font-medium text-foreground">
                  {selectedCourse.instructor}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-foreground-subtle">Room</dt>
                <dd className="font-medium text-foreground">
                  {selectedCourse.room}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-foreground-subtle">Meetings</dt>
                <dd className="text-right font-medium text-foreground">
                  {selectedCourse.schedule.length > 0 ? (
                    <div className="flex flex-col gap-1">
                      {selectedCourse.schedule.map((slot, i) => (
                        <span key={i} className="tabular-nums">
                          {slot.type ? `${slot.type} · ` : ""}
                          {slot.day} {formatHour(slot.startHour)}–
                          {formatHour(slot.endHour)}
                          {slot.room ? ` (${slot.room})` : ""}
                        </span>
                      ))}
                    </div>
                  ) : (
                    "TBA"
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {/* Seat Availability */}
          <div className="rounded-xl border border-border bg-background-subtle/60 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground-subtle">
                Seat Availability
              </h3>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                  isFull
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                }`}
              >
                {isFull
                  ? "Waitlist Only"
                  : `${selectedCourse.seatsTotal - selectedCourse.seatsTaken} seats left`}
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-border">
              <div
                className={`h-full rounded-full transition-all ${
                  isFull ? "bg-amber-500" : "bg-indigo-500"
                }`}
                style={{ width: `${seatPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-foreground-subtle tabular-nums">
              {selectedCourse.seatsTaken} of {selectedCourse.seatsTotal} seats
              filled ({seatPercent}%)
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-border bg-surface-elevated px-6 py-4">
          {selectedCourse.isCustom && (
            <div className="mb-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const c = selectedCourse;
                  setSelectedCourse(null);
                  openEditCourseModal(c);
                }}
                className="flex-1 cursor-pointer rounded-xl border border-border bg-background-subtle px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-border-strong"
              >
                Edit Course
              </button>
              <button
                type="button"
                onClick={() => deleteCustomCourse(selectedCourse.id)}
                className="flex-1 cursor-pointer rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-400"
              >
                Delete Course
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => toggleCourse(selectedCourse)}
            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.985] ${
              enrolled
                ? "border border-[#F06E95]/40 bg-[#F06E95]/12 text-[#B8325C] hover:bg-[#F06E95]/20 dark:text-[#F06E95]"
                : "bg-gradient-to-r from-[#9295C0] via-[#AB82A4] to-[#F06E95] text-white shadow-sm shadow-[#AB82A4]/25 hover:brightness-105"
            }`}
          >
            {enrolled
              ? "Drop Course from Schedule"
              : isFull
                ? "Join Waitlist"
                : "Enroll in Course"}
          </button>
        </div>
      </aside>
    </div>
  );
}
