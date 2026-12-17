export const tabKeys = ["lectures", "books", "assignments", "exams"] as const;

export type TabKey = (typeof tabKeys)[number];
