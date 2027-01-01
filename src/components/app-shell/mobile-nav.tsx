"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartBarIcon, Cog6ToothIcon } from "@heroicons/react/24/outline";
import { Cog6ToothIcon as Cog6ToothSolid, PlusIcon } from "@heroicons/react/24/solid";
import { cn } from "@/lib/utils";
import { LogoMark } from "./logo-mark";
import { isActive, primaryNav, settingsNav } from "./nav-items";
import { useFocus } from "@/components/focus/focus-context";
import { useUI } from "./ui-context";

export function MobileTopBar() {
  const pathname = usePathname();
  const settingsActive = isActive(pathname, settingsNav.href);
  const SettingsIcon = settingsActive ? Cog6ToothSolid : Cog6ToothIcon;
  const { openPulseDrawer } = useUI();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur md:hidden">
      <Link href="/" className="flex items-center gap-2 rounded-md">
        <LogoMark className="size-7" />
        <span className="font-display text-base font-semibold tracking-tight">CampusFlow</span>
      </Link>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Week Pulse"
          aria-haspopup="dialog"
          onClick={(e) => openPulseDrawer(e.currentTarget)}
          className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-surface-muted hover:text-foreground"
        >
          <ChartBarIcon aria-hidden="true" className="size-6" />
        </button>
        <Link
          href="/settings"
          aria-label="Settings"
          aria-current={settingsActive ? "page" : undefined}
          className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-surface-muted hover:text-foreground"
        >
          <SettingsIcon aria-hidden="true" className="size-6" />
        </Link>
      </div>
    </header>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-4">
        {primaryNav.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = active ? item.activeIcon : item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-14 items-center justify-center rounded-full transition-colors",
                    active && "bg-surface-muted",
                  )}
                >
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The floating Add task button on small screens. */
export function MobileAddButton() {
  const { openAddTask } = useUI();
  const { session } = useFocus();
  return (
    <button
      type="button"
      aria-label="Add task"
      aria-haspopup="dialog"
      onClick={(e) => openAddTask(e.currentTarget)}
      className={cn(
        "fixed right-4 z-30 flex",
        // Sit above the focus timer bar while a session runs.
        session
          ? "bottom-[calc(9.25rem+env(safe-area-inset-bottom))]"
          : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))]",
        "size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-overlay transition-colors hover:bg-primary-hover md:hidden",
      )}
    >
      <PlusIcon aria-hidden="true" className="size-6" />
    </button>
  );
}
