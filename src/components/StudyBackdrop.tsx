"use client";

type IconName =
  | "book"
  | "cap"
  | "laptop"
  | "pencil"
  | "bulb"
  | "clock"
  | "cpu"
  | "notebook";

interface FloatingIconConfig {
  id: string;
  icon: IconName;
  top: string;
  left: string;
  size: string;
  color: string;
  duration: string;
  delay: string;
  alt?: boolean;
  hideOnMobile?: boolean;
}

const FLOATING_ICONS: FloatingIconConfig[] = [
  {
    id: "f1",
    icon: "cap",
    top: "10%",
    left: "5%",
    size: "h-12 w-12",
    color: "text-[#6999A1]",
    duration: "24s",
    delay: "-3s",
  },
  {
    id: "f2",
    icon: "book",
    top: "14%",
    left: "88%",
    size: "h-11 w-11",
    color: "text-[#F06E95]",
    duration: "27s",
    delay: "-9s",
    alt: true,
  },
  {
    id: "f3",
    icon: "bulb",
    top: "30%",
    left: "92%",
    size: "h-10 w-10",
    color: "text-[#FC9390]",
    duration: "21s",
    delay: "-5s",
    hideOnMobile: true,
  },
  {
    id: "f4",
    icon: "laptop",
    top: "38%",
    left: "3%",
    size: "h-12 w-12",
    color: "text-[#9295C0]",
    duration: "28s",
    delay: "-12s",
    alt: true,
    hideOnMobile: true,
  },
  {
    id: "f5",
    icon: "pencil",
    top: "58%",
    left: "90%",
    size: "h-10 w-10",
    color: "text-[#AB82A4]",
    duration: "23s",
    delay: "-7s",
  },
  {
    id: "f6",
    icon: "cpu",
    top: "66%",
    left: "4%",
    size: "h-11 w-11",
    color: "text-[#6999A1]",
    duration: "26s",
    delay: "-15s",
    alt: true,
  },
  {
    id: "f7",
    icon: "notebook",
    top: "82%",
    left: "86%",
    size: "h-11 w-11",
    color: "text-[#9295C0]",
    duration: "25s",
    delay: "-4s",
    hideOnMobile: true,
  },
  {
    id: "f8",
    icon: "clock",
    top: "85%",
    left: "8%",
    size: "h-10 w-10",
    color: "text-[#F06E95]",
    duration: "29s",
    delay: "-11s",
    alt: true,
    hideOnMobile: true,
  },
  {
    id: "f9",
    icon: "book",
    top: "22%",
    left: "48%",
    size: "h-9 w-9",
    color: "text-[#AB82A4]",
    duration: "30s",
    delay: "-17s",
    hideOnMobile: true,
  },
  {
    id: "f10",
    icon: "cap",
    top: "74%",
    left: "52%",
    size: "h-10 w-10",
    color: "text-[#FC9390]",
    duration: "26s",
    delay: "-8s",
    alt: true,
    hideOnMobile: true,
  },
];

function StudySvg({ icon, className }: { icon: IconName; className: string }) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.35,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
  };

  switch (icon) {
    case "cap":
      return (
        <svg {...props}>
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      );
    case "book":
      return (
        <svg {...props}>
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      );
    case "laptop":
      return (
        <svg {...props}>
          <rect width="18" height="12" x="3" y="4" rx="2" />
          <line x1="2" x2="22" y1="20" y2="20" />
        </svg>
      );
    case "pencil":
      return (
        <svg {...props}>
          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          <path d="m15 5 4 4" />
        </svg>
      );
    case "bulb":
      return (
        <svg {...props}>
          <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
          <path d="M9 18h6" />
          <path d="M10 22h4" />
        </svg>
      );
    case "clock":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "cpu":
      return (
        <svg {...props}>
          <rect width="16" height="16" x="4" y="4" rx="2" />
          <rect width="6" height="6" x="9" y="9" rx="1" />
          <path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2" />
        </svg>
      );
    case "notebook":
    default:
      return (
        <svg {...props}>
          <path d="M2 6h4M2 10h4M2 14h4M2 18h4" />
          <rect width="16" height="20" x="4" y="2" rx="2" />
          <path d="M9.5 8h5M9.5 12H16M9.5 16H14" />
        </svg>
      );
  }
}

export function StudyBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      {FLOATING_ICONS.map((item) => (
        <div
          key={item.id}
          style={{
            top: item.top,
            left: item.left,
            animationDuration: item.duration,
            animationDelay: item.delay,
          }}
          className={`absolute opacity-[0.09] dark:opacity-[0.075] ${
            item.alt ? "animate-icon-drift-alt" : "animate-icon-drift"
          } ${item.color} ${item.hideOnMobile ? "hidden md:block" : "block"}`}
        >
          <StudySvg icon={item.icon} className={item.size} />
        </div>
      ))}
    </div>
  );
}
