import type { ReactNode } from "react";
import { FocusBar } from "@/components/focus/focus-bar";
import { FocusProvider } from "@/components/focus/focus-context";
import { AddTaskDialog } from "@/components/tasks/add-task-dialog";
import { TaskDetailsHost } from "@/components/tasks/task-details";
import { WeekPulseDrawer } from "@/components/week-pulse/week-pulse-drawer";
import { WeekPulseRail } from "@/components/week-pulse/week-pulse-rail";
import { MainContent } from "./main-content";
import { MobileAddButton, MobileBottomNav, MobileTopBar } from "./mobile-nav";
import { Sidebar } from "./sidebar";
import { UIProvider } from "./ui-context";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <UIProvider>
      <FocusProvider>
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to main content
        </a>
        <Sidebar />
        <MobileTopBar />
        <MainContent>{children}</MainContent>
        <WeekPulseRail />
        <MobileAddButton />
        <MobileBottomNav />
        <FocusBar />
        <TaskDetailsHost />
        <AddTaskDialog />
        <WeekPulseDrawer />
      </FocusProvider>
    </UIProvider>
  );
}
