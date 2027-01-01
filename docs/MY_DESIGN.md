# My CampusFlow: design and features

This build follows `prompts/BUILD_PROMPTS.md` with my own design choices. It doesn't copy the reference's ink-and-highlighter look.

## Palette: black and white

A strict monochrome palette: ink-black on white paper in light mode, and white on black in dark mode. There is no accent hue at all.

| Role | Light | Dark |
| --- | --- | --- |
| Background | `#F5F5F5` | `#0A0A0A` |
| Surface | `#FFFFFF` | `#141414` |
| Surface muted | `#EBEBEB` | `#1F1F1F` |
| Foreground, primary, focus | `#0A0A0A` | `#FAFAFA` |
| Muted foreground | `#525252` | `#A3A3A3` |
| Control borders | `#737373` | `#8A8A8A` |

- **Status without colour:** overdue, high-priority and done states are shown by icons, labels ("Overdue ·", "High priority") and weight, never by hue alone.
- **Form errors:** shown with a thicker border, bold text and a "!" marker.
- **Courses:** each has a grey level (black to mid-grey) for its dot, left edge and tint, and the course code is always shown next to it.
- **Contrast:** text is at least 6.5:1; control borders, the focus ring and course greys are at least 3:1. The table is at the top of `src/app/globals.css`.

## Typography

- **Space Grotesk** for display headings: a stark geometric grotesque that suits the monochrome look.
- **Geist** for interface text: neutral and very readable at small sizes.

Both are SIL OFL 1.1 fonts, loaded with `next/font/google` (see `docs/ASSET_MANIFEST.md`).

## Features

- **Today screen** (3.1–3.12): date heading and greeting, Overdue / Due today / This week / Completed today groups, a Next class card, and task details (a side panel on desktop, a full-screen sheet on mobile).
- **Add tasks** (4.3): the "Add task" buttons (sidebar, mobile floating button, and one per course) open a form in a native dialog. Title (1–120 characters) and due date are required; course, priority and notes (up to 1000 characters) are optional. Errors are specific, linked with `aria-describedby`, and focus moves to the first invalid field. The new task is saved and its details open.
- **Mark tasks complete** (4.1): the row checkbox and a Mark complete / Reopen button, announced to screen readers.
- **Save in the browser** (4.6): `localStorage` key `campusflow:v1`, validated on load. Corrupt or unavailable storage shows a notice instead of crashing.
- **Tasks page** (4.7): Overdue / Today / Next 7 days / Later / Completed groups, with Course, Status, Priority and Sort filters, a match count, Clear filters and an empty state.
- **Courses page** (4.9): one section per course with its grey left edge, weekly classes, next class and open tasks, plus a group for tasks with no course.
- **Weekly timetable** (4.8a–c): a week grid with deadlines and a live now line, week navigation and a weekend toggle. On mobile it becomes a day picker with an agenda.
- **Focus sessions** (new): start a 25- or 50-minute focus timer from a task's details. The timer bar stays on screen across pages and can be paused or stopped. Focus minutes are logged to the task, saved, and summarised as "X min focused today" on the Today screen.
- **Week Pulse sidebar** (new): a second sidebar on the right that shows the week at a glance: a live countdown to the next deadline (click to open it), how many tasks are due each of the next seven days with the busiest day, minutes focused this week against a goal set in Settings, and the next class. From 1280 px it is a fixed 300 px column that can be collapsed to a thin strip (the choice is saved); on narrower screens it slides in from the right, opened from the left sidebar or the phone's top bar.
- **Appearance setting** (new): System, Light or Dark on the Settings page. It is saved in the browser and applied before the first paint, so there is no flash.
