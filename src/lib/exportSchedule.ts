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

const FULL_DAY_NAMES: Record<DayOfWeek, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
};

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
/* Editorial Poster-Grade Canvas Renderer for PNG & PDF Exports               */
/* -------------------------------------------------------------------------- */

const START_HOUR = 7.5; // 7:30 AM
const END_HOUR = 21; // 9:00 PM
const TIME_TICKS = [7.5, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

const COURSE_THEMES = [
  {
    accent: "#6999A1",
    accentEnd: "#7FB0B8",
    lightBgTop: "#EEF6F7",
    lightBgBot: "#E1EFF2",
    darkBgTop: "#1F363C",
    darkBgBot: "#172A30",
    lightText: "#1A4148",
    darkText: "#E3F4F7",
    pillLight: "rgba(105, 153, 161, 0.2)",
    pillDark: "rgba(105, 153, 161, 0.3)",
  },
  {
    accent: "#9295C0",
    accentEnd: "#A7AAD4",
    lightBgTop: "#F1F2FA",
    lightBgBot: "#E5E7F5",
    darkBgTop: "#272842",
    darkBgBot: "#1E1F34",
    lightText: "#2D305E",
    darkText: "#EAEBF9",
    pillLight: "rgba(146, 149, 192, 0.22)",
    pillDark: "rgba(146, 149, 192, 0.3)",
  },
  {
    accent: "#AB82A4",
    accentEnd: "#C298BB",
    lightBgTop: "#F7EFF6",
    lightBgBot: "#EFE2ED",
    darkBgTop: "#342334",
    darkBgBot: "#281A28",
    lightText: "#4B2B46",
    darkText: "#F6E7F4",
    pillLight: "rgba(171, 130, 164, 0.22)",
    pillDark: "rgba(171, 130, 164, 0.32)",
  },
  {
    accent: "#F06E95",
    accentEnd: "#FC9390",
    lightBgTop: "#FFF1F5",
    lightBgBot: "#FDE4EC",
    darkBgTop: "#3D1D2B",
    darkBgBot: "#2E1520",
    lightText: "#7C1E3F",
    darkText: "#FFE3EC",
    pillLight: "rgba(240, 110, 149, 0.18)",
    pillDark: "rgba(240, 110, 149, 0.28)",
  },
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
    (a, b) =>
      a.slot.startHour - b.slot.startHour || a.slot.endHour - b.slot.endHour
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

function drawSoftGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
}

function renderScheduleCanvas(
  courses: Course[],
  scope: ExportScope,
  isDark: boolean
): HTMLCanvasElement {
  const scale = 2.5; // Ultra-crisp print & Retina quality
  const width = 1360;
  const padX = 56;
  const headerTop = 44;
  const headerH = 128;
  const legendH = 44;
  const rowH = 48;
  const dayHeaderH = 46;
  const gridH = (END_HOUR - START_HOUR) * rowH;
  const timetableCardH = dayHeaderH + gridH + 28;

  const cols = 2;
  const cardGap = 22;
  const courseCardH = 176;
  const courseRows = Math.ceil(courses.length / cols);
  const coursesSectionH =
    scope === "both" ? 68 + courseRows * (courseCardH + cardGap) + 8 : 0;

  const footerH = 60;
  const height =
    headerTop + headerH + legendH + timetableCardH + coursesSectionH + footerH;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);

  // Palette surface tokens
  const bg = isDark ? "#0D0A13" : "#FCF7F2";
  const surface = isDark ? "#191424" : "#FFFFFF";
  const surfaceSubtle = isDark ? "#130F1C" : "#F6EEE6";
  const colAlt = isDark ? "rgba(254, 227, 202, 0.022)" : "rgba(171, 130, 164, 0.032)";
  const border = isDark
    ? "rgba(254, 227, 202, 0.12)"
    : "rgba(48, 34, 64, 0.09)";
  const borderSoft = isDark
    ? "rgba(254, 227, 202, 0.07)"
    : "rgba(48, 34, 64, 0.055)";
  const textPrimary = isDark ? "#FCF7F2" : "#1C1524";
  const textMuted = isDark ? "#C2B6D0" : "#564A63";
  const textSubtle = isDark ? "#9082A1" : "#7B6E89";

  // Base canvas
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Editorial watercolor/aurora corner washes
  drawSoftGlow(
    ctx,
    140,
    90,
    360,
    isDark ? "rgba(105, 153, 161, 0.18)" : "rgba(105, 153, 161, 0.16)"
  );
  drawSoftGlow(
    ctx,
    width * 0.52,
    40,
    340,
    isDark ? "rgba(171, 130, 164, 0.16)" : "rgba(171, 130, 164, 0.12)"
  );
  drawSoftGlow(
    ctx,
    width - 120,
    110,
    380,
    isDark ? "rgba(240, 110, 149, 0.16)" : "rgba(254, 227, 202, 0.65)"
  );
  drawSoftGlow(
    ctx,
    width - 200,
    height - 140,
    340,
    isDark ? "rgba(146, 149, 192, 0.12)" : "rgba(252, 147, 144, 0.14)"
  );

  // Subtle decorative dot grid in header region
  ctx.fillStyle = isDark
    ? "rgba(254, 227, 202, 0.05)"
    : "rgba(48, 34, 64, 0.045)";
  for (let gx = 28; gx < width; gx += 28) {
    for (let gy = 24; gy < 200; gy += 28) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top 6-color signature ribbon
  const ribbonGrad = ctx.createLinearGradient(0, 0, width, 0);
  ribbonGrad.addColorStop(0, "#6999A1");
  ribbonGrad.addColorStop(0.22, "#9295C0");
  ribbonGrad.addColorStop(0.44, "#AB82A4");
  ribbonGrad.addColorStop(0.66, "#F06E95");
  ribbonGrad.addColorStop(0.84, "#FC9390");
  ribbonGrad.addColorStop(1, "#FEE3CA");
  ctx.fillStyle = ribbonGrad;
  ctx.fillRect(0, 0, width, 6);

  /* -------------------------- Designer Header -------------------------- */
  const titleX = padX;

  // Main Display Title
  ctx.fillStyle = textPrimary;
  ctx.font = "800 34px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("Course Load ", titleX, headerTop + 46);
  const prefixW = ctx.measureText("Course Load ").width;
  const titleGrad = ctx.createLinearGradient(
    titleX + prefixW,
    headerTop + 20,
    titleX + prefixW + 150,
    headerTop + 46
  );
  titleGrad.addColorStop(0, "#6999A1");
  titleGrad.addColorStop(0.5, "#AB82A4");
  titleGrad.addColorStop(1, "#F06E95");
  ctx.fillStyle = titleGrad;
  ctx.fillText("Planner", titleX + prefixW, headerTop + 46);

  ctx.fillStyle = textMuted;
  ctx.font = "500 13.5px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(
    scope === "both"
      ? "Weekly Timetable & Enrolled Courses Overview · 7:30 AM – 9:00 PM"
      : "Weekly Class Timetable · Monday – Saturday · 7:30 AM – 9:00 PM",
    titleX,
    headerTop + 74
  );

  // Right-side KPI Stat Cards
  const totalUnits = courses.reduce((s, c) => s + c.units, 0);
  const maxUnits = 12;
  const stats = [
    {
      label: "UNITS",
      value: `${totalUnits} / ${maxUnits}`,
      accent: totalUnits > maxUnits ? "#F06E95" : "#6999A1",
    },
    {
      label: "COURSES",
      value: `${courses.length} active`,
      accent: "#9295C0",
    },
    {
      label: "CAPACITY",
      value: `${Math.round((totalUnits / maxUnits) * 100)}%`,
      accent: "#AB82A4",
    },
  ];

  const statW = 114;
  const statH = 66;
  const statGap = 12;
  const statsStartX =
    width - padX - (stats.length * statW + (stats.length - 1) * statGap);
  const statsY = headerTop + 14;

  stats.forEach((st, i) => {
    const sx = statsStartX + i * (statW + statGap);
    ctx.save();
    ctx.shadowColor = isDark
      ? "rgba(0,0,0,0.35)"
      : "rgba(171, 130, 164, 0.14)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    roundRect(ctx, sx, statsY, statW, statH, 14);
    ctx.fillStyle = surface;
    ctx.fill();
    ctx.restore();

    roundRect(ctx, sx, statsY, statW, statH, 14);
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Top mini accent strip
    roundRect(ctx, sx + 14, statsY, statW - 28, 3, 1.5);
    ctx.fillStyle = st.accent;
    ctx.fill();

    ctx.fillStyle = textSubtle;
    ctx.font = "700 10px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(st.label, sx + 14, statsY + 24);

    ctx.fillStyle = textPrimary;
    ctx.font = "700 18px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(st.value, sx + 14, statsY + 49);
  });

  /* -------------------------- Color Legend Strip ----------------------- */
  const legendY = headerTop + headerH - 6;
  let lx = padX;
  courses.forEach((course, idx) => {
    const theme = COURSE_THEMES[idx % COURSE_THEMES.length];
    const label = `${course.code} · ${course.section} (${course.units}u)`;
    ctx.font = "600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    const textW = ctx.measureText(label).width;
    const pillW = textW + 30;
    if (lx + pillW > width - padX) return;

    roundRect(ctx, lx, legendY, pillW, 28, 14);
    ctx.fillStyle = surface;
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(lx + 13, legendY + 14, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = theme.accent;
    ctx.fill();

    ctx.fillStyle = textPrimary;
    ctx.fillText(label, lx + 23, legendY + 18);
    lx += pillW + 10;
  });

  /* -------------------------- Timetable Card --------------------------- */
  const ttX = padX;
  const ttY = headerTop + headerH + legendH - 6;
  const ttW = width - padX * 2;

  ctx.save();
  ctx.shadowColor = isDark ? "rgba(0,0,0,0.55)" : "rgba(171, 130, 164, 0.2)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  roundRect(ctx, ttX, ttY, ttW, timetableCardH, 22);
  ctx.fillStyle = surface;
  ctx.fill();
  ctx.restore();

  roundRect(ctx, ttX, ttY, ttW, timetableCardH, 22);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Tinted Day Header Band
  ctx.save();
  roundRect(ctx, ttX, ttY, ttW, timetableCardH, 22);
  ctx.clip();
  ctx.fillStyle = surfaceSubtle;
  ctx.fillRect(ttX, ttY, ttW, dayHeaderH);

  // Subtle horizontal divider under day header
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ttX, ttY + dayHeaderH);
  ctx.lineTo(ttX + ttW, ttY + dayHeaderH);
  ctx.stroke();

  const gutterW = 86;
  const gridLeft = ttX + gutterW;
  const gridW = ttW - gutterW - 16;
  const dayW = gridW / DAYS.length;
  const gridTop = ttY + dayHeaderH + 14;

  // Alternating soft day column zebra shading
  DAYS.forEach((_, i) => {
    if (i % 2 === 1) {
      ctx.fillStyle = colAlt;
      ctx.fillRect(gridLeft + i * dayW, ttY + dayHeaderH, dayW, gridH + 28);
    }
  });
  ctx.restore();

  // Day Header Labels
  ctx.fillStyle = textSubtle;
  ctx.font = "700 10.5px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("TIME", ttX + 24, ttY + 28);

  ctx.fillStyle = textPrimary;
  ctx.font = "700 13px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  DAYS.forEach((day, i) => {
    ctx.fillText(
      FULL_DAY_NAMES[day],
      gridLeft + dayW * i + dayW / 2,
      ttY + 28
    );
  });
  ctx.textAlign = "left";

  // Horizontal time guide lines
  TIME_TICKS.forEach((hour) => {
    const y = gridTop + (hour - START_HOUR) * rowH;
    ctx.save();
    ctx.strokeStyle = borderSoft;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(gridLeft, y);
    ctx.lineTo(gridLeft + gridW, y);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = textSubtle;
    ctx.font = "600 10.5px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(formatHour(hour), gridLeft - 12, y + 3.5);
    ctx.textAlign = "left";
  });

  // Vertical day borders + Styled Class Blocks
  DAYS.forEach((day: DayOfWeek, dayIdx) => {
    const colX = gridLeft + dayIdx * dayW;
    ctx.strokeStyle = borderSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(colX, ttY + dayHeaderH);
    ctx.lineTo(colX, gridTop + gridH);
    ctx.stroke();

    const rawEvents: DayEvent[] = courses.flatMap((course, courseIdx) =>
      course.schedule
        .filter((s) => s.day === day)
        .map((slot) => ({ course, courseIdx, slot }))
    );

    const positioned = layoutDayEvents(rawEvents);

    for (const ev of positioned) {
      const top = gridTop + (ev.slot.startHour - START_HOUR) * rowH + 3;
      const h = Math.max(42, (ev.slot.endHour - ev.slot.startHour) * rowH - 6);
      const subW = dayW / ev.totalCols;
      const x = colX + ev.col * subW + 5;
      const w = subW - 10;

      const hasConflict =
        getCourseConflicts(ev.course, courses).length > 0 &&
        rawEvents.some(
          (o) => o.course.id !== ev.course.id && slotsOverlap(o.slot, ev.slot)
        );

      const theme = COURSE_THEMES[ev.courseIdx % COURSE_THEMES.length];
      const accent = hasConflict ? "#F06E95" : theme.accent;
      const textColor = hasConflict
        ? isDark
          ? "#FFE0EA"
          : "#852142"
        : isDark
          ? theme.darkText
          : theme.lightText;

      // Soft gradient card fill + shadow
      ctx.save();
      ctx.shadowColor = isDark
        ? "rgba(0,0,0,0.38)"
        : "rgba(48, 34, 64, 0.08)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      roundRect(ctx, x, top, w, h, 12);
      const blockGrad = ctx.createLinearGradient(x, top, x, top + h);
      if (hasConflict) {
        blockGrad.addColorStop(0, isDark ? "#411B2B" : "#FFF0F5");
        blockGrad.addColorStop(1, isDark ? "#2F1220" : "#FDE0EA");
      } else {
        blockGrad.addColorStop(0, isDark ? theme.darkBgTop : theme.lightBgTop);
        blockGrad.addColorStop(1, isDark ? theme.darkBgBot : theme.lightBgBot);
      }
      ctx.fillStyle = blockGrad;
      ctx.fill();
      ctx.restore();

      // Subtle border
      roundRect(ctx, x, top, w, h, 12);
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Left accent rail
      roundRect(ctx, x + 2, top + 6, 4, h - 12, 2);
      ctx.fillStyle = accent;
      ctx.fill();

      // Content layout
      const innerX = x + 13;
      const maxTextW = Math.max(24, w - 22);

      // Top row: Code · Section + LEC/LAB pill
      const tag = ev.slot.type ?? "";
      let tagW = 0;
      if (tag && w >= 105) {
        ctx.font = "800 9px system-ui, -apple-system, Segoe UI, sans-serif";
        tagW = ctx.measureText(tag).width + 12;
        roundRect(ctx, x + w - tagW - 8, top + 8, tagW, 16, 6);
        ctx.fillStyle = isDark ? theme.pillDark : theme.pillLight;
        ctx.fill();
        ctx.fillStyle = textColor;
        ctx.textAlign = "center";
        ctx.fillText(tag, x + w - tagW / 2 - 8, top + 19);
        ctx.textAlign = "left";
      }

      ctx.fillStyle = textColor;
      ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(
        truncateText(
          ctx,
          `${ev.course.code} · ${ev.course.section}`,
          maxTextW - (tagW ? tagW + 6 : 0)
        ),
        innerX,
        top + 20
      );

      ctx.font = "700 12.5px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(
        truncateText(ctx, ev.course.title, maxTextW),
        innerX,
        top + 38
      );

      if (h >= 62) {
        ctx.globalAlpha = 0.85;
        ctx.font = "600 10.5px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillText(
          truncateText(
            ctx,
            `${ev.slot.room ?? ev.course.room}  ·  ${formatHour(ev.slot.startHour)}–${formatHour(ev.slot.endHour)}`,
            maxTextW
          ),
          innerX,
          top + h - 11
        );
        ctx.globalAlpha = 1;
      }
    }
  });

  /* -------------------- Enrolled Courses Section (Both) ---------------- */
  if (scope === "both") {
    const secTop = ttY + timetableCardH + 40;

    // Section Header
    ctx.fillStyle = textPrimary;
    ctx.font = "800 20px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText("Enrolled Courses", padX, secTop);

    const badgeText = `${courses.length} ${courses.length === 1 ? "course" : "courses"} · ${totalUnits} units`;
    ctx.font = "700 11px system-ui, -apple-system, Segoe UI, sans-serif";
    const bw = ctx.measureText(badgeText).width + 22;
    roundRect(ctx, width - padX - bw, secTop - 17, bw, 24, 12);
    ctx.fillStyle = isDark
      ? "rgba(105, 153, 161, 0.22)"
      : "rgba(105, 153, 161, 0.16)";
    ctx.fill();
    ctx.fillStyle = isDark ? "#9FD4DD" : "#25525A";
    ctx.textAlign = "center";
    ctx.fillText(badgeText, width - padX - bw / 2, secTop - 1.5);
    ctx.textAlign = "left";

    const cardW = (ttW - cardGap) / cols;
    courses.forEach((course, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const cx = padX + c * (cardW + cardGap);
      const cy = secTop + 22 + r * (courseCardH + cardGap);
      const theme = COURSE_THEMES[idx % COURSE_THEMES.length];

      ctx.save();
      ctx.shadowColor = isDark
        ? "rgba(0,0,0,0.4)"
        : "rgba(171, 130, 164, 0.15)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      roundRect(ctx, cx, cy, cardW, courseCardH, 18);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.restore();

      roundRect(ctx, cx, cy, cardW, courseCardH, 18);
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Top gradient accent bar
      const topBarGrad = ctx.createLinearGradient(cx, cy, cx + cardW, cy);
      topBarGrad.addColorStop(0, theme.accent);
      topBarGrad.addColorStop(1, theme.accentEnd);
      roundRect(ctx, cx + 20, cy, cardW - 40, 3.5, 2);
      ctx.fillStyle = topBarGrad;
      ctx.fill();

      // Code + Section pill
      ctx.fillStyle = theme.accent;
      ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(`${course.code}  ·  ${course.section}`, cx + 22, cy + 30);

      // Units pill top-right
      roundRect(ctx, cx + cardW - 88, cy + 15, 68, 24, 12);
      ctx.fillStyle = isDark ? theme.pillDark : theme.pillLight;
      ctx.fill();
      ctx.fillStyle = isDark ? theme.darkText : theme.lightText;
      ctx.font = "700 11px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${course.units} units`, cx + cardW - 54, cy + 31);
      ctx.textAlign = "left";

      // Title
      ctx.fillStyle = textPrimary;
      ctx.font = "700 18px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(truncateText(ctx, course.title, cardW - 120), cx + 22, cy + 56);

      // Instructor
      ctx.fillStyle = textMuted;
      ctx.font = "500 12.5px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(course.instructor, cx + 22, cy + 78);

      // Schedule rows inside tinted container
      const boxY = cy + 92;
      const boxH = 66;
      roundRect(ctx, cx + 20, boxY, cardW - 40, boxH, 12);
      ctx.fillStyle = surfaceSubtle;
      ctx.fill();

      course.schedule.forEach((slot, sIdx) => {
        const sy = boxY + 24 + sIdx * 26;
        const isLab = slot.type === "LAB";
        // Type pill
        roundRect(ctx, cx + 30, sy - 12, 36, 17, 5);
        ctx.fillStyle = isLab
          ? "rgba(105, 153, 161, 0.22)"
          : "rgba(171, 130, 164, 0.22)";
        ctx.fill();
        ctx.fillStyle = isLab
          ? isDark
            ? "#9FD4DD"
            : "#25525A"
          : isDark
            ? "#E2C0DC"
            : "#6B4666";
        ctx.font = "800 9.5px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(slot.type ?? "LEC", cx + 48, sy);
        ctx.textAlign = "left";

        ctx.fillStyle = textPrimary;
        ctx.font = "600 12px system-ui, -apple-system, Segoe UI, sans-serif";
        ctx.fillText(
          `${FULL_DAY_NAMES[slot.day]}  ·  ${formatHour(slot.startHour)} – ${formatHour(slot.endHour)}`,
          cx + 76,
          sy
        );

        ctx.fillStyle = textSubtle;
        ctx.font = "700 11.5px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "right";
        ctx.fillText(slot.room ?? course.room, cx + cardW - 32, sy);
        ctx.textAlign = "left";
      });
    });
  }

  /* -------------------------- Editorial Footer ------------------------- */
  const footY = height - 24;
  ctx.strokeStyle = borderSoft;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, footY - 22);
  ctx.lineTo(width - padX, footY - 22);
  ctx.stroke();

  ctx.fillStyle = textSubtle;
  ctx.font = "500 11px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("Course Load Planner · Academic Term Schedule", padX, footY);

  const dateStr = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  ctx.textAlign = "right";
  ctx.fillText(`Exported ${dateStr}`, width - padX, footY);
  ctx.textAlign = "left";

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

/* Pure zero-dependency PDF 1.4 generator wrapping the high-DPI canvas */
function buildPdfFromJpeg(
  jpegBytes: Uint8Array,
  pixelW: number,
  pixelH: number
): Blob {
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

  offsets.push(offset);
  pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  offsets.push(offset);
  pushStr("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  offsets.push(offset);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  offsets.push(offset);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pixelW} /Height ${pixelH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr("\nendstream\nendobj\n");

  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets.push(offset);
  pushStr(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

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
  const dataUrl = canvas.toDataURL("image/jpeg", 0.96);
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
