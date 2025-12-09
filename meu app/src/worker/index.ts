import { Hono } from "hono";
import { cors } from "hono/cors";
import { getCookie, setCookie } from "hono/cookie";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import {
  CreateCategorySchema,
  UpdateCategorySchema,
  CreateTaskSchema,
  UpdateTaskSchema,
  UpdateUserProfileSchema,
} from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// ==================== AUTH ENDPOINTS ====================

app.get("/api/oauth/google/redirect_url", async (c) => {
  const redirectUrl = await getOAuthRedirectUrl("google", {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  return c.json(c.get("user"));
});

app.get("/api/logout", async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === "string") {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// ==================== USER PROFILE ENDPOINTS ====================

app.get("/api/profile", authMiddleware, async (c) => {
  const user = c.get("user")!;

  const profile = await c.env.DB.prepare(
    "SELECT * FROM users WHERE id = ?"
  ).bind(user.id).first();

  if (!profile) {
    // Create profile if it doesn't exist
    await c.env.DB.prepare(
      "INSERT INTO users (id, name, bio, goals) VALUES (?, ?, ?, ?)"
    ).bind(user.id, user.google_user_data.name || null, null, null).run();

    const newProfile = await c.env.DB.prepare(
      "SELECT * FROM users WHERE id = ?"
    ).bind(user.id).first();

    return c.json(newProfile);
  }

  return c.json(profile);
});

app.put("/api/profile", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const body = await c.req.json();
  const validated = UpdateUserProfileSchema.parse(body);

  const updates: string[] = [];
  const values: any[] = [];

  if (validated.name !== undefined) {
    updates.push("name = ?");
    values.push(validated.name);
  }
  if (validated.bio !== undefined) {
    updates.push("bio = ?");
    values.push(validated.bio);
  }
  if (validated.goals !== undefined) {
    updates.push("goals = ?");
    values.push(validated.goals);
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  values.push(user.id);

  await c.env.DB.prepare(
    `UPDATE users SET ${updates.join(", ")} WHERE id = ?`
  ).bind(...values).run();

  const profile = await c.env.DB.prepare(
    "SELECT * FROM users WHERE id = ?"
  ).bind(user.id).first();

  return c.json(profile);
});

// ==================== CATEGORY ENDPOINTS ====================

app.get("/api/categories", authMiddleware, async (c) => {
  const user = c.get("user")!;

  const { results } = await c.env.DB.prepare(
    "SELECT * FROM categories WHERE user_id = ? ORDER BY sort_order ASC, created_at ASC"
  ).bind(user.id).all();

  return c.json(results);
});

app.post("/api/categories", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const body = await c.req.json();
  const validated = CreateCategorySchema.parse(body);

  const maxOrder = await c.env.DB.prepare(
    "SELECT MAX(sort_order) as max_order FROM categories WHERE user_id = ?"
  ).bind(user.id).first<{ max_order: number | null }>();

  const sortOrder = (maxOrder?.max_order || 0) + 1;

  const result = await c.env.DB.prepare(
    "INSERT INTO categories (user_id, name, color, icon, sort_order) VALUES (?, ?, ?, ?, ?)"
  ).bind(
    user.id,
    validated.name,
    validated.color || null,
    validated.icon || null,
    sortOrder
  ).run();

  const category = await c.env.DB.prepare(
    "SELECT * FROM categories WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(category, 201);
});

app.put("/api/categories/:id", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const id = c.req.param("id");
  const body = await c.req.json();
  const validated = UpdateCategorySchema.parse(body);

  const existing = await c.env.DB.prepare(
    "SELECT * FROM categories WHERE id = ? AND user_id = ?"
  ).bind(id, user.id).first();

  if (!existing) {
    return c.json({ error: "Category not found" }, 404);
  }

  const updates: string[] = [];
  const values: any[] = [];

  if (validated.name !== undefined) {
    updates.push("name = ?");
    values.push(validated.name);
  }
  if (validated.color !== undefined) {
    updates.push("color = ?");
    values.push(validated.color);
  }
  if (validated.icon !== undefined) {
    updates.push("icon = ?");
    values.push(validated.icon);
  }
  if (validated.sort_order !== undefined) {
    updates.push("sort_order = ?");
    values.push(validated.sort_order);
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  values.push(id, user.id);

  await c.env.DB.prepare(
    `UPDATE categories SET ${updates.join(", ")} WHERE id = ? AND user_id = ?`
  ).bind(...values).run();

  const category = await c.env.DB.prepare(
    "SELECT * FROM categories WHERE id = ?"
  ).bind(id).first();

  return c.json(category);
});

app.delete("/api/categories/:id", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const id = c.req.param("id");

  const existing = await c.env.DB.prepare(
    "SELECT * FROM categories WHERE id = ? AND user_id = ?"
  ).bind(id, user.id).first();

  if (!existing) {
    return c.json({ error: "Category not found" }, 404);
  }

  await c.env.DB.prepare(
    "DELETE FROM categories WHERE id = ? AND user_id = ?"
  ).bind(id, user.id).run();

  return c.json({ success: true });
});

// ==================== TASK ENDPOINTS ====================

app.get("/api/tasks", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const date = c.req.query("date");
  const status = c.req.query("status");
  const category_id = c.req.query("category_id");

  let query = "SELECT * FROM tasks WHERE user_id = ?";
  const bindings: any[] = [user.id];

  if (date) {
    query += " AND due_date = ?";
    bindings.push(date);
  }

  if (status) {
    query += " AND status = ?";
    bindings.push(status);
  }

  if (category_id) {
    query += " AND category_id = ?";
    bindings.push(category_id);
  }

  query += " ORDER BY start_time ASC, created_at DESC";

  const { results } = await c.env.DB.prepare(query).bind(...bindings).all();

  return c.json(results);
});

app.post("/api/tasks", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const body = await c.req.json();
  const validated = CreateTaskSchema.parse(body);

  const result = await c.env.DB.prepare(
    `INSERT INTO tasks (user_id, category_id, title, description, start_time, 
     duration_minutes, priority, recurrence, due_date) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    user.id,
    validated.category_id || null,
    validated.title,
    validated.description || null,
    validated.start_time || null,
    validated.duration_minutes || null,
    validated.priority || "medium",
    validated.recurrence || null,
    validated.due_date || null
  ).run();

  const task = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(task, 201);
});

app.put("/api/tasks/:id", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const id = c.req.param("id");
  const body = await c.req.json();
  const validated = UpdateTaskSchema.parse(body);

  const existing = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?"
  ).bind(id, user.id).first();

  if (!existing) {
    return c.json({ error: "Task not found" }, 404);
  }

  const updates: string[] = [];
  const values: any[] = [];

  if (validated.category_id !== undefined) {
    updates.push("category_id = ?");
    values.push(validated.category_id);
  }
  if (validated.title !== undefined) {
    updates.push("title = ?");
    values.push(validated.title);
  }
  if (validated.description !== undefined) {
    updates.push("description = ?");
    values.push(validated.description);
  }
  if (validated.start_time !== undefined) {
    updates.push("start_time = ?");
    values.push(validated.start_time);
  }
  if (validated.duration_minutes !== undefined) {
    updates.push("duration_minutes = ?");
    values.push(validated.duration_minutes);
  }
  if (validated.priority !== undefined) {
    updates.push("priority = ?");
    values.push(validated.priority);
  }
  if (validated.recurrence !== undefined) {
    updates.push("recurrence = ?");
    values.push(validated.recurrence);
  }
  if (validated.status !== undefined) {
    updates.push("status = ?");
    values.push(validated.status);
    
    if (validated.status === "completed") {
      updates.push("completed_at = CURRENT_TIMESTAMP");
    }
  }
  if (validated.due_date !== undefined) {
    updates.push("due_date = ?");
    values.push(validated.due_date);
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  values.push(id, user.id);

  await c.env.DB.prepare(
    `UPDATE tasks SET ${updates.join(", ")} WHERE id = ? AND user_id = ?`
  ).bind(...values).run();

  const task = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ?"
  ).bind(id).first();

  return c.json(task);
});

app.delete("/api/tasks/:id", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const id = c.req.param("id");

  const existing = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?"
  ).bind(id, user.id).first();

  if (!existing) {
    return c.json({ error: "Task not found" }, 404);
  }

  await c.env.DB.prepare(
    "DELETE FROM tasks WHERE id = ? AND user_id = ?"
  ).bind(id, user.id).run();

  return c.json({ success: true });
});

// ==================== STATS ENDPOINTS ====================

app.get("/api/stats/daily", authMiddleware, async (c) => {
  const user = c.get("user")!;
  const date = c.req.query("date") || new Date().toISOString().split("T")[0];

  const stats = await c.env.DB.prepare(
    "SELECT * FROM daily_stats WHERE user_id = ? AND date = ?"
  ).bind(user.id, date).first();

  if (!stats) {
    return c.json({
      date,
      tasks_completed: 0,
      tasks_postponed: 0,
      tasks_cancelled: 0,
      tasks_ignored: 0,
      productivity_score: 0,
    });
  }

  return c.json(stats);
});

app.get("/api/stats/streak", authMiddleware, async (c) => {
  const user = c.get("user")!;

  const { results } = await c.env.DB.prepare(
    `SELECT date, tasks_completed FROM daily_stats 
     WHERE user_id = ? AND tasks_completed > 0 
     ORDER BY date DESC LIMIT 365`
  ).bind(user.id).all();

  let currentStreak = 0;
  const today = new Date().toISOString().split("T")[0];
  let checkDate = new Date();

  for (let i = 0; i < 365; i++) {
    const dateStr = checkDate.toISOString().split("T")[0];
    const dayStats = results.find((r: any) => r.date === dateStr);
    
    if (dayStats && dayStats.tasks_completed > 0) {
      currentStreak++;
    } else if (dateStr !== today) {
      break;
    }
    
    checkDate.setDate(checkDate.getDate() - 1);
  }

  return c.json({ streak: currentStreak });
});

app.get("/api/stats/weekly", authMiddleware, async (c) => {
  const user = c.get("user")!;
  
  const { results } = await c.env.DB.prepare(
    `SELECT date, tasks_completed, tasks_postponed, tasks_cancelled, tasks_ignored 
     FROM daily_stats WHERE user_id = ? 
     ORDER BY date DESC LIMIT 7`
  ).bind(user.id).all();

  return c.json(results.reverse());
});

export default app;
