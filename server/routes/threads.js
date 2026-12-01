
import { Router } from "express";
import prisma from "../prisma/client.js";

const router = Router();

// ─────────────────────────────────────────────────────────────
// GET /api/threads?search=<term>&sort=<newest|oldest>
//
// Prisma where + orderBy are used so the DATABASE
// handles filtering and sorting instead of JavaScript.
// ─────────────────────────────────────────────────────────────
router.get("/", async (req, res, next) => {
  try {
    const { search, sort } = req.query;

    // Build Prisma where condition
    const where = search
      ? {
          title: {
            contains: String(search),
            mode: "insensitive",
          },
        }
      : {};

    // Build Prisma sorting condition
    const orderBy = {
      createdAt: sort === "oldest" ? "asc" : "desc",
    };

    // Fetch filtered and sorted threads directly from database
    const threads = await prisma.thread.findMany({
      where,
      orderBy,
      include: {
        author: {
          select: {
            name: true,
            avatarUrl: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });

    res.json({ threads });
  } catch (error) {
    next(error);
  }
});

export default router;
