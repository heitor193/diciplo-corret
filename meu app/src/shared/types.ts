import z from "zod";

// User Profile Schema
export const UserProfileSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  bio: z.string().nullable(),
  goals: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;

export const UpdateUserProfileSchema = z.object({
  name: z.string().optional(),
  bio: z.string().optional(),
  goals: z.string().optional(),
});

// Category Schema
export const CategorySchema = z.object({
  id: z.number(),
  user_id: z.string(),
  name: z.string(),
  color: z.string().nullable(),
  icon: z.string().nullable(),
  sort_order: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Category = z.infer<typeof CategorySchema>;

export const CreateCategorySchema = z.object({
  name: z.string().min(1),
  color: z.string().optional(),
  icon: z.string().optional(),
});

export const UpdateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
  sort_order: z.number().optional(),
});

// Task Schema
export const TaskSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  category_id: z.number().nullable(),
  title: z.string(),
  description: z.string().nullable(),
  start_time: z.string().nullable(),
  duration_minutes: z.number().nullable(),
  priority: z.enum(["low", "medium", "high"]),
  recurrence: z.string().nullable(),
  status: z.enum(["pending", "completed", "postponed", "cancelled", "ignored"]),
  completed_at: z.string().nullable(),
  due_date: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Task = z.infer<typeof TaskSchema>;

export const CreateTaskSchema = z.object({
  category_id: z.number().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  start_time: z.string().optional(),
  duration_minutes: z.number().optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  recurrence: z.string().optional(),
  due_date: z.string().optional(),
});

export const UpdateTaskSchema = z.object({
  category_id: z.number().optional().nullable(),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  start_time: z.string().optional(),
  duration_minutes: z.number().optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  recurrence: z.string().optional(),
  status: z.enum(["pending", "completed", "postponed", "cancelled", "ignored"]).optional(),
  due_date: z.string().optional(),
});

// Daily Stats Schema
export const DailyStatsSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  date: z.string(),
  tasks_completed: z.number(),
  tasks_postponed: z.number(),
  tasks_cancelled: z.number(),
  tasks_ignored: z.number(),
  productivity_score: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type DailyStats = z.infer<typeof DailyStatsSchema>;
