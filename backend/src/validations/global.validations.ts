import z from "zod";

// Auth
export const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters long"),
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
  avatar: z.any().optional(),
});

export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

// Space
export const spaceCreateValidation = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().min(5, "Description must be at least 5 characters"),
  tags: z.array(z.string().min(1)).nonempty("At least one tag is required"),
  visibility: z.enum(["private", "public"]).default("private"),
});

// Note
export const noteValidation = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long"),
  content: z.string().min(5, "Content must be at least 5 characters long"),
});

// Task
export const taskValidation = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long"),
  description: z
    .string()
    .min(5, "Description must be at least 5 characters long"),
  status: z.enum(["todo", "in-progress", "done"]).default("todo"),
  priority: z.enum(["low", "medium", "high"]).default("low"),
  dueDate: z.coerce.date(),
  assignedTo: z.string(),
});
