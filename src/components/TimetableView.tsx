"use client";

import {
  DAYS,
  formatHour,
  getCourseConflicts,
  slotsOverlap,
  type Course,
  type DayOfWeek,
  type ScheduleSlot,
} from "@/data/courses";
import { useLoad } from "./LoadContext";

const START_HOUR = 7.5; // 7:30 AM
const END_HOUR = 21; // 9:00 PM
const TIME_TICKS = [
  7.5, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
];
const ROW_HEIGHT = 48; // px per hour

const BLOCK_PALETTES = [
  "border-[#6999A1]/45 bg-[#6999A1]/18 text-[#1E444B] dark:border-[#6999A1]/50 dark:bg-[#6999A1]/25 dark:text-[#DCF0F3]",
  "border-[#9295C0]/45 bg-[#9295C0]/18 text-[#323561] dark:border-[#9295C0]/50 dark:bg-[#9295C0]/25 dark:text-[#E6E7F7]",
  "border-[#AB82A4]/45 bg-[#AB82A4]/18 text-[#4E2F49] dark:border-[#AB82A4]/50 dark:bg-[#AB82A4]/25 dark:text-[#F3E2F0]",
  "border-[#FC9390]/50 bg-[#FEE3CA]/65 text-[#7A2F2C] dark:border-[#FC9390]/50 dark:bg-[#FC9390]/22 dark:text-[#FEE3CA]",
  "border-[#F06E95]/45 bg-[#F06E95]/16 text-[#852142] dark:border-[#F06E95]/50 dark:bg-[#F06E95]/22 dark:text-[#FFD6E2]",
  "border-[#6999A1]/40 bg-[#FEE3CA]/50 text-[#2E4F55] dark:border-[#FEE3CA]/30 dark:bg-[#FEE3CA]/14 dark:text-[#FEE3CA]",
];

function getCoursePalette(index: number, hasConflict: boolean) {
  if (hasConflict) {
    return "border-[#F06E95]/75 bg-[#F06E95]/18 text-[#852142] ring-1 ring-[#F06E95]/35 dark:border-[#F06E95]/75 dark:bg-[#F06E95]/28 dark:text-[#FFE0EA]";
  }
  return BLOCK_PALETTES[index % BLOCK_PALETTES.length];
}

interface DayEvent {
  course: Course;
  courseIdx: number;
  slot: ScheduleSlot;
  key: string;
}

interface PositionedEvent extends DayEvent {
  col: number;
  totalCols: number;
}

/** Lay out overlapping events in the same day side-by-side (Google Calendar style). */
function layoutDayEvents(events: DayEvent[]): PositionedEvent[] {
  const sorted = [...events].sort(
    (a, b) => a.slot.startHour - b.slot.startHour || a.slot.endHour - b.slot.endHour
  );

  const positioned: PositionedEvent[] = [];
  // Build connected overlap clusters
  let cluster: DayEvent[] = [];
  let clusterMaxEnd = -1;

  const flushCluster = () => {
    if (cluster.length === 0) return;
    const colEnds: number[] = [];
    const assigned: { ev: DayEvent; col: number }[] = [];

    for (const ev of cluster) {
      let placed = -1;
      for (let c = 0; c < colEnds.length; c++) {
        if (colEnds[c] <= ev.slot.startHour) {
          placed = c;
          colEnds[c] = ev.slot.endHour;
          break;
        }
      }
      if (placed === -1) {
        placed = colEnds.length;
        colEnds.push(ev.slot.endHour);
      }
      assigned.push({ ev, col: placed });
    }

    const totalCols = Math.max(1, colEnds.length);
    for (const item of assigned) {
      positioned.push({ ...item.ev, col: item.col, totalCols });
    }
    cluster = [];
    clusterMaxEnd = -1;
  };

  for (const ev of sorted) {
    if (cluster.length === 0 || ev.slot.startHour < clusterMaxEnd) {
      cluster.push(ev);
      clusterMaxEnd = Math.max(clusterMaxEnd, ev.slot.endHour);
    } else {
      flushCluster();
      cluster.push(ev);
      clusterMaxEnd = ev.slot.endHour;
    }
  }
  flushCluster();

  return positioned;
}

export function TimetableView() {
  const { enrolledCourses, setSelectedCourse } = useLoad();

  const totalHeight = (END_HOUR - START_HOUR) * ROW_HEIGHT;

  if (enrolledCourses.length === 0) {
    return (
      <section
        aria-label="Weekly timetable"
        className="animate-fade-up card-surface mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/70 px-6 py-16 text-center"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-background-subtle text-foreground-subtle">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
            <line x1="16" x2="16" y1="2" y2="6" />
            <line x1="8" x2="8" y1="2" y2="6" />
            <line x1="3" x2="21" y1="10" y2="10" />
          </svg>
        </div>
        <h3 className="mt-4 text-base font-semibold text-foreground">
          Your weekly timetable is empty
        </h3>
        <p className="mt-1 max-w-sm text-sm text-foreground-muted">
          Enroll in courses from the catalog to visualize your Monday–Saturday
          class schedule and detect time overlaps automatically.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Weekly timetable"
      className="animate-fade-up card-surface mt-6 overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Weekly Class Timetable
          </h3>
          <p className="text-xs text-foreground-subtle">
            Click any class block to inspect schedule details and room.
          </p>
        </div>
        <span className="text-xs font-medium text-foreground-muted tabular-nums">
          {enrolledCourses.length}{" "}
          {enrolledCourses.length === 1 ? "course" : "courses"} scheduled
        </span>
      </div>

      {/* Mobile Agenda View (phones < md) — clean vertical day cards, zero horizontal scroll */}
      <div className="divide-y divide-border/70 md:hidden">
        {DAYS.map((day) => {
          const dayItems = enrolledCourses
            .flatMap((course, courseIdx) =>
              course.schedule
                .filter((slot) => slot.day === day)
                .map((slot, slotIdx) => ({
                  course,
                  courseIdx,
                  slot,
                  key: `m-${course.id}-${day}-${slotIdx}`,
                }))
            )
            .sort((a, b) => a.slot.startHour - b.slot.startHour);

          if (dayItems.length === 0) return null;

          return (
            <div key={day} className="p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                  {day}
                </span>
                <span className="text-[11px] font-medium text-foreground-subtle">
                  {dayItems.length}{" "}
                  {dayItems.length === 1 ? "session" : "sessions"}
                </span>
              </div>
              <div className="space-y-2">
                {dayItems.map(({ course, courseIdx, slot, key }) => {
                  const hasConflict =
                    getCourseConflicts(course, enrolledCourses).length > 0 &&
                    dayItems.some(
                      (other) =>
                        other.course.id !== course.id &&
                        slotsOverlap(other.slot, slot)
                    );
                  const palette = getCoursePalette(courseIdx, hasConflict);

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedCourse(course)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-l-[3px] px-3 py-2.5 text-left transition-all active:scale-[0.99] ${palette}`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-bold">
                            {course.code}
                          </span>
                          <span className="rounded bg-black/10 px-1.5 py-0.5 font-mono text-[10px] font-bold dark:bg-white/15">
                            {course.section}
                          </span>
                          {slot.type && (
                            <span className="rounded bg-black/10 px-1.5 py-0.5 text-[10px] font-bold uppercase dark:bg-white/15">
                              {slot.type}
                            </span>
                          )}
                          {hasConflict && (
                            <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                              Conflict
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate text-sm font-semibold">
                          {course.title}
                        </p>
                        <p className="mt-0.5 text-xs opacity-80 tabular-nums">
                          {formatHour(slot.startHour)} –{" "}
                          {formatHour(slot.endHour)} ·{" "}
                          {slot.room ?? course.room}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop & Tablet Weekly Grid (md+) */}
      <div className="hidden overflow-x-auto md:block">
        <div className="min-w-[740px] p-4">
          {/* Day headers */}
          <div className="grid grid-cols-[64px_repeat(6,minmax(0,1fr))] border-b border-border pb-2.5">
            <div className="text-[11px] font-medium uppercase tracking-wider text-foreground-subtle">
              Time
            </div>
            {DAYS.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-semibold tracking-wide text-foreground"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Time grid */}
          <div
            className="relative mt-2 grid grid-cols-[64px_repeat(6,minmax(0,1fr))]"
            style={{ height: `${totalHeight}px` }}
          >
            {/* Horizontal hour guide lines */}
            {TIME_TICKS.map((hour) => (
              <div
                key={hour}
                className="pointer-events-none absolute inset-x-0 flex items-start"
                style={{ top: `${(hour - START_HOUR) * ROW_HEIGHT}px` }}
              >
                <span className="w-16 -translate-y-2 pr-2.5 text-right text-[11px] font-medium text-foreground-subtle tabular-nums">
                  {formatHour(hour)}
                </span>
                <div className="h-px flex-1 bg-border/80" />
              </div>
            ))}

            {/* Empty time gutter */}
            <div />

            {/* Day columns */}
            {DAYS.map((day: DayOfWeek) => {
              const rawEvents: DayEvent[] = enrolledCourses.flatMap(
                (course, courseIdx) =>
                  course.schedule
                    .filter((slot) => slot.day === day)
                    .map((slot, slotIdx) => ({
                      course,
                      courseIdx,
                      slot,
                      key: `${course.id}-${day}-${slotIdx}`,
                    }))
              );

              const positionedEvents = layoutDayEvents(rawEvents);

              return (
                <div
                  key={day}
                  className="relative border-l border-border/60 px-1"
                >
                  {positionedEvents.map(
                    ({ course, courseIdx, slot, key, col, totalCols }) => {
                      const top = Math.max(
                        0,
                        (slot.startHour - START_HOUR) * ROW_HEIGHT
                      );
                      const height = Math.max(
                        34,
                        (slot.endHour - slot.startHour) * ROW_HEIGHT - 4
                      );
                      const hasConflict =
                        getCourseConflicts(course, enrolledCourses).length > 0 &&
                        rawEvents.some(
                          (other) =>
                            other.course.id !== course.id &&
                            slotsOverlap(other.slot, slot)
                        );
                      const palette = getCoursePalette(courseIdx, hasConflict);
                      const widthPct = 100 / totalCols;
                      const leftPct = col * widthPct;

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedCourse(course)}
                          style={{
                            top: `${top + 2}px`,
                            height: `${height}px`,
                            left: `calc(${leftPct}% + 3px)`,
                            width: `calc(${widthPct}% - 6px)`,
                            animationDelay: `${courseIdx * 60}ms`,
                          }}
                          className={`animate-block-in group absolute flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-l-[3px] p-1.5 text-left transition-all duration-200 ease-out hover:z-20 hover:scale-[1.03] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${palette}`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className="truncate font-mono text-[10px] font-bold">
                                {course.code}
                              </span>
                              <div className="flex shrink-0 items-center gap-1">
                                {slot.type && (
                                  <span className="rounded bg-black/10 px-1 py-0.5 text-[8px] font-bold uppercase dark:bg-white/15">
                                    {slot.type}
                                  </span>
                                )}
                                {hasConflict && (
                                  <span className="rounded bg-rose-600 px-1 py-0.5 text-[8px] font-bold uppercase text-white">
                                    !
                                  </span>
                                )}
                              </div>
                            </div>
                            <p className="mt-0.5 truncate text-[11px] font-semibold leading-tight">
                              {course.title}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-1 truncate text-[10px] opacity-80">
                            <span className="truncate">
                              {slot.room ?? course.room}
                            </span>
                            <span className="shrink-0 font-mono font-semibold">
                              {course.section}
                            </span>
                          </div>
                        </button>
                      );
                    }
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
