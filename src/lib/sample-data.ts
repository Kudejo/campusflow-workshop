import type { ClassSession, Course, Task } from "@/types";

export const courses: Course[] = [
  { id: "chm201", code: "CHM 201", title: "Organic Chemistry I", color: 1 },
  { id: "mth210", code: "MTH 210", title: "Linear Algebra", color: 2 },
  { id: "csc205", code: "CSC 205", title: "Data Structures", color: 3 },
  { id: "eng150", code: "ENG 150", title: "Academic Writing", color: 4 },
  { id: "phy202", code: "PHY 202", title: "Electricity and Magnetism", color: 5 },
];

export const classSessions: ClassSession[] = [
  { id: "s1", courseId: "chm201", weekday: 1, start: "09:00", end: "10:00", location: "Science Block, LT 2", kind: "lecture" },
  { id: "s2", courseId: "mth210", weekday: 1, start: "11:00", end: "12:00", location: "Maths Building, Room 104", kind: "lecture" },
  { id: "s3", courseId: "csc205", weekday: 2, start: "10:00", end: "12:00", location: "Computer Lab 3", kind: "lab" },
  { id: "s4", courseId: "eng150", weekday: 2, start: "14:00", end: "15:00", location: "Arts Hall, Seminar Room B", kind: "tutorial" },
  { id: "s5", courseId: "phy202", weekday: 3, start: "09:00", end: "10:00", location: "Physics Theatre", kind: "lecture" },
  { id: "s6", courseId: "chm201", weekday: 3, start: "13:00", end: "16:00", location: "Chemistry Lab 1", kind: "lab" },
  { id: "s7", courseId: "mth210", weekday: 4, start: "10:00", end: "11:00", location: "Maths Building, Room 210", kind: "tutorial" },
  { id: "s8", courseId: "csc205", weekday: 4, start: "14:00", end: "15:00", location: "Engineering LT 1", kind: "lecture" },
  { id: "s9", courseId: "phy202", weekday: 5, start: "11:00", end: "13:00", location: "Physics Lab 2", kind: "lab" },
  { id: "s10", courseId: "eng150", weekday: 5, start: "15:00", end: "16:00", location: "Arts Hall, LT 4", kind: "lecture" },
];

/** `now` shifted by whole days, then set to the given local time. */
function at(now: Date, dayOffset: number, hours: number, minutes = 0): string {
  const d = new Date(now);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

/** `now` shifted by minutes (keeps "later today" valid whatever the time). */
function inMinutes(now: Date, minutes: number): string {
  return new Date(now.getTime() + minutes * 60_000).toISOString();
}

/** Minutes until 23:59 today, at least 1. */
function minutesLeftToday(now: Date): number {
  const end = new Date(now);
  end.setHours(23, 59, 0, 0);
  return Math.max(1, Math.floor((end.getTime() - now.getTime()) / 60_000));
}

/**
 * Sample tasks with due dates relative to `now`. Pure: depends only on its argument.
 * Two overdue, two later today, five in the next seven days, two later and one done today.
 */
export function createSampleTasks(now: Date): Task[] {
  const left = minutesLeftToday(now);

  return [
    {
      id: "t1",
      title: "Submit titration lab report",
      courseId: "chm201",
      due: at(now, -1, 17),
      priority: "high",
      notes: "Include the error analysis and the graph of pH against volume.",
      subtasks: [
        { id: "t1a", title: "Plot titration curve", done: true },
        { id: "t1b", title: "Write error analysis", done: false },
        { id: "t1c", title: "Proofread and export PDF", done: false },
      ],
      completedAt: null,
    },
    {
      id: "t2",
      title: "Email tutor about missed tutorial",
      courseId: "mth210",
      due: inMinutes(now, -90),
      priority: "medium",
      notes: "",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "t3",
      title: "Problem set 6: eigenvalues and diagonalisation",
      courseId: "mth210",
      due: inMinutes(now, Math.min(left, Math.max(1, Math.round(left * 0.4)))),
      priority: "high",
      notes: "Questions 1–8. Question 7 needs the spectral theorem.",
      subtasks: [
        { id: "t3a", title: "Questions 1–4", done: true },
        { id: "t3b", title: "Questions 5–8", done: false },
      ],
      completedAt: null,
    },
    {
      id: "t4",
      title: "Read chapter 4 of the writing handbook",
      courseId: "eng150",
      due: inMinutes(now, left),
      priority: "low",
      notes: "",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "t5",
      title: "Implement a binary search tree with insert, delete and in-order traversal, then write unit tests that cover the edge cases from the lab sheet",
      courseId: "csc205",
      due: at(now, 1, 10),
      priority: "high",
      notes: "Push to the course repository before the lab starts.",
      subtasks: [
        { id: "t5a", title: "Insert and search", done: true },
        { id: "t5b", title: "Delete with two children", done: false },
        { id: "t5c", title: "In-order traversal", done: true },
        { id: "t5d", title: "Unit tests", done: false },
        { id: "t5e", title: "Push to repository", done: false },
      ],
      completedAt: null,
    },
    {
      id: "t6",
      title: "Pay library fine",
      courseId: null,
      due: at(now, 2, 12),
      priority: "low",
      notes: "Two overdue books, about £3.",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "t7",
      title: "Physics quiz: Gauss's law",
      courseId: "phy202",
      due: at(now, 3, 9),
      priority: "medium",
      notes: "Revise flux through spheres and cylinders.",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "t8",
      title: "Draft essay introduction",
      courseId: "eng150",
      due: at(now, 4, 23, 59),
      priority: "medium",
      notes: "Thesis statement and three supporting points.",
      subtasks: [
        { id: "t8a", title: "Choose topic", done: true },
        { id: "t8b", title: "Write thesis statement", done: false },
      ],
      completedAt: null,
    },
    {
      id: "t9",
      title: "Pre-lab questions: aldehydes",
      courseId: "chm201",
      due: at(now, 6, 13),
      priority: "medium",
      notes: "",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "t10",
      title: "Revise for linear algebra midterm",
      courseId: "mth210",
      due: at(now, 12, 9),
      priority: "high",
      notes: "Past papers from 2023 and 2024.",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "t11",
      title: "Group project: data structures proposal",
      courseId: "csc205",
      due: at(now, 18, 17),
      priority: "medium",
      notes: "",
      subtasks: [],
      completedAt: null,
    },
    {
      id: "t12",
      title: "Watch electromagnetism lecture recording",
      courseId: "phy202",
      due: at(now, 0, 9),
      priority: "low",
      notes: "",
      subtasks: [],
      completedAt: inMinutes(now, -30),
    },
  ];
}
