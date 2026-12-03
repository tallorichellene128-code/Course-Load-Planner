import {
  INITIAL_COURSES,
  type Course,
  type PlanId,
  type TermId,
} from "@/data/courses";

const STORAGE_KEY = "planner-state-v2";

export interface PlannerPersistedState {
  activeTerm: TermId;
  activePlan: PlanId;
  /** Keyed by `${termId}:${planId}` -> array of enrolled course IDs */
  enrollments: Record<string, string[]>;
  /** Keyed by course.id -> selected ScheduleOption.id */
  selectedOptions: Record<string, string>;
  customCourses: Course[];
  completedCodes: string[];
  enforceCap: boolean;
}

const DEFAULT_STATE: PlannerPersistedState = {
  activeTerm: "term-1",
  activePlan: "plan-a",
  enrollments: {
    "term-1:plan-a": [],
    "term-1:plan-b": [],
    "term-2:plan-a": [],
    "term-2:plan-b": [],
    "summer:plan-a": [],
    "summer:plan-b": [],
  },
  selectedOptions: {},
  customCourses: [],
  completedCodes: [],
  enforceCap: false,
};

let cachedState: PlannerPersistedState = DEFAULT_STATE;
let hydratedFromStorage = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function hydrateOnce() {
  if (hydratedFromStorage || typeof window === "undefined") return;
  hydratedFromStorage = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<PlannerPersistedState>;
    cachedState = {
      activeTerm:
        parsed.activeTerm === "term-1" ||
        parsed.activeTerm === "term-2" ||
        parsed.activeTerm === "summer"
          ? parsed.activeTerm
          : DEFAULT_STATE.activeTerm,
      activePlan:
        parsed.activePlan === "plan-a" || parsed.activePlan === "plan-b"
          ? parsed.activePlan
          : DEFAULT_STATE.activePlan,
      enrollments:
        parsed.enrollments && typeof parsed.enrollments === "object"
          ? { ...DEFAULT_STATE.enrollments, ...parsed.enrollments }
          : DEFAULT_STATE.enrollments,
      selectedOptions:
        parsed.selectedOptions && typeof parsed.selectedOptions === "object"
          ? parsed.selectedOptions
          : {},
      customCourses: Array.isArray(parsed.customCourses)
        ? parsed.customCourses
        : [],
      completedCodes: Array.isArray(parsed.completedCodes)
        ? parsed.completedCodes
        : [],
      enforceCap: Boolean(parsed.enforceCap),
    };
  } catch {
    cachedState = DEFAULT_STATE;
  }
}

function persist(next: PlannerPersistedState) {
  cachedState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  emit();
}

export function subscribePlannerStore(callback: () => void) {
  listeners.add(callback);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      hydratedFromStorage = false;
      hydrateOnce();
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

export function getPlannerSnapshot(): PlannerPersistedState {
  hydrateOnce();
  return cachedState;
}

export function getPlannerServerSnapshot(): PlannerPersistedState {
  return DEFAULT_STATE;
}

export function updatePlannerState(
  updater: (prev: PlannerPersistedState) => PlannerPersistedState
) {
  hydrateOnce();
  const next = updater(cachedState);
  persist(next);
}

export function getAllCatalogCourses(state: PlannerPersistedState): Course[] {
  return [...INITIAL_COURSES, ...state.customCourses];
}

export function getPlanKey(term: TermId, plan: PlanId): string {
  return `${term}:${plan}`;
}
