export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";

export type CourseIconType =
  | "code"
  | "layers"
  | "terminal"
  | "cpu"
  | "database"
  | "network"
  | "shield"
  | "math";

export type TermId = "term-1" | "term-2" | "summer";
export type PlanId = "plan-a" | "plan-b";

export interface ScheduleSlot {
  day: DayOfWeek;
  startHour: number; // e.g., 9 = 9:00 AM, 13.5 = 1:30 PM
  endHour: number;
  type?: "LEC" | "LAB";
  room?: string;
}

export interface ScheduleOption {
  id: string;
  section: string;
  room: string;
  seatsTaken: number;
  seatsTotal: number;
  schedule: ScheduleSlot[];
}

export interface Course {
  id: string;
  code: string;
  title: string;
  units: number;
  department: string;
  description: string;
  icon: CourseIconType;
  term: TermId;
  section: string;
  classType: "LEC" | "LAB" | "LEC + LAB";
  instructor: string;
  room: string;
  seatsTaken: number;
  seatsTotal: number;
  schedule: ScheduleSlot[];
  scheduleOptions?: ScheduleOption[];
  isCustom?: boolean;
}

export const TERMS: { id: TermId; label: string; subtitle: string }[] = [
  { id: "term-1", label: "Term 1", subtitle: "AY 2026–2027" },
  { id: "term-2", label: "Term 2", subtitle: "AY 2026–2027" },
  { id: "summer", label: "Summer", subtitle: "2027" },
];

export const DAYS: DayOfWeek[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const INITIAL_COURSES: Course[] = [
  {
    id: "c1",
    code: "CPEPE361",
    title: "Software Dev 1",
    units: 3,
    department: "Computer Engineering",
    description:
      "Foundations of modern software engineering, version control workflows, and full-stack application architecture.",
    icon: "code",
    term: "term-1",
    section: "H1",
    classType: "LEC + LAB",
    instructor: "Engr. Mervin John C. Tampus",
    room: "GLE703 / GLE603",
    seatsTaken: 24,
    seatsTotal: 30,
    schedule: [
      { day: "Mon", startHour: 7.5, endHour: 9, type: "LEC", room: "GLE703" },
      { day: "Thu", startHour: 7.5, endHour: 10.5, type: "LAB", room: "GLE603" },
    ],
    scheduleOptions: [
      {
        id: "c1-a",
        section: "H1",
        room: "GLE703 / GLE603",
        seatsTaken: 24,
        seatsTotal: 30,
        schedule: [
          { day: "Mon", startHour: 7.5, endHour: 9, type: "LEC", room: "GLE703" },
          { day: "Thu", startHour: 7.5, endHour: 10.5, type: "LAB", room: "GLE603" },
        ],
      },
      {
        id: "c1-b",
        section: "H2",
        room: "GLE704 / GLE604",
        seatsTaken: 18,
        seatsTotal: 30,
        schedule: [
          { day: "Tue", startHour: 9, endHour: 10.5, type: "LEC", room: "GLE704" },
          { day: "Fri", startHour: 9, endHour: 12, type: "LAB", room: "GLE604" },
        ],
      },
      {
        id: "c1-c",
        section: "H3",
        room: "GLE705 / GLE605",
        seatsTaken: 27,
        seatsTotal: 30,
        schedule: [
          { day: "Mon", startHour: 15, endHour: 16.5, type: "LEC", room: "GLE705" },
          { day: "Thu", startHour: 15, endHour: 18, type: "LAB", room: "GLE605" },
        ],
      },
      {
        id: "c1-d",
        section: "H4",
        room: "GLE703 / GLE606",
        seatsTaken: 12,
        seatsTotal: 30,
        schedule: [
          { day: "Wed", startHour: 18, endHour: 19.5, type: "LEC", room: "GLE703" },
          { day: "Sat", startHour: 18, endHour: 21, type: "LAB", room: "GLE606" },
        ],
      },
    ],
  },
  {
    id: "c2",
    code: "CPE363",
    title: "Software Design",
    units: 3,
    department: "Computer Engineering",
    description:
      "Design patterns, modular decomposition, system modeling, and maintainable interface architecture.",
    icon: "layers",
    term: "term-1",
    section: "H1",
    classType: "LEC + LAB",
    instructor: "Engr. Nash Uriel A. Tapayan",
    room: "GLE703 / GLE603",
    seatsTaken: 28,
    seatsTotal: 30,
    schedule: [
      { day: "Tue", startHour: 7.5, endHour: 9, type: "LEC", room: "GLE703" },
      { day: "Fri", startHour: 7.5, endHour: 10.5, type: "LAB", room: "GLE603" },
    ],
    scheduleOptions: [
      {
        id: "c2-a",
        section: "H1",
        room: "GLE703 / GLE603",
        seatsTaken: 28,
        seatsTotal: 30,
        schedule: [
          { day: "Tue", startHour: 7.5, endHour: 9, type: "LEC", room: "GLE703" },
          { day: "Fri", startHour: 7.5, endHour: 10.5, type: "LAB", room: "GLE603" },
        ],
      },
      {
        id: "c2-b",
        section: "H2",
        room: "GLE704 / GLE604",
        seatsTaken: 19,
        seatsTotal: 30,
        schedule: [
          { day: "Mon", startHour: 10.5, endHour: 12, type: "LEC", room: "GLE704" },
          { day: "Thu", startHour: 10.5, endHour: 13.5, type: "LAB", room: "GLE604" },
        ],
      },
      {
        id: "c2-c",
        section: "H3",
        room: "GLE705 / GLE605",
        seatsTaken: 22,
        seatsTotal: 30,
        schedule: [
          { day: "Tue", startHour: 15, endHour: 16.5, type: "LEC", room: "GLE705" },
          { day: "Fri", startHour: 15, endHour: 18, type: "LAB", room: "GLE605" },
        ],
      },
      {
        id: "c2-d",
        section: "H4",
        room: "GLE704 / GLE606",
        seatsTaken: 14,
        seatsTotal: 30,
        schedule: [
          { day: "Wed", startHour: 16.5, endHour: 18, type: "LEC", room: "GLE704" },
          { day: "Sat", startHour: 16.5, endHour: 19.5, type: "LAB", room: "GLE606" },
        ],
      },
    ],
  },
  {
    id: "c3",
    code: "ES085",
    title: "Computer Prog 2",
    units: 2,
    department: "Engineering Sciences",
    description:
      "Intermediate programming concepts covering data structures, algorithmic problem solving, and modular code.",
    icon: "terminal",
    term: "term-1",
    section: "H1",
    classType: "LEC + LAB",
    instructor: "Engr. Jermyne Josh C. Kaquilala",
    room: "GLE704 / GLE604",
    seatsTaken: 19,
    seatsTotal: 35,
    schedule: [
      { day: "Wed", startHour: 7.5, endHour: 9, type: "LEC", room: "GLE704" },
      { day: "Sat", startHour: 7.5, endHour: 10.5, type: "LAB", room: "GLE604" },
    ],
    scheduleOptions: [
      {
        id: "c3-a",
        section: "H1",
        room: "GLE704 / GLE604",
        seatsTaken: 19,
        seatsTotal: 35,
        schedule: [
          { day: "Wed", startHour: 7.5, endHour: 9, type: "LEC", room: "GLE704" },
          { day: "Sat", startHour: 7.5, endHour: 10.5, type: "LAB", room: "GLE604" },
        ],
      },
      {
        id: "c3-b",
        section: "H2",
        room: "GLE705 / GLE605",
        seatsTaken: 25,
        seatsTotal: 35,
        schedule: [
          { day: "Tue", startHour: 10.5, endHour: 12, type: "LEC", room: "GLE705" },
          { day: "Fri", startHour: 10.5, endHour: 13.5, type: "LAB", room: "GLE605" },
        ],
      },
      {
        id: "c3-c",
        section: "H3",
        room: "GLE703 / GLE606",
        seatsTaken: 16,
        seatsTotal: 35,
        schedule: [
          { day: "Mon", startHour: 13, endHour: 14.5, type: "LEC", room: "GLE703" },
          { day: "Thu", startHour: 13, endHour: 16, type: "LAB", room: "GLE606" },
        ],
      },
      {
        id: "c3-d",
        section: "H4",
        room: "GLE704 / GLE603",
        seatsTaken: 11,
        seatsTotal: 35,
        schedule: [
          { day: "Tue", startHour: 17.5, endHour: 19, type: "LEC", room: "GLE704" },
          { day: "Fri", startHour: 17.5, endHour: 20.5, type: "LAB", room: "GLE603" },
        ],
      },
    ],
  },
  {
    id: "c4",
    code: "CPE463",
    title: "Computer Arch",
    units: 4,
    department: "Computer Engineering",
    description:
      "Processor organization, instruction sets, pipelining, memory hierarchy, and hardware-software co-design.",
    icon: "cpu",
    term: "term-1",
    section: "H1",
    classType: "LEC + LAB",
    instructor: "Engr. Jundith D. Alterado",
    room: "GLE705 / GLE605",
    seatsTaken: 27,
    seatsTotal: 30,
    schedule: [
      { day: "Mon", startHour: 10.5, endHour: 12, type: "LEC", room: "GLE705" },
      { day: "Thu", startHour: 10.5, endHour: 13.5, type: "LAB", room: "GLE605" },
    ],
    scheduleOptions: [
      {
        id: "c4-a",
        section: "H1",
        room: "GLE705 / GLE605",
        seatsTaken: 27,
        seatsTotal: 30,
        schedule: [
          { day: "Mon", startHour: 10.5, endHour: 12, type: "LEC", room: "GLE705" },
          { day: "Thu", startHour: 10.5, endHour: 13.5, type: "LAB", room: "GLE605" },
        ],
      },
      {
        id: "c4-b",
        section: "H2",
        room: "GLE703 / GLE603",
        seatsTaken: 21,
        seatsTotal: 30,
        schedule: [
          { day: "Wed", startHour: 9, endHour: 10.5, type: "LEC", room: "GLE703" },
          { day: "Sat", startHour: 9, endHour: 12, type: "LAB", room: "GLE603" },
        ],
      },
      {
        id: "c4-c",
        section: "H3",
        room: "GLE704 / GLE606",
        seatsTaken: 15,
        seatsTotal: 30,
        schedule: [
          { day: "Tue", startHour: 13.5, endHour: 15, type: "LEC", room: "GLE704" },
          { day: "Fri", startHour: 13.5, endHour: 16.5, type: "LAB", room: "GLE606" },
        ],
      },
      {
        id: "c4-d",
        section: "H4",
        room: "GLE705 / GLE604",
        seatsTaken: 10,
        seatsTotal: 30,
        schedule: [
          { day: "Mon", startHour: 17.5, endHour: 19, type: "LEC", room: "GLE705" },
          { day: "Thu", startHour: 17.5, endHour: 20.5, type: "LAB", room: "GLE604" },
        ],
      },
    ],
  },
];

export function resolveCourseWithOption(
  course: Course,
  optionId?: string
): Course {
  if (!course.scheduleOptions || course.scheduleOptions.length === 0) {
    return course;
  }
  const chosen =
    course.scheduleOptions.find((o) => o.id === optionId) ??
    course.scheduleOptions[0];
  return {
    ...course,
    section: chosen.section,
    room: chosen.room,
    seatsTaken: chosen.seatsTaken,
    seatsTotal: chosen.seatsTotal,
    schedule: chosen.schedule,
  };
}

export function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  const period = whole >= 12 ? "PM" : "AM";
  const displayHour = whole % 12 === 0 ? 12 : whole % 12;
  return `${displayHour}:${mins.toString().padStart(2, "0")} ${period}`;
}

export function formatScheduleSummary(schedule: ScheduleSlot[]): string {
  if (!schedule.length) return "TBA";
  return schedule
    .map((slot) => {
      const prefix = slot.type ? `${slot.type} ` : "";
      const roomPart = slot.room ? ` (${slot.room})` : "";
      return `${prefix}${slot.day} ${formatHour(slot.startHour)}–${formatHour(slot.endHour)}${roomPart}`;
    })
    .join(" · ");
}

export function slotsOverlap(a: ScheduleSlot, b: ScheduleSlot): boolean {
  if (a.day !== b.day) return false;
  return a.startHour < b.endHour && b.startHour < a.endHour;
}

export function getCourseConflicts(
  target: Course,
  enrolledCourses: Course[]
): Course[] {
  return enrolledCourses.filter((other) => {
    if (other.id === target.id) return false;
    return target.schedule.some((slotA) =>
      other.schedule.some((slotB) => slotsOverlap(slotA, slotB))
    );
  });
}

export function getAllScheduleConflicts(
  enrolledCourses: Course[]
): Array<[Course, Course]> {
  const pairs: Array<[Course, Course]> = [];
  for (let i = 0; i < enrolledCourses.length; i++) {
    for (let j = i + 1; j < enrolledCourses.length; j++) {
      const a = enrolledCourses[i];
      const b = enrolledCourses[j];
      const overlaps = a.schedule.some((sa) =>
        b.schedule.some((sb) => slotsOverlap(sa, sb))
      );
      if (overlaps) pairs.push([a, b]);
    }
  }
  return pairs;
}
