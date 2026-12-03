import {
  DAYS,
  formatHour,
  formatScheduleSummary,
  getCourseConflicts,
  slotsOverlap,
  type Course,
  type DayOfWeek,
  type ScheduleSlot,
} from "@/data/courses";

export type ExportScope = "timetable" | "both";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportScheduleCSV(
  courses: Course[],
  termLabel: string,
  planLabel: string
) {
  const headers = [
    "Code",
    "Title",
    "Units",
    "Department",
    "Section",
    "Type",
    "Schedule",
    "Room",
    "Instructor",
  ];
  const escapeCsv = (val: string | number) => {
    const str = String(val);
    return str.includes(",") || str.includes('"') || str.includes("\n")
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };
  const rows = courses.map((c) => [
    c.code,
    c.title,
    c.units,
    c.department,
    c.section,
    c.classType,
    formatScheduleSummary(c.schedule),
    c.room,
    c.instructor,
  ]);
  const totalUnits = courses.reduce((s, c) => s + c.units, 0);
  rows.push([
    "TOTAL",
    `${courses.length} Courses`,
    totalUnits,
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n");

  const slug = `${termLabel}-${planLabel}`.toLowerCase().replace(/\s+/g, "-");
  downloadBlob(
    new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    `course-schedule-${slug}.csv`
  );
}

/* -------------------------------------------------------------------------- */
/* High-DPI Canvas Renderer for Weekly Timetable & Both Views (PNG & PDF)     */
/* -------------------------------------------------------------------------- */

const START_HOUR = 7.5; // 7:30 AM
const END_HOUR = 21; // 9:00 PM
const TIME_TICKS = [7.5, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

const COURSE_COLORS = [
  { fill: "#6999A1", lightBg: "#E6F1F3", darkBg: "#1F363B", textLight: "#1D444B", textDark: "#DCF0F3" },
  { fill: "#9295C0", lightBg: "#ECECF6", darkBg: "#27283F", textLight: "#323561", textDark: "#E6E7F7" },
  { fill: "#AB82A4", lightBg: "#F3EBF2", darkBg: "#342433", textLight: "#4E2F49", textDark: "#F3E2F0" },
  { fill: "#FC9390", lightBg: "#FEECEB", darkBg: "#3D2326", textLight: "#7A2F2C", textDark: "#FEE3CA" },
];

interface DayEvent {
  course: Course;
  courseIdx: number;
  slot: ScheduleSlot;
}

interface PositionedEvent extends DayEvent {
  col: number;
  totalCols: number;
}

function layoutDayEvents(events: DayEvent[]): PositionedEvent[] {
  const sorted = [...events].sort(
    (a, b) => a.slot.startHour - b.slot.startHour || a.slot.endHour - b.slot.endHour
  );
  const positioned: PositionedEvent[] = [];
  let cluster: DayEvent[] = [];
  let clusterMaxEnd = -1;

  const flush = () => {
    if (!cluster.length) return;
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
    if (!cluster.length || ev.slot.startHour < clusterMaxEnd) {
      cluster.push(ev);
      clusterMaxEnd = Math.max(clusterMaxEnd, ev.slot.endHour);
    } else {
      flush();
      cluster.push(ev);
      clusterMaxEnd = ev.slot.endHour;
    }
  }
  flush();
  return positioned;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(out + "…").width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out + "…";
}

function renderScheduleCanvas(
  courses: Course[],
  scope: ExportScope,
  isDark: boolean
): HTMLCanvasElement {
  const scale = 2; // Retina crispness
  const width = 1280;
  const padX = 48;
  const headerH = 112;
  const rowH = 44;
  const dayHeaderH = 38;
  const gridH = (END_HOUR - START_HOUR) * rowH;
  const timetableCardH = dayHeaderH + gridH + 36;

  // Courses section dimensions for "both" mode
  const cols = 2;
  const cardGap = 20;
  const courseCardH = 152;
  const courseRows = Math.ceil(courses.length / cols);
  const coursesSectionH =
    scope === "both" ? 62 + courseRows * (courseCardH + cardGap) + 20 : 0;

  const height = headerH + timetableCardH + coursesSectionH + 48;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);

  // Theme tokens
  const bg = isDark ? "#0D0A13" : "#FCF7F2";
  const surface = isDark ? "#1B1526" : "#FFFFFF";
  const surfaceSubtle = isDark ? "#171221" : "#F5EDE5";
  const border = isDark ? "rgba(254, 227, 202, 0.12)" : "rgba(48, 34, 64, 0.1)";
  const textPrimary = isDark ? "#FCF7F2" : "#1C1524";
  const textMuted = isDark ? "#C2B6D0" : "#564A63";
  const textSubtle = isDark ? "#9082A1" : "#786B86";

  // Background fill
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Top 6-color signature ribbon
  const ribbonGrad = ctx.createLinearGradient(0, 0, width, 0);
  ribbonGrad.addColorStop(0, "#6999A1");
  ribbonGrad.addColorStop(0.22, "#9295C0");
  ribbonGrad.addColorStop(0.44, "#AB82A4");
  ribbonGrad.addColorStop(0.66, "#F06E95");
  ribbonGrad.addColorStop(0.84, "#FC9390");
  ribbonGrad.addColorStop(1, "#FEE3CA");
  ctx.fillStyle = ribbonGrad;
  ctx.fillRect(0, 0, width, 5);

  // Header text
  const totalUnits = courses.reduce((s, c) => s + c.units, 0);
  ctx.fillStyle = textPrimary;
  ctx.font = "700 26px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(
    scope === "both"
      ? "Course Load Planner — Timetable & Enrolled Courses"
      : "Course Load Planner — Weekly Timetable",
    padX,
    54
  );

  ctx.fillStyle = textMuted;
  ctx.font = "500 14px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(
    `${courses.length} Enrolled ${courses.length === 1 ? "Course" : "Courses"}  ·  ${totalUnits} / 12 Units  ·  7:30 AM – 9:00 PM`,
    padX,
    80
  );

  // Timetable container card
  const ttX = padX;
  const ttY = headerH;
  const ttW = width - padX * 2;
  roundRect(ctx, ttX, ttY, ttW, timetableCardH, 18);
  ctx.fillStyle = surface;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Day columns geometry
  const gutterW = 82;
  const gridLeft = ttX + gutterW;
  const gridW = ttW - gutterW - 18;
  const dayW = gridW / DAYS.length;
  const gridTop = ttY + dayHeaderH + 16;

  // Day headers
  ctx.fillStyle = textSubtle;
  ctx.font = "600 11px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("TIME", ttX + 20, ttY + 28);

  ctx.fillStyle = textPrimary;
  ctx.font = "700 13px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  DAYS.forEach((day, i) => {
    ctx.fillText(day, gridLeft + dayW * i + dayW / 2, ttY + 28);
  });
  ctx.textAlign = "left";

  // Horizontal time lines
  TIME_TICKS.forEach((hour) => {
    const y = gridTop + (hour - START_HOUR) * rowH;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gridLeft, y);
    ctx.lineTo(gridLeft + gridW, y);
    ctx.stroke();

    ctx.fillStyle = textSubtle;
    ctx.font = "500 11px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(formatHour(hour), gridLeft - 10, y + 4);
    ctx.textAlign = "left";
  });

  // Vertical day lines + events
  DAYS.forEach((day: DayOfWeek, dayIdx) => {
    const colX = gridLeft + dayIdx * dayW;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(colX, gridTop);
    ctx.lineTo(colX, gridTop + gridH);
    ctx.stroke();

    const rawEvents: DayEvent[] = courses.flatMap((course, courseIdx) =>
      course.schedule
        .filter((s) => s.day === day)
        .map((slot) => ({ course, courseIdx, slot }))
    );

    const positioned = layoutDayEvents(rawEvents);

    for (const ev of positioned) {
      const top = gridTop + (ev.slot.startHour - START_HOUR) * rowH + 2;
      const h = Math.max(36, (ev.slot.endHour - ev.slot.startHour) * rowH - 4);
      const subW = dayW / ev.totalCols;
      const x = colX + ev.col * subW + 4;
      const w = subW - 8;

      const hasConflict =
        getCourseConflicts(ev.course, courses).length > 0 &&
        rawEvents.some(
          (o) => o.course.id !== ev.course.id && slotsOverlap(o.slot, ev.slot)
        );

      const palette = COURSE_COLORS[ev.courseIdx % COURSE_COLORS.length];
      const fillColor = hasConflict
        ? isDark
          ? "#3B1826"
          : "#FDE7EE"
        : isDark
          ? palette.darkBg
          : palette.lightBg;
      const strokeColor = hasConflict ? "#F06E95" : palette.fill;
      const textColor = hasConflict
        ? isDark
          ? "#FFD6E2"
          : "#852142"
        : isDark
          ? palette.textDark
          : palette.textLight;

      roundRect(ctx, x, top, w, h, 10);
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Left accent rail
      roundRect(ctx, x, top, 4, h, 2);
      ctx.fillStyle = strokeColor;
      ctx.fill();

      // Block text
      const innerX = x + 10;
      const maxTextW = Math.max(20, w - 16);
      ctx.fillStyle = textColor;
      ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      const headerLabel = `${ev.course.code} · ${ev.course.section}${ev.slot.type ? ` (${ev.slot.type})` : ""}`;
      ctx.fillText(truncateText(ctx, headerLabel, maxTextW), innerX, top + 16);

      ctx.font = "600 12px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(truncateText(ctx, ev.course.title, maxTextW), innerX, top + 33);

      if (h >= 54) {
        ctx.globalAlpha = 0.85;
        ctx.font = "500 10.5px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillText(
          truncateText(
            ctx,
            `${ev.slot.room ?? ev.course.room} · ${formatHour(ev.slot.startHour)}–${formatHour(ev.slot.endHour)}`,
            maxTextW
          ),
          innerX,
          top + h - 10
        );
        ctx.globalAlpha = 1;
      }
    }
  });

  // Enrolled Courses section when scope === "both"
  if (scope === "both") {
    const secTop = ttY + timetableCardH + 34;
    ctx.fillStyle = textPrimary;
    ctx.font = "700 18px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(`Enrolled Courses (${courses.length})`, padX, secTop);

    const cardW = (ttW - cardGap) / cols;
    courses.forEach((course, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const cx = padX + c * (cardW + cardGap);
      const cy = secTop + 18 + r * (courseCardH + cardGap);
      const palette = COURSE_COLORS[idx % COURSE_COLORS.length];

      roundRect(ctx, cx, cy, cardW, courseCardH, 16);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.strokeStyle = palette.fill;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Top accent line
      roundRect(ctx, cx + 16, cy, cardW - 32, 3, 1.5);
      ctx.fillStyle = palette.fill;
      ctx.fill();

      // Code + Section + Units
      ctx.fillStyle = palette.fill;
      ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(`${course.code}  ·  ${course.section}  ·  ${course.classType}`, cx + 18, cy + 28);

      ctx.fillStyle = textPrimary;
      ctx.font = "700 16px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(truncateText(ctx, course.title, cardW - 110), cx + 18, cy + 52);

      // Units badge
      ctx.fillStyle = surfaceSubtle;
      roundRect(ctx, cx + cardW - 84, cy + 16, 66, 24, 12);
      ctx.fill();
      ctx.fillStyle = textPrimary;
      ctx.font = "700 11px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${course.units} units`, cx + cardW - 51, cy + 32);
      ctx.textAlign = "left";

      // Instructor
      ctx.fillStyle = textMuted;
      ctx.font = "500 12px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(course.instructor, cx + 18, cy + 74);

      // Schedule lines
      course.schedule.forEach((slot, sIdx) => {
        const sy = cy + 100 + sIdx * 20;
        ctx.fillStyle = textPrimary;
        ctx.font = "600 11.5px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillText(
          `${slot.type ?? "LEC"}  ·  ${slot.day} ${formatHour(slot.startHour)}–${formatHour(slot.endHour)}`,
          cx + 18,
          sy
        );
        ctx.fillStyle = textSubtle;
        ctx.font = "600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "right";
        ctx.fillText(slot.room ?? course.room, cx + cardW - 18, sy);
        ctx.textAlign = "left";
      });
    });
  }

  return canvas;
}

export async function downloadSchedulePhoto(
  courses: Course[],
  scope: ExportScope,
  isDark: boolean
) {
  const canvas = renderScheduleCanvas(courses, scope, isDark);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/png", 1.0)
  );
  if (!blob) return;
  const filename =
    scope === "both"
      ? "course-planner-both-views.png"
      : "course-planner-weekly-timetable.png";
  downloadBlob(blob, filename);
}

/* Pure zero-dependency PDF 1.4 generator wrapping a high-DPI JPEG canvas */
function buildPdfFromJpeg(
  jpegBytes: Uint8Array,
  pixelW: number,
  pixelH: number
): Blob {
  // Fit neatly to a landscape/portrait point size preserving exact aspect ratio
  const pageW = 842; // A4 landscape width in points
  const pageH = Math.round((pixelH / pixelW) * pageW);

  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;
  const offsets: number[] = [0];

  const pushStr = (s: string) => {
    const b = enc.encode(s);
    chunks.push(b);
    offset += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    offset += b.length;
  };

  pushStr("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");

  // 1: Catalog
  offsets.push(offset);
  pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  // 2: Pages
  offsets.push(offset);
  pushStr("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  // 3: Page
  offsets.push(offset);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: Image XObject
  offsets.push(offset);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pixelW} /Height ${pixelH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr("\nendstream\nendobj\n");

  // 5: Content stream
  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets.push(offset);
  pushStr(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  // Cross-reference table
  const xrefOffset = offset;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr("0000000000 65535 f \n");
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${offsets[i].toString().padStart(10, "0")} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}

export async function downloadSchedulePDF(
  courses: Course[],
  scope: ExportScope,
  isDark: boolean
) {
  const canvas = renderScheduleCanvas(courses, scope, isDark);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.94);
  const base64 = dataUrl.split(",")[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const pdfBlob = buildPdfFromJpeg(bytes, canvas.width, canvas.height);
  const filename =
    scope === "both"
      ? "course-planner-both-views.pdf"
      : "course-planner-weekly-timetable.pdf";
  downloadBlob(pdfBlob, filename);
}
