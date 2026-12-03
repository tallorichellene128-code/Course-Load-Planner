import { CourseCatalog } from "@/components/CourseCatalog";
import { CourseDetailDrawer } from "@/components/CourseDetailDrawer";
import { CourseFormModal } from "@/components/CourseFormModal";
import { Header } from "@/components/Header";
import { LoadProvider, LoadSummary } from "@/components/LoadContext";
import { StudyBackdrop } from "@/components/StudyBackdrop";
import { ToastContainer } from "@/components/ToastContainer";

export default function CoursesPage() {
  return (
    <LoadProvider>
      <div className="app-backdrop relative flex min-h-screen flex-col overflow-x-clip">
        {/* Top signature palette ribbon */}
        <div aria-hidden="true" className="palette-ribbon no-print h-[3px] w-full" />

        {/* Subtle drifting aurora orbs */}
        <div
          aria-hidden="true"
          className="animate-aurora pointer-events-none fixed -top-28 -left-24 h-80 w-80 rounded-full bg-[#6999A1]/20 blur-3xl dark:bg-[#6999A1]/18"
        />
        <div
          aria-hidden="true"
          className="animate-aurora-delayed pointer-events-none fixed top-16 -right-24 h-96 w-96 rounded-full bg-[#F06E95]/16 blur-3xl dark:bg-[#F06E95]/18"
        />
        <div
          aria-hidden="true"
          className="animate-aurora pointer-events-none fixed top-72 left-1/3 h-72 w-72 rounded-full bg-[#FEE3CA]/30 blur-3xl dark:bg-[#AB82A4]/12"
        />

        {/* Subtle masked architectural grid overlay */}
        <div
          aria-hidden="true"
          className="bg-grid-pattern pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />

        {/* Whisper-subtle floating study icons */}
        <StudyBackdrop />

        <Header />

        <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {/* Page heading */}
          <div className="animate-fade-up mb-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F06E95]/30 bg-gradient-to-r from-[#FEE3CA]/80 via-[#FC9390]/20 to-[#AB82A4]/15 px-3.5 py-1 text-xs font-semibold text-[#7A3550] shadow-xs dark:border-[#F06E95]/35 dark:from-[#AB82A4]/20 dark:via-[#F06E95]/15 dark:to-[#FC9390]/15 dark:text-[#FEE3CA]">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F06E95] opacity-80" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F06E95]" />
              </span>
              Academic Term Registration
            </div>

            <h1 className="mt-3.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
              Course Load{" "}
              <span className="text-gradient-flow">Planner</span>
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-foreground-muted sm:text-base">
              Build a conflict-free academic schedule. Choose your sections,
              visualize your weekly timetable, and export when ready.
            </p>
          </div>

          <LoadSummary />
          <CourseCatalog />
        </main>

        <CourseDetailDrawer />
        <CourseFormModal />
        <ToastContainer />
      </div>
    </LoadProvider>
  );
}
