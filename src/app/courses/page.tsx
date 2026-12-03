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

        <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-16 lg:px-8">
          {/* Centered Hero Heading */}
          <div className="animate-fade-up mx-auto mb-10 max-w-2xl text-center">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
              Plan Smarter.{" "}
              <span className="text-gradient-flow">Own Your Semester.</span>
            </h1>
            <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-foreground-muted sm:text-base">
              Mix sections, spot clashes before enrollment day, and lock in a
              stress-free weekly schedule you can export in one click.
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
