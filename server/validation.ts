import { z } from "zod";
import { roles } from "../src/domain.js";
export const entrySchema = z.object({
  kind: z.enum(["Interview", "Resume", "Practice", "Skills"]),
  score: z.number().min(0).max(100),
  date: z.iso.datetime(),
  detail: z.string().max(200),
});
export const progressSchema = z.object({
  name: z.string().trim().min(1).max(60),
  role: z.enum(roles),
  skills: z.array(z.string().max(40)).max(30),
  completed: z.array(z.string().max(80)).max(100),
  history: z.array(entrySchema).max(100),
});
