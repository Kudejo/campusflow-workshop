import type { Metadata } from "next";
import { AppearanceSetting } from "@/components/settings/appearance-setting";
import { FocusGoalSetting } from "@/components/settings/focus-goal-setting";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <header className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold lg:text-4xl">Settings</h1>
        <p className="text-muted-foreground">Preferences for CampusFlow on this device.</p>
      </header>
      <div className="flex flex-col gap-6">
        <div className="rounded-lg border border-border bg-surface p-5 sm:p-6">
          <AppearanceSetting />
        </div>
        <div className="rounded-lg border border-border bg-surface p-5 sm:p-6">
          <FocusGoalSetting />
        </div>
      </div>
    </div>
  );
}
