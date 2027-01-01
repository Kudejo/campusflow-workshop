"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlusIcon } from "@heroicons/react/20/solid";
import { ChartBarIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { useUI } from "./ui-context";
import { LogoMark } from "./logo-mark";
import { isActive, primaryNav, settingsNav, type NavItem } from "./nav-items";

function SidebarLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item.href);
  const Icon = active ? item.activeIcon : item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors md:justify-center lg:justify-start",
        active
          ? "bg-surface-muted font-semibold text-foreground"
          : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
      )}
    >
      <Icon aria-hidden="true" className="size-6 shrink-0" />
      <span className="md:sr-only lg:not-sr-only">{item.label}</span>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { openAddTask, openPulseDrawer } = useUI();

  return (
    <aside
      aria-label="Main"
      className="fixed inset-y-0 left-0 z-30 hidden w-16 flex-col border-r border-border bg-surface px-2 py-4 md:flex lg:w-60 lg:px-3"
    >
      <Link
        href="/"
        className="mb-6 flex items-center gap-2.5 rounded-md px-1 md:justify-center lg:justify-start lg:px-2"
      >
        <LogoMark />
        <span className="font-display text-lg font-semibold tracking-tight md:sr-only lg:not-sr-only">
          CampusFlow
        </span>
      </Link>


      <button
        type="button"
        onClick={(e) => openAddTask(e.currentTarget)}
        aria-haspopup="dialog"
        className="mb-6 flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
      >
        <PlusIcon aria-hidden="true" className="size-5 shrink-0" />
        <span className="md:sr-only lg:not-sr-only">Add task</span>
      </button>

      <nav aria-label="Primary" className="flex flex-1 flex-col">
        <ul className="flex flex-col gap-1">
          {primaryNav.map((item) => (
            <li key={item.href}>
              <SidebarLink item={item} pathname={pathname} />
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-col gap-1">
          {/* From 1280 px Week Pulse is always on screen as its own sidebar. */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={(e) => openPulseDrawer(e.currentTarget)}
            className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground md:justify-center lg:justify-start xl:hidden"
          >
            <ChartBarIcon aria-hidden="true" className="size-6 shrink-0" />
            <span className="md:sr-only lg:not-sr-only">Week Pulse</span>
          </button>
          <SidebarLink item={settingsNav} pathname={pathname} />
        </div>
      </nav>
    </aside>
  );
}
