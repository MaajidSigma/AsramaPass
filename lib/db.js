import { PrismaClient } from "@prisma/client";

const g = globalThis;
export const db = g.__asramapassDb ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.__asramapassDb = db;
