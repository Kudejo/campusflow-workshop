import {
  AcademicCapIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  Cog6ToothIcon,
  HomeIcon,
} from "@heroicons/react/24/outline";
import {
  AcademicCapIcon as AcademicCapSolid,
  CalendarDaysIcon as CalendarDaysSolid,
  CheckCircleIcon as CheckCircleSolid,
  Cog6ToothIcon as Cog6ToothSolid,
  HomeIcon as HomeSolid,
} from "@heroicons/react/24/solid";
import type { ComponentType, SVGProps } from "react";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export interface NavItem {
  href: "/" | "/tasks" | "/schedule" | "/courses" | "/settings";
  label: string;
  icon: Icon;
  activeIcon: Icon;
}

export const primaryNav: NavItem[] = [
  { href: "/", label: "Today", icon: HomeIcon, activeIcon: HomeSolid },
  { href: "/tasks", label: "Tasks", icon: CheckCircleIcon, activeIcon: CheckCircleSolid },
  { href: "/schedule", label: "Schedule", icon: CalendarDaysIcon, activeIcon: CalendarDaysSolid },
  { href: "/courses", label: "Courses", icon: AcademicCapIcon, activeIcon: AcademicCapSolid },
];

export const settingsNav: NavItem = {
  href: "/settings",
  label: "Settings",
  icon: Cog6ToothIcon,
  activeIcon: Cog6ToothSolid,
};

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
