"use client";

import {
  formatHour,
  getCourseConflicts,
  type Course,
  type CourseIconType,
} from "@/data/courses";
import { useLoad } from "./LoadContext";

const ICON_STYLES: Record<
  CourseIconType,
  { wrapper: string; iconColor: string }
> = {
  code: {
    wrapper:
      "from-[#6999A1]/20 to-[#9295C0]/20 border-[#6999A1]/30 dark:from-[#6999A1]/25 dark:to-[#9295C0]/25",
    iconColor: "text-[#3B6F78] dark:text-[#8FC2CA]",
  },
  layers: {
    wrapper:
      "from-[#9295C0]/20 to-[#AB82A4]/20 border-[#9295C0]/30 dark:from-[#9295C0]/25 dark:to-[#AB82A4]/25",
    iconColor: "text-[#585B8E] dark:text-[#B9BCE2]",
  },
  terminal: {
    wrapper:
      "from-[#AB82A4]/20 to-[#F06E95]/20 border-[#AB82A4]/30 dark:from-[#AB82A4]/25 dark:to-[#F06E95]/25",
    iconColor: "text-[#7A4F73] dark:text-[#D5B0CF]",
  },
  cpu: {
    wrapper:
      "from-[#FC9390]/25 to-[#FEE3CA]/50 border-[#FC9390]/35 dark:from-[#FC9390]/20 dark:to-[#FEE3CA]/15",
    iconColor: "text-[#B54B48] dark:text-[#FC9390]",
  },
  database: {
    wrapper:
      "from-[#6999A1]/25 to-[#FEE3CA]/40 border-[#6999A1]/30 dark:from-[#6999A1]/25 dark:to-[#AB82A4]/20",
    iconColor: "text-[#3B6F78] dark:text-[#8FC2CA]",
  },
  network: {
    wrapper:
      "from-[#F06E95]/20 to-[#FC9390]/20 border-[#F06E95]/30 dark:from-[#F06E95]/25 dark:to-[#FC9390]/20",
    iconColor: "text-[#C23B67] dark:text-[#F06E95]",
  },
  shield: {
    wrapper:
      "from-[#AB82A4]/25 to-[#9295C0]/20 border-[#AB82A4]/30 dark:from-[#AB82A4]/25 dark:to-[#9295C0]/20",
    iconColor: "text-[#7A4F73] dark:text-[#D5B0CF]",
  },
  math: {
    wrapper:
      "from-[#9295C0]/25 to-[#6999A1]/20 border-[#9295C0]/30 dark:from-[#9295C0]/25 dark:to-[#6999A1]/20",
    iconColor: "text-[#4D5082] dark:text-[#B9BCE2]",
  },
};

function CourseIcon({
  type,
  className,
}: {
  type: CourseIconType;
  className?: string;
}) {
  switch (type) {
    case "layers":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
          <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
          <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
        </svg>
      );
    case "terminal":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <polyline points="4 17 10 11 4 5" />
          <line x1="12" x2="20" y1="19" y2="19" />
        </svg>
      );
    case "cpu":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect width="16" height="16" x="4" y="4" rx="2" />
          <rect width="6" height="6" x="9" y="9" rx="1" />
          <path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2" />
        </svg>
      );
    case "database":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14a9 3 0 0 0 18 0V5" />
          <path d="M3 12a9 3 0 0 0 18 0" />
        </svg>
      );
    case "network":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="5" r="2.5" />
          <circle cx="5" cy="19" r="2.5" />
          <circle cx="19" cy="19" r="2.5" />
          <path d="M10.5 7.2 6.5 16.5M13.5 7.2l4 9.3M7.5 19h9" />
        </svg>
      );
    case "shield":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
        </svg>
      );
    case "math":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M18 4H6l6 8-6 8h12" />
        </svg>
      );
    case "code":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
  }
}

export default function CourseCard({
  course,
  index = 0,
}: {
  course: Course;
  index?: number;
}) {
  const {
    isEnrolled,
    toggleCourse,
    enrolledCourses,
    selectedOptions,
    selectScheduleOption,
    setSelectedCourse,
  } = useLoad();

  const enrolled = isEnrolled(course.id);
  const conflicts = getCourseConflicts(course, enrolledCourses);
  const isFull = course.seatsTaken >= course.seatsTotal;
  const activeOptionId =
    selectedOptions[course.id] ?? course.scheduleOptions?.[0]?.id;
  const iconStyle = ICON_STYLES[course.icon] ?? ICON_STYLES.code;

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 65, 320)}ms` }}
      className={`animate-fade-up card-surface group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-all duration-300 ease-out sm:p-6 ${
        enrolled && conflicts.length > 0
          ? "border-[#F06E95]/65 bg-gradient-to-b from-[#F06E95]/[0.1] to-surface ring-1 ring-[#F06E95]/30 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#F06E95]/15"
          : enrolled
            ? "border-[#6999A1]/55 bg-gradient-to-b from-[#6999A1]/[0.09] to-surface ring-1 ring-[#6999A1]/25 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#6999A1]/15 dark:border-[#6999A1]/55 dark:from-[#6999A1]/[0.14] dark:to-surface"
            : "border-border bg-surface hover:-translate-y-1 hover:border-[#F06E95]/45 hover:shadow-xl hover:shadow-[#AB82A4]/15"
      }`}
    >
      {/* Top shimmer accent line */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-[2.5px] transition-opacity duration-300 ${
          enrolled && conflicts.length > 0
            ? "bg-gradient-to-r from-transparent via-[#F06E95] to-transparent opacity-100"
            : enrolled
              ? "bg-gradient-to-r from-[#6999A1]/40 via-[#6999A1] to-[#9295C0]/40 opacity-100"
              : "bg-gradient-to-r from-[#6999A1] via-[#AB82A4] to-[#F06E95] opacity-0 group-hover:opacity-100"
        }`}
      />

      {/* Clickable course info area -> opens detail drawer */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setSelectedCourse(course)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setSelectedCourse(course);
          }
        }}
        className="cursor-pointer focus-visible:outline-none"
      >
        {/* Header: Icon + Code + Units */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br transition-transform duration-200 group-hover:scale-105 ${
                enrolled
                  ? "border-[#6999A1]/35 from-[#6999A1]/20 to-[#9295C0]/20 text-[#3B6F78] dark:text-[#8FC2CA]"
                  : `${iconStyle.wrapper} ${iconStyle.iconColor}`
              }`}
            >
              <CourseIcon type={course.icon} className="h-5 w-5" />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs font-semibold tracking-wider text-foreground">
                  {course.code}
                </span>
                <span className="rounded bg-background-subtle px-1.5 py-0.5 text-[10px] font-semibold text-foreground-subtle">
                  {course.classType}
                </span>
              </div>
              <span className="text-xs text-foreground-subtle">
                {course.department} · {course.section}
              </span>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums ${
              enrolled
                ? "border-[#6999A1]/35 bg-[#6999A1]/15 text-[#2F5F67] dark:text-[#8FC2CA]"
                : "border-border bg-background-subtle/80 text-foreground-muted"
            }`}
          >
            <span className="font-semibold text-foreground dark:text-inherit">
              {course.units}
            </span>
            <span>{course.units === 1 ? "unit" : "units"}</span>
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="mt-4 text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-[#966A8F] dark:group-hover:text-[#FEE3CA]">
          {course.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-foreground-muted">
          {course.description}
        </p>

        {/* Schedule & Logistics Metadata */}
        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-border/70 bg-background-subtle/50 px-3 py-2.5 text-xs">
          {course.scheduleOptions && course.scheduleOptions.length > 1 && (
            <div
              className="no-print flex flex-wrap items-center gap-1 border-b border-border/60 pb-2"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-foreground-subtle">
                Schedule:
              </span>
              {course.scheduleOptions.map((opt) => {
                const isSelected = activeOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectScheduleOption(course.id, opt.id);
                    }}
                    className={`cursor-pointer rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                      isSelected
                        ? "bg-gradient-to-r from-[#9295C0] to-[#AB82A4] text-white shadow-xs"
                        : "border border-border bg-surface text-foreground-muted hover:border-[#AB82A4]/50 hover:text-foreground"
                    }`}
                  >
                    {opt.section}
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-1.5">
            {course.schedule.map((slot, idx) => (
              <div
                key={`${slot.day}-${slot.startHour}-${idx}`}
                className="flex items-center justify-between gap-2 text-foreground"
              >
                <span className="inline-flex min-w-0 items-center gap-1.5 font-medium">
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${
                      slot.type === "LAB"
                        ? "bg-[#6999A1]/20 text-[#2F5F67] dark:text-[#8FC2CA]"
                        : "bg-[#AB82A4]/20 text-[#6B4666] dark:text-[#D5B0CF]"
                    }`}
                  >
                    {slot.type ?? "LEC"}
                  </span>
                  <span className="truncate tabular-nums">
                    {slot.day} · {formatHour(slot.startHour)}–
                    {formatHour(slot.endHour)}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[11px] font-medium text-foreground-subtle">
                  {slot.room ?? course.room}
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-1.5 text-[11px] text-foreground-subtle">
            <span className="truncate">{course.instructor}</span>
            <span className="shrink-0 tabular-nums">
              {course.seatsTaken}/{course.seatsTotal} seats
            </span>
          </div>
        </div>

        {/* Alerts: Conflicts or Waitlist */}
        {(conflicts.length > 0 || isFull) && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {conflicts.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#F06E95]/40 bg-[#F06E95]/12 px-2 py-0.5 text-[11px] font-semibold text-[#B8325C] dark:text-[#F06E95]">
                Conflicts with {conflicts[0].code}
              </span>
            )}
            {isFull && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#AB82A4]/40 bg-[#AB82A4]/15 px-2 py-0.5 text-[11px] font-semibold text-[#6B4666] dark:text-[#D5B0CF]">
                Waitlist
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="no-print mt-5 border-t border-border/80 pt-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleCourse(course)}
            aria-pressed={enrolled}
            className={`group/btn flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
              enrolled
                ? "border border-[#6999A1]/50 bg-[#6999A1]/18 text-[#25525A] hover:border-[#F06E95]/60 hover:bg-[#F06E95]/18 hover:text-[#B8325C] dark:text-[#9FD4DD] dark:hover:text-[#F06E95]"
                : "btn-sheen bg-gradient-to-r from-[#9295C0] via-[#AB82A4] to-[#F06E95] text-white shadow-md shadow-[#F06E95]/20 hover:scale-[1.01] hover:brightness-105 hover:shadow-lg hover:shadow-[#F06E95]/30"
            }`}
          >
            {enrolled ? (
              <>
                <span className="inline-flex items-center gap-2 group-hover/btn:hidden">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Enrolled
                </span>
                <span className="hidden items-center gap-2 group-hover/btn:inline-flex">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                  Drop Course
                </span>
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                  <path d="M5 12h14" />
                  <path d="M12 5v14" />
                </svg>
                {isFull ? "Join Waitlist" : "Enroll Now"}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSelectedCourse(course)}
            aria-label={`Inspect ${course.code} details`}
            title="Course details & syllabus"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-background-subtle/70 text-foreground-muted transition-colors hover:border-border-strong hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
