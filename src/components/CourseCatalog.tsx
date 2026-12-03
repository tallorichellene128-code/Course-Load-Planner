"use client";

import { useState, useMemo } from "react";
import CourseCard from "./CourseCard";
import { useLoad } from "./LoadContext";
import { TimetableView } from "./TimetableView";

type FilterTab = "all" | "enrolled" | "available";
type SortOption = "code" | "units-asc" | "units-desc" | "title" | "seats";
type ViewMode = "catalog" | "timetable" | "split";

export function CourseCatalog() {
  const { termCourses, isEnrolled, enrolledCourses, openAddCourseModal } =
    useLoad();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterTab>("all");
  const [sortBy, setSortBy] = useState<SortOption>("code");
  const [viewMode, setViewMode] = useState<ViewMode>("catalog");

  const filteredCourses = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const list = termCourses.filter((course) => {
      const enrolled = isEnrolled(course.id);
      if (filter === "enrolled" && !enrolled) return false;
      if (filter === "available" && enrolled) return false;
      if (!normalized) return true;
      return (
        course.code.toLowerCase().includes(normalized) ||
        course.title.toLowerCase().includes(normalized) ||
        course.department.toLowerCase().includes(normalized) ||
        course.instructor.toLowerCase().includes(normalized)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "units-asc":
          return a.units - b.units || a.code.localeCompare(b.code);
        case "units-desc":
          return b.units - a.units || a.code.localeCompare(b.code);
        case "title":
          return a.title.localeCompare(b.title);
        case "seats":
          return (
            b.seatsTotal - b.seatsTaken - (a.seatsTotal - a.seatsTaken)
          );
        case "code":
        default:
          return a.code.localeCompare(b.code);
      }
    });
  }, [termCourses, query, filter, sortBy, isEnrolled]);

  const counts = {
    all: termCourses.length,
    enrolled: enrolledCourses.length,
    available: termCourses.length - enrolledCourses.length,
  };

  return (
    <section aria-label="Course catalog and timetable" className="mt-8">
      {/* Top Bar: View Switcher + Add Custom Course */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Workspace view"
          className="inline-flex items-center rounded-xl border border-border bg-background-subtle p-1"
        >
          {(
            [
              { id: "catalog", label: "Course Catalog" },
              { id: "timetable", label: "Weekly Timetable" },
              { id: "split", label: "Both Views" },
            ] as { id: ViewMode; label: string }[]
          ).map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setViewMode(mode.id)}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-surface text-foreground shadow-xs ring-1 ring-border"
                    : "text-foreground-muted hover:text-foreground"
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={openAddCourseModal}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#AB82A4]/40 bg-[#AB82A4]/14 px-3.5 py-2 text-xs font-semibold text-[#6B4666] transition-all hover:border-[#F06E95]/50 hover:bg-[#F06E95]/15 hover:text-[#B8325C] dark:text-[#FEE3CA] dark:hover:text-[#F06E95]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.25}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          Add Custom Course
        </button>
      </div>

      {/* Timetable View */}
      {(viewMode === "timetable" || viewMode === "split") && <TimetableView />}

      {/* Catalog Section (Full Catalog View) */}
      {viewMode === "catalog" && (
        <div className="mt-7">
          {/* Filters & Sort Controls */}
          <div className="no-print flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Filter pills */}
            <div
              role="tablist"
              aria-label="Filter courses"
              className="inline-flex items-center rounded-xl border border-border bg-background-subtle p-1"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "enrolled", label: "Enrolled" },
                  { id: "available", label: "Available" },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:flex-initial ${
                      active
                        ? "bg-surface text-foreground shadow-xs ring-1 ring-border"
                        : "text-foreground-muted hover:text-foreground"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="text-[11px] opacity-65 tabular-nums">
                      {counts[tab.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search + Department + Sort */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:w-52 sm:flex-initial">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-subtle"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search code, title, prof..."
                  aria-label="Search courses"
                  className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-3 text-xs text-foreground placeholder:text-foreground-subtle shadow-xs transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <select
                aria-label="Sort courses"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground shadow-xs focus:border-[#AB82A4] focus:outline-none"
              >
                <option value="code">Sort: Code (A–Z)</option>
                <option value="title">Sort: Title (A–Z)</option>
                <option value="units-desc">Sort: Units (High → Low)</option>
                <option value="units-asc">Sort: Units (Low → High)</option>
                <option value="seats">Sort: Most Seats Left</option>
              </select>
            </div>
          </div>

          {/* Course grid or empty state */}
          {filteredCourses.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              {filteredCourses.map((course, idx) => (
                <CourseCard key={course.id} course={course} index={idx} />
              ))}
            </div>
          ) : (
            <div className="card-surface mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background-subtle text-foreground-subtle">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </div>
              <p className="mt-3 text-sm font-semibold text-foreground">
                No matching courses
              </p>
          <p className="mt-1 text-sm text-foreground-muted">
            {filter === "enrolled" && enrolledCourses.length === 0
              ? "You haven't enrolled in any courses yet."
              : "Try adjusting your search or filter criteria."}
          </p>
          {(query || filter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
              className="mt-4 cursor-pointer rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-background-subtle"
            >
              Reset filters
            </button>
          )}
            </div>
          )}
        </div>
      )}

      {/* Enrolled Courses Only (Below Timetable in Both Views) */}
      {viewMode === "split" && (
        <div className="mt-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Enrolled Courses
              </h2>
              <p className="text-sm text-foreground-muted">
                Showing only the courses currently in your schedule.
              </p>
            </div>
            <span className="rounded-full border border-[#6999A1]/35 bg-[#6999A1]/15 px-3 py-1 text-xs font-semibold text-[#2F5F67] tabular-nums dark:text-[#8FC2CA]">
              {enrolledCourses.length}{" "}
              {enrolledCourses.length === 1 ? "course" : "courses"}
            </span>
          </div>

          {enrolledCourses.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              {enrolledCourses.map((course, idx) => (
                <CourseCard key={course.id} course={course} index={idx} />
              ))}
            </div>
          ) : (
            <div className="card-surface mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-12 text-center">
              <p className="text-sm font-semibold text-foreground">
                No enrolled courses yet
              </p>
              <p className="mt-1 text-sm text-foreground-muted">
                Switch to Course Catalog to enroll in courses and see them here.
              </p>
              <button
                type="button"
                onClick={() => setViewMode("catalog")}
                className="mt-4 cursor-pointer rounded-xl border border-[#AB82A4]/40 bg-[#AB82A4]/15 px-4 py-2 text-xs font-semibold text-[#6B4666] transition-colors hover:bg-[#AB82A4]/25 dark:text-[#FEE3CA]"
              >
                Browse Course Catalog
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
