"use client";

import { useState, type FormEvent } from "react";
import { useUI } from "@/components/app-shell/ui-context";
import { usePreference } from "@/hooks/use-preference";
import { FOCUS_GOAL_MAX, FOCUS_GOAL_MIN, focusGoalPref } from "@/lib/preferences";

/** The weekly focus goal shown in the Week Pulse sidebar. */
export function FocusGoalSetting() {
  const [goal, setGoal] = usePreference(focusGoalPref);
  const { announce } = useUI();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("focus-goal") as HTMLInputElement;
    const value = Number(input.value);
    if (!Number.isInteger(value) || value < FOCUS_GOAL_MIN || value > FOCUS_GOAL_MAX) {
      setError(`Enter a whole number of minutes from ${FOCUS_GOAL_MIN} to ${FOCUS_GOAL_MAX}.`);
      input.focus();
      return;
    }
    setError(null);
    setGoal(value);
    announce(`Weekly focus goal set to ${value} minutes`);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">Weekly focus goal</h2>
      <p className="text-sm text-muted-foreground">
        The Week Pulse sidebar shows your focus minutes this week against this goal.
      </p>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="focus-goal" className="text-sm font-medium">
          Minutes per week
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            // Re-mount with the saved value once it loads or changes.
            key={goal}
            id="focus-goal"
            name="focus-goal"
            type="number"
            inputMode="numeric"
            min={FOCUS_GOAL_MIN}
            max={FOCUS_GOAL_MAX}
            step={15}
            defaultValue={goal}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "focus-goal-error" : "focus-goal-hint"}
            className="min-h-11 w-36 rounded-md border border-border-strong bg-surface px-3 tabular-nums aria-[invalid=true]:border-2 aria-[invalid=true]:border-danger"
          />
          <button
            type="submit"
            className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Save goal
          </button>
        </div>
        {error ? (
          <p id="focus-goal-error" className="text-sm font-semibold text-danger">
            <span aria-hidden="true">! </span>
            {error}
          </p>
        ) : (
          <p id="focus-goal-hint" className="text-sm text-muted-foreground">
            From {FOCUS_GOAL_MIN} to {FOCUS_GOAL_MAX} minutes. Saved in this browser.
          </p>
        )}
      </div>
    </form>
  );
}
