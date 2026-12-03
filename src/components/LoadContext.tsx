"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  type Course,
  type PlanId,
  type TermId,
  getAllScheduleConflicts,
  getCourseConflicts,
  resolveCourseWithOption,
} from "@/data/courses";
import {
  getAllCatalogCourses,
  getPlanKey,
  getPlannerServerSnapshot,
  getPlannerSnapshot,
  subscribePlannerStore,
  updatePlannerState,
} from "@/lib/plannerStore";

export const MAX_UNITS = 12;
export const MIN_FULL_TIME_UNITS = 6;

export interface ToastItem {
  id: string;
  message: string;
  variant: "success" | "warning" | "error";
  undo?: () => void;
}

interface LoadContextValue {
  activeTerm: TermId;
  setActiveTerm: (term: TermId) => void;
  activePlan: PlanId;
  setActivePlan: (plan: PlanId) => void;
  duplicatePlanToOther: () => void;
  termCourses: Course[];
  enrolledCourses: Course[];
  total: number;
  maxUnits: number;
  minFullTimeUnits: number;
  conflicts: Array<[Course, Course]>;
  completedCodes: string[];
  toggleCompletedCode: (code: string) => void;
  enforceCap: boolean;
  toggleEnforceCap: () => void;
  isEnrolled: (idOrCode: string) => boolean;
  toggleCourse: (course: Course) => void;
  removeCourse: (idOrCode: string) => void;
  clearAll: () => void;
  selectedOptions: Record<string, string>;
  selectScheduleOption: (courseId: string, optionId: string) => void;
  addCustomCourse: (course: Omit<Course, "id" | "isCustom">) => void;
  updateCustomCourse: (course: Course) => void;
  deleteCustomCourse: (id: string) => void;
  selectedCourse: Course | null;
  setSelectedCourse: (course: Course | null) => void;
  isCourseModalOpen: boolean;
  editingCourse: Course | null;
  openAddCourseModal: () => void;
  openEditCourseModal: (course: Course) => void;
  closeCourseModal: () => void;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (
    message: string,
    variant?: ToastItem["variant"],
    undo?: () => void
  ) => void;
}

const LoadCtx = createContext<LoadContextValue>({
  activeTerm: "term-1",
  setActiveTerm: () => {},
  activePlan: "plan-a",
  setActivePlan: () => {},
  duplicatePlanToOther: () => {},
  termCourses: [],
  enrolledCourses: [],
  total: 0,
  maxUnits: MAX_UNITS,
  minFullTimeUnits: MIN_FULL_TIME_UNITS,
  conflicts: [],
  completedCodes: [],
  toggleCompletedCode: () => {},
  enforceCap: false,
  toggleEnforceCap: () => {},
  isEnrolled: () => false,
  toggleCourse: () => {},
  removeCourse: () => {},
  clearAll: () => {},
  selectedOptions: {},
  selectScheduleOption: () => {},
  addCustomCourse: () => {},
  updateCustomCourse: () => {},
  deleteCustomCourse: () => {},
  selectedCourse: null,
  setSelectedCourse: () => {},
  isCourseModalOpen: false,
  editingCourse: null,
  openAddCourseModal: () => {},
  openEditCourseModal: () => {},
  closeCourseModal: () => {},
  toasts: [],
  dismissToast: () => {},
  pushToast: () => {},
});

export const useLoad = () => useContext(LoadCtx);

export function LoadProvider({ children }: { children: ReactNode }) {
  const store = useSyncExternalStore(
    subscribePlannerStore,
    getPlannerSnapshot,
    getPlannerServerSnapshot
  );

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimers.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (
      message: string,
      variant: ToastItem["variant"] = "success",
      undo?: () => void
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, variant, undo }]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, 4500);
      toastTimers.current.set(id, timer);
    },
    [dismissToast]
  );

  const allCourses = useMemo(
    () =>
      getAllCatalogCourses(store).map((c) =>
        resolveCourseWithOption(c, store.selectedOptions[c.id])
      ),
    [store]
  );

  const termCourses = useMemo(
    () => allCourses.filter((c) => c.term === "term-1" || c.isCustom),
    [allCourses]
  );

  const planKey = getPlanKey("term-1", "plan-a");

  const enrolledIds = useMemo(
    () => store.enrollments[planKey] ?? [],
    [store.enrollments, planKey]
  );

  const enrolledCourses = useMemo(() => {
    const idSet = new Set(enrolledIds);
    return termCourses.filter((c) => idSet.has(c.id));
  }, [termCourses, enrolledIds]);

  const total = useMemo(
    () => enrolledCourses.reduce((sum, c) => sum + c.units, 0),
    [enrolledCourses]
  );

  const conflicts = useMemo(
    () => getAllScheduleConflicts(enrolledCourses),
    [enrolledCourses]
  );

  const selectedCourse = useMemo(
    () =>
      selectedCourseId
        ? allCourses.find((c) => c.id === selectedCourseId) ?? null
        : null,
    [allCourses, selectedCourseId]
  );

  const setSelectedCourse = useCallback((course: Course | null) => {
    setSelectedCourseId(course ? course.id : null);
  }, []);

  const setActiveTerm = useCallback((term: TermId) => {
    updatePlannerState((prev) => ({ ...prev, activeTerm: term }));
    setSelectedCourseId(null);
  }, []);

  const setActivePlan = useCallback((plan: PlanId) => {
    updatePlannerState((prev) => ({ ...prev, activePlan: plan }));
  }, []);

  const duplicatePlanToOther = useCallback(() => {
    const otherPlan: PlanId = store.activePlan === "plan-a" ? "plan-b" : "plan-a";
    const fromKey = getPlanKey(store.activeTerm, store.activePlan);
    const toKey = getPlanKey(store.activeTerm, otherPlan);
    const previousTarget = store.enrollments[toKey] ?? [];

    updatePlannerState((prev) => ({
      ...prev,
      enrollments: {
        ...prev.enrollments,
        [toKey]: [...(prev.enrollments[fromKey] ?? [])],
      },
    }));

    pushToast(
      `Copied to ${otherPlan === "plan-a" ? "Plan A" : "Plan B"}`,
      "success",
      () => {
        updatePlannerState((prev) => ({
          ...prev,
          enrollments: { ...prev.enrollments, [toKey]: previousTarget },
        }));
      }
    );
  }, [store.activePlan, store.activeTerm, store.enrollments, pushToast]);

  const isEnrolled = useCallback(
    (idOrCode: string) =>
      enrolledCourses.some((c) => c.id === idOrCode || c.code === idOrCode),
    [enrolledCourses]
  );

  const toggleCourse = useCallback(
    (course: Course) => {
      const key = getPlanKey("term-1", "plan-a");
      const currentIds = store.enrollments[key] ?? [];
      const alreadyIn = currentIds.includes(course.id);

      const nextIds = alreadyIn
        ? currentIds.filter((id) => id !== course.id)
        : [...currentIds, course.id];

      updatePlannerState((prev) => ({
        ...prev,
        enrollments: { ...prev.enrollments, [key]: nextIds },
      }));

      if (alreadyIn) {
        pushToast(`Dropped ${course.code}`, "warning", () => {
          updatePlannerState((prev) => ({
            ...prev,
            enrollments: {
              ...prev.enrollments,
              [key]: [...(prev.enrollments[key] ?? []), course.id],
            },
          }));
        });
      } else {
        const overlapping = getCourseConflicts(course, enrolledCourses);
        const msg =
          overlapping.length > 0
            ? `Enrolled in ${course.code} (conflicts with ${overlapping[0].code})`
            : `Enrolled in ${course.code} (+${course.units}u)`;
        pushToast(msg, overlapping.length > 0 ? "warning" : "success", () => {
          updatePlannerState((prev) => ({
            ...prev,
            enrollments: {
              ...prev.enrollments,
              [key]: (prev.enrollments[key] ?? []).filter(
                (id) => id !== course.id
              ),
            },
          }));
        });
      }
    },
    [store.enrollments, enrolledCourses, pushToast]
  );

  const removeCourse = useCallback(
    (idOrCode: string) => {
      const target = enrolledCourses.find(
        (c) => c.id === idOrCode || c.code === idOrCode
      );
      if (target) toggleCourse(target);
    },
    [enrolledCourses, toggleCourse]
  );

  const clearAll = useCallback(() => {
    const key = getPlanKey("term-1", "plan-a");
    const previousIds = store.enrollments[key] ?? [];
    if (previousIds.length === 0) return;

    updatePlannerState((prev) => ({
      ...prev,
      enrollments: { ...prev.enrollments, [key]: [] },
    }));

    pushToast(
      `Cleared ${previousIds.length} enrolled ${previousIds.length === 1 ? "course" : "courses"}`,
      "warning",
      () => {
        updatePlannerState((prev) => ({
          ...prev,
          enrollments: { ...prev.enrollments, [key]: previousIds },
        }));
      }
    );
  }, [store.enrollments, pushToast]);

  const selectScheduleOption = useCallback(
    (courseId: string, optionId: string) => {
      updatePlannerState((prev) => ({
        ...prev,
        selectedOptions: {
          ...prev.selectedOptions,
          [courseId]: optionId,
        },
      }));
    },
    []
  );

  const toggleCompletedCode = useCallback((code: string) => {
    const upper = code.toUpperCase();
    updatePlannerState((prev) => {
      const exists = prev.completedCodes.includes(upper);
      return {
        ...prev,
        completedCodes: exists
          ? prev.completedCodes.filter((c) => c !== upper)
          : [...prev.completedCodes, upper],
      };
    });
  }, []);

  const toggleEnforceCap = useCallback(() => {
    updatePlannerState((prev) => ({ ...prev, enforceCap: !prev.enforceCap }));
  }, []);

  const addCustomCourse = useCallback(
    (courseData: Omit<Course, "id" | "isCustom">) => {
      const newCourse: Course = {
        ...courseData,
        id: `custom-${Date.now()}`,
        isCustom: true,
      };
      updatePlannerState((prev) => ({
        ...prev,
        customCourses: [...prev.customCourses, newCourse],
      }));
      pushToast(`Added custom course ${newCourse.code}`, "success");
    },
    [pushToast]
  );

  const updateCustomCourse = useCallback(
    (updated: Course) => {
      updatePlannerState((prev) => ({
        ...prev,
        customCourses: prev.customCourses.map((c) =>
          c.id === updated.id ? updated : c
        ),
      }));
      pushToast(`Updated ${updated.code}`, "success");
    },
    [pushToast]
  );

  const deleteCustomCourse = useCallback(
    (id: string) => {
      const target = store.customCourses.find((c) => c.id === id);
      updatePlannerState((prev) => {
        const cleanedEnrollments: Record<string, string[]> = {};
        for (const [k, ids] of Object.entries(prev.enrollments)) {
          cleanedEnrollments[k] = ids.filter((cid) => cid !== id);
        }
        return {
          ...prev,
          customCourses: prev.customCourses.filter((c) => c.id !== id),
          enrollments: cleanedEnrollments,
        };
      });
      if (selectedCourseId === id) setSelectedCourseId(null);
      if (target) {
        pushToast(`Deleted ${target.code}`, "warning");
      }
    },
    [store.customCourses, selectedCourseId, pushToast]
  );

  const openAddCourseModal = useCallback(() => {
    setEditingCourse(null);
    setIsCourseModalOpen(true);
  }, []);

  const openEditCourseModal = useCallback((course: Course) => {
    setEditingCourse(course);
    setIsCourseModalOpen(true);
  }, []);

  const closeCourseModal = useCallback(() => {
    setIsCourseModalOpen(false);
    setEditingCourse(null);
  }, []);

  const value = useMemo(
    () => ({
      activeTerm: store.activeTerm,
      setActiveTerm,
      activePlan: store.activePlan,
      setActivePlan,
      duplicatePlanToOther,
      termCourses,
      enrolledCourses,
      total,
      maxUnits: MAX_UNITS,
      minFullTimeUnits: MIN_FULL_TIME_UNITS,
      conflicts,
      completedCodes: store.completedCodes,
      toggleCompletedCode,
      enforceCap: store.enforceCap,
      toggleEnforceCap,
      isEnrolled,
      toggleCourse,
      removeCourse,
      clearAll,
      selectedOptions: store.selectedOptions,
      selectScheduleOption,
      addCustomCourse,
      updateCustomCourse,
      deleteCustomCourse,
      selectedCourse,
      setSelectedCourse,
      isCourseModalOpen,
      editingCourse,
      openAddCourseModal,
      openEditCourseModal,
      closeCourseModal,
      toasts,
      dismissToast,
      pushToast,
    }),
    [
      store.activeTerm,
      store.activePlan,
      store.completedCodes,
      store.enforceCap,
      setActiveTerm,
      setActivePlan,
      duplicatePlanToOther,
      termCourses,
      enrolledCourses,
      total,
      conflicts,
      toggleCompletedCode,
      toggleEnforceCap,
      isEnrolled,
      toggleCourse,
      removeCourse,
      clearAll,
      store.selectedOptions,
      selectScheduleOption,
      addCustomCourse,
      updateCustomCourse,
      deleteCustomCourse,
      selectedCourse,
      setSelectedCourse,
      isCourseModalOpen,
      editingCourse,
      openAddCourseModal,
      openEditCourseModal,
      closeCourseModal,
      toasts,
      dismissToast,
      pushToast,
    ]
  );

  return <LoadCtx.Provider value={value}>{children}</LoadCtx.Provider>;
}

function getLoadStatus(total: number, max: number) {
  if (total === 0) {
    return {
      label: "Ready to Plan",
      badgeClass:
        "border-border bg-background-subtle text-foreground-muted",
      barClass: "from-[#9295C0] to-[#AB82A4]",
      glowClass: "from-[#FEE3CA]/40 via-[#AB82A4]/15 to-transparent dark:from-[#AB82A4]/20 dark:via-[#9295C0]/10",
      dotClass: "bg-foreground-subtle",
    };
  }
  if (total > max) {
    return {
      label: "Overload",
      badgeClass:
        "border-[#F06E95]/40 bg-[#F06E95]/12 text-[#B8325C] dark:text-[#F06E95]",
      barClass: "from-[#F06E95] to-[#FC9390]",
      glowClass: "from-[#F06E95]/25 via-[#FC9390]/15 to-transparent",
      dotClass: "bg-[#F06E95]",
    };
  }
  if (total >= max - 2) {
    return {
      label: "Near Capacity",
      badgeClass:
        "border-[#FC9390]/45 bg-[#FEE3CA]/70 text-[#9B413E] dark:bg-[#FC9390]/15 dark:text-[#FEE3CA]",
      barClass: "from-[#FC9390] to-[#FEE3CA]",
      glowClass: "from-[#FC9390]/25 via-[#FEE3CA]/20 to-transparent",
      dotClass: "bg-[#FC9390]",
    };
  }
  if (total >= 6) {
    return {
      label: "Balanced Load",
      badgeClass:
        "border-[#6999A1]/40 bg-[#6999A1]/15 text-[#2F5F67] dark:text-[#8FC2CA]",
      barClass: "from-[#6999A1] to-[#9295C0]",
      glowClass: "from-[#6999A1]/22 via-[#9295C0]/12 to-transparent",
      dotClass: "bg-[#6999A1]",
    };
  }
  return {
    label: "Light Load",
    badgeClass:
      "border-[#9295C0]/40 bg-[#9295C0]/15 text-[#494C7A] dark:text-[#B9BCE2]",
    barClass: "from-[#9295C0] via-[#AB82A4] to-[#F06E95]",
    glowClass: "from-[#9295C0]/20 via-[#AB82A4]/12 to-transparent",
    dotClass: "bg-[#9295C0]",
  };
}

export function LoadSummary() {
  const {
    total,
    maxUnits,
    enrolledCourses,
    conflicts,
    clearAll,
  } = useLoad();

  const percentage = Math.min((total / maxUnits) * 100, 100);
  const displayPercent = Math.round((total / maxUnits) * 100);
  const remaining = maxUnits - total;
  const isOver = total > maxUnits;
  const status = getLoadStatus(total, maxUnits);

  return (
    <section
      aria-label="Course load summary"
      className="animate-fade-up card-surface relative overflow-hidden rounded-2xl border border-border bg-surface p-5 transition-colors duration-200 sm:p-6"
    >
      {/* Subtle dynamic ambient glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-24 -right-24 h-60 w-60 rounded-full bg-gradient-to-br blur-3xl transition-all duration-500 ${status.glowClass}`}
      />

      {/* Top row: Title, status pill & clear */}
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold uppercase tracking-widest text-foreground-subtle">
            Term Credit Load
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${status.badgeClass}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
              aria-hidden="true"
            />
            {status.label}
          </span>
        </div>

        <div className="no-print flex flex-wrap items-center gap-3">
          {enrolledCourses.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="cursor-pointer rounded-lg border border-transparent px-2.5 py-1 text-xs font-medium text-foreground-muted transition-colors hover:border-rose-500/20 hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:hover:text-rose-400"
            >
              Clear selection
            </button>
          )}
        </div>
      </div>

      {/* Metrics row */}
      <div className="relative mt-5 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="flex items-baseline gap-2.5">
          <span className="bg-gradient-to-br from-foreground to-foreground/75 bg-clip-text text-4xl font-bold tracking-tight text-transparent tabular-nums sm:text-5xl">
            {total}
          </span>
          <span className="text-base font-medium text-foreground-subtle tabular-nums sm:text-lg">
            / {maxUnits} units
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          <div className="rounded-xl border border-[#6999A1]/25 bg-background-subtle/80 px-3.5 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#6999A1]/50">
            <p className="text-[11px] font-medium uppercase tracking-wider text-foreground-subtle">
              Courses
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground tabular-nums">
              {enrolledCourses.length}
              <span className="ml-1 font-normal text-foreground-subtle">
                active
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-[#9295C0]/25 bg-background-subtle/80 px-3.5 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9295C0]/50">
            <p className="text-[11px] font-medium uppercase tracking-wider text-foreground-subtle">
              {isOver ? "Excess" : "Remaining"}
            </p>
            <p
              className={`mt-1 text-sm font-semibold tabular-nums ${
                isOver
                  ? "text-[#C23B67] dark:text-[#F06E95]"
                  : "text-foreground"
              }`}
            >
              {isOver ? `+${Math.abs(remaining)}` : remaining}
              <span className="ml-1 font-normal text-foreground-subtle">
                units
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-[#AB82A4]/25 bg-background-subtle/80 px-3.5 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#AB82A4]/50">
            <p className="text-[11px] font-medium uppercase tracking-wider text-foreground-subtle">
              Capacity
            </p>
            <p
              className={`mt-1 text-sm font-semibold tabular-nums ${
                isOver
                  ? "text-[#C23B67] dark:text-[#F06E95]"
                  : "text-foreground"
              }`}
            >
              {displayPercent}%
            </p>
          </div>

          <div className="rounded-xl border border-[#FC9390]/30 bg-background-subtle/80 px-3.5 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F06E95]/50">
            <p className="text-[11px] font-medium uppercase tracking-wider text-foreground-subtle">
              Schedule
            </p>
            <p
              className={`mt-1 text-sm font-semibold tabular-nums ${
                conflicts.length > 0
                  ? "text-[#C23B67] dark:text-[#F06E95]"
                  : "text-[#3B6F78] dark:text-[#8FC2CA]"
              }`}
            >
              {conflicts.length === 0
                ? "Clear"
                : `${conflicts.length} ${conflicts.length === 1 ? "conflict" : "conflicts"}`}
            </p>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative mt-6">
        <div
          role="progressbar"
          aria-valuenow={total}
          aria-valuemin={0}
          aria-valuemax={maxUnits}
          aria-label="Enrolled units progress"
          className="relative h-3 w-full overflow-hidden rounded-full bg-background-subtle p-0.5 ring-1 ring-inset ring-border"
        >
          <div
            className={`relative h-full overflow-hidden rounded-full bg-gradient-to-r transition-all duration-500 ease-out ${status.barClass} ${
              total > 0 ? "progress-shimmer" : ""
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-foreground-subtle tabular-nums">
          <span>0</span>
          <span>4</span>
          <span>8</span>
          <span>{maxUnits} max</span>
        </div>
      </div>

      {/* Contextual banners: Over limit or Conflicts */}
      <div className="relative mt-4 flex flex-col gap-2.5 empty:hidden">
        {isOver && (
          <div
            role="alert"
            className="animate-fade-in flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 sm:text-sm dark:text-rose-300"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" x2="12" y1="8" y2="12" />
              <line x1="12" x2="12.01" y1="16" y2="16" />
            </svg>
            <span>
              Over the {maxUnits}-unit limit by {total - maxUnits}{" "}
              {total - maxUnits === 1 ? "unit" : "units"}. Drop a course to stay
              within the maximum load.
            </span>
          </div>
        )}

        {conflicts.length > 0 && (
          <div
            role="alert"
            className="animate-fade-in flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 sm:text-sm dark:text-rose-300"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
            </svg>
            <span>
              Schedule conflict detected:{" "}
              {conflicts
                .map(([a, b]) => `${a.code} overlaps with ${b.code}`)
                .join(" · ")}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
