"use client";

import { useState, useEffect, type FormEvent } from "react";
import {
  DAYS,
  type Course,
  type CourseIconType,
  type DayOfWeek,
} from "@/data/courses";
import { useLoad } from "./LoadContext";

export function CourseFormModal() {
  const { isCourseModalOpen, editingCourse, closeCourseModal } = useLoad();

  useEffect(() => {
    if (!isCourseModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCourseModal();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isCourseModalOpen, closeCourseModal]);

  if (!isCourseModalOpen) return null;

  return (
    <CourseFormModalContent
      key={editingCourse?.id ?? "new-course"}
      editingCourse={editingCourse}
    />
  );
}

function CourseFormModalContent({
  editingCourse,
}: {
  editingCourse: Course | null;
}) {
  const {
    closeCourseModal,
    activeTerm,
    addCustomCourse,
    updateCustomCourse,
  } = useLoad();

  const [code, setCode] = useState(editingCourse?.code ?? "");
  const [title, setTitle] = useState(editingCourse?.title ?? "");
  const [units, setUnits] = useState(editingCourse?.units ?? 3);
  const [department, setDepartment] = useState(
    editingCourse?.department ?? "Computer Engineering"
  );
  const [section, setSection] = useState(editingCourse?.section ?? "H1");
  const [classType, setClassType] = useState<"LEC" | "LAB" | "LEC + LAB">(
    editingCourse?.classType ?? "LEC"
  );
  const [instructor, setInstructor] = useState(
    editingCourse?.instructor ?? "TBA"
  );
  const [room, setRoom] = useState(editingCourse?.room ?? "TBA");
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>(
    editingCourse?.schedule.map((s) => s.day) ?? ["Mon", "Wed"]
  );
  const [startHour, setStartHour] = useState(
    editingCourse?.schedule[0]?.startHour ?? 10
  );
  const [endHour, setEndHour] = useState(
    editingCourse?.schedule[0]?.endHour ?? 11.5
  );
  const [description, setDescription] = useState(
    editingCourse?.description ?? ""
  );
  const [icon] = useState<CourseIconType>(editingCourse?.icon ?? "code");
  const [error, setError] = useState("");

  const toggleDay = (day: DayOfWeek) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const cleanTitle = title.trim();
    if (!cleanCode || !cleanTitle) {
      setError("Course code and title are required.");
      return;
    }
    if (endHour <= startHour) {
      setError("End time must be later than start time.");
      return;
    }

    const schedule = selectedDays.map((day) => ({
      day,
      startHour,
      endHour,
    }));

    const payload: Omit<Course, "id" | "isCustom"> = {
      code: cleanCode,
      title: cleanTitle,
      units,
      department: department.trim() || "General Studies",
      description:
        description.trim() ||
        "Custom course added to your academic term schedule.",
      icon,
      term: editingCourse ? editingCourse.term : activeTerm,
      section: section.trim() || "H1",
      classType,
      instructor: instructor.trim() || "TBA",
      room: room.trim() || "GLE703",
      seatsTaken: editingCourse ? editingCourse.seatsTaken : 10,
      seatsTotal: editingCourse ? editingCourse.seatsTotal : 30,
      schedule,
    };

    if (editingCourse) {
      updateCustomCourse({ ...payload, id: editingCourse.id, isCustom: true });
    } else {
      addCustomCourse(payload);
    }
    closeCourseModal();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={closeCourseModal}
      />

      <div className="animate-modal-in card-surface relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2
              id="course-modal-title"
              className="text-lg font-bold tracking-tight text-foreground"
            >
              {editingCourse ? "Edit Custom Course" : "Add Custom Course"}
            </h2>
            <p className="text-xs text-foreground-subtle">
              Saved automatically to your browser for this term.
            </p>
          </div>
          <button
            type="button"
            onClick={closeCourseModal}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-border bg-background-subtle text-foreground-muted hover:text-foreground"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-foreground-muted">
                Course Code *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. CPE410"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background-subtle/70 px-3 py-2 font-mono text-sm text-foreground focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground-muted">
                Units (1–6) *
              </label>
              <input
                type="number"
                min={1}
                max={6}
                required
                value={units}
                onChange={(e) => setUnits(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-border bg-background-subtle/70 px-3 py-2 text-sm text-foreground tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground-muted">
              Course Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Embedded Systems"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background-subtle/70 px-3 py-2 text-sm text-foreground focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-foreground-muted">
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background-subtle/70 px-3 py-2 text-sm text-foreground focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground-muted">
                Section
              </label>
              <input
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background-subtle/70 px-3 py-2 text-sm text-foreground focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground-muted">
                Format
              </label>
              <select
                value={classType}
                onChange={(e) =>
                  setClassType(e.target.value as "LEC" | "LAB" | "LEC + LAB")
                }
                className="mt-1 w-full rounded-xl border border-border bg-background-subtle/70 px-3 py-2 text-sm text-foreground focus:border-indigo-500 focus:outline-none"
              >
                <option value="LEC">LEC</option>
                <option value="LAB">LAB</option>
                <option value="LEC + LAB">LEC + LAB</option>
              </select>
            </div>
          </div>

          {/* Days & Time */}
          <div>
            <label className="block text-xs font-medium text-foreground-muted">
              Class Days
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {DAYS.map((day) => {
                const active = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all ${
                      active
                        ? "border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                        : "border-border bg-background-subtle text-foreground-muted hover:text-foreground"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-foreground-muted">
                Start Time
              </label>
              <select
                value={startHour}
                onChange={(e) => setStartHour(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-border bg-background-subtle/70 px-3 py-2 text-sm text-foreground"
              >
                {Array.from({ length: 27 }, (_, i) => 7.5 + i * 0.5).map((h) => (
                  <option key={h} value={h}>
                    {Math.floor(h) % 12 === 0 ? 12 : Math.floor(h) % 12}:
                    {h % 1 === 0.5 ? "30" : "00"} {h >= 12 ? "PM" : "AM"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground-muted">
                End Time
              </label>
              <select
                value={endHour}
                onChange={(e) => setEndHour(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-border bg-background-subtle/70 px-3 py-2 text-sm text-foreground"
              >
                {Array.from({ length: 27 }, (_, i) => 8 + i * 0.5).map((h) => (
                  <option key={h} value={h}>
                    {Math.floor(h) % 12 === 0 ? 12 : Math.floor(h) % 12}:
                    {h % 1 === 0.5 ? "30" : "00"} {h >= 12 ? "PM" : "AM"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-foreground-muted">
                Instructor
              </label>
              <input
                type="text"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background-subtle/70 px-3 py-2 text-sm text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground-muted">
                Room
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background-subtle/70 px-3 py-2 text-sm text-foreground"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground-muted">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Brief overview of topics covered..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background-subtle/70 px-3 py-2 text-sm text-foreground"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <button
              type="button"
              onClick={closeCourseModal}
              className="cursor-pointer rounded-xl border border-border bg-background-subtle px-4 py-2 text-xs font-semibold text-foreground hover:border-border-strong"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-gradient-to-r from-[#9295C0] via-[#AB82A4] to-[#F06E95] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105"
            >
              {editingCourse ? "Save Changes" : "Add to Catalog"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
