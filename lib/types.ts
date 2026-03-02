export type Member = {
  id: string;
  name: string;
  color: string;
  createdAt: string;
};

export type ChoreCategory = "Cleaning" | "Kitchen" | "Maintenance" | "Admin" | "Other";
export type ChorePriority = "High" | "Medium" | "Low";
export type RecurrenceType = "none" | "daily";

export type Chore = {
  id: string;
  title: string;
  description?: string;
  category: ChoreCategory;
  priority: ChorePriority;
  assigneeIds: string[];
  startDate: string; // "YYYY-MM-DD"
  time?: string; // "HH:MM"
  recurrence: { type: RecurrenceType; interval: number };
  createdAt: string;
};

export type Completion = {
  id: string;
  choreId: string;
  date: string; // "YYYY-MM-DD"
  completedBy: string; // member ID
  completedAt: string; // ISO datetime
  note?: string;
};
