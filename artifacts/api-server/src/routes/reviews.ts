import { Router, type IRouter, type NextFunction, type Request, type Response } from "express";
import { clerkClient, getAuth } from "@clerk/express";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod/v4";
import { db, productsTable, reviewsTable } from "@workspace/db";

const router: IRouter = Router();

const reviewInputSchema = z.object({
  name: z.string().trim().min(1).max(60),
  city: z.string().trim().min(1).max(80),
  rating: z.number().int().min(1).max(5),
  productHandle: z.string().trim().min(1).max(120),
  reviewText: z.string().trim().min(20).max(1500),
  consent: z.literal(true),
});

const moderationInputSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  verifiedOrderReference: z.string().trim().max(120).nullable().optional(),
});

type ReviewAdminDecision = "allowed" | "unauthenticated" | "forbidden" | "unconfigured";

function ownerEmailAllowlist(): Set<string> {
  return new Set(
    (process.env.REVIEW_ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

async function reviewAdminDecision(req: Request): Promise<ReviewAdminDecision> {
  const { userId } = getAuth(req);
  if (!userId) return "unauthenticated";

  const allowedEmails = ownerEmailAllowlist();
  if (allowedEmails.size === 0) return "unconfigured";

  const user = await clerkClient.users.getUser(userId);
  const verifiedEmails = user.emailAddresses
    .filter((email) => email.verification?.status === "verified")
    .map((email) => email.emailAddress.toLowerCase());
  return verifiedEmails.some((email) => allowedEmails.has(email)) ? "allowed" : "forbidden";
}

function denyAdminRequest(
  decision: Exclude<ReviewAdminDecision, "allowed">,
  res: Response,
): void {
  if (decision === "unauthenticated") {
    res.status(401).json({ error: "Sign in to manage reviews." });
  } else if (decision === "unconfigured") {
    res.status(503).json({ error: "Owner access is not configured yet." });
  } else {
    res.status(403).json({ error: "This account is not allowed to manage reviews." });
  }
}

function makeReviewTitle(reviewText: string): string {
  const normalized = reviewText.replace(/\s+/g, " ").trim();
  const firstSentence = normalized.split(/(?<=[.!?])\s+/)[0] ?? normalized;
  if (firstSentence.length <= 80) return firstSentence;
  return `${firstSentence.slice(0, 77).trimEnd()}…`;
}

async function selectAdminReview(id: number) {
  const [row] = await db
    .select({
      review: reviewsTable,
      productName: productsTable.name,
    })
    .from(reviewsTable)
    .innerJoin(productsTable, eq(reviewsTable.productHandle, productsTable.handle))
    .where(eq(reviewsTable.id, id))
    .limit(1);

  if (!row) return null;
  return {
    id: row.review.id,
    productHandle: row.review.productHandle,
    productName: row.productName,
    name: row.review.name,
    city: row.review.city,
    rating: row.review.rating,
    title: row.review.title,
    reviewText: row.review.reviewText,
    verifiedBuyer: Boolean(row.review.verifiedOrderReference),
    createdAt: row.review.createdAt.toISOString(),
    status: row.review.status as "pending" | "approved" | "rejected",
    verifiedOrderReference: row.review.verifiedOrderReference,
  };
}

router.get("/reviews", async (_req, res, next: NextFunction): Promise<void> => {
  try {
    const rows = await db
      .select({
        review: reviewsTable,
        productName: productsTable.name,
      })
      .from(reviewsTable)
      .innerJoin(productsTable, eq(reviewsTable.productHandle, productsTable.handle))
      .where(eq(reviewsTable.status, "approved"))
      .orderBy(desc(reviewsTable.createdAt), desc(reviewsTable.id));

    res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    res.json(
      rows.map(({ review, productName }) => ({
        id: review.id,
        productHandle: review.productHandle,
        productName,
        name: review.name.trim().split(/\s+/)[0] ?? review.name,
        city: review.city,
        rating: review.rating,
        title: review.title,
        reviewText: review.reviewText,
        verifiedBuyer: Boolean(review.verifiedOrderReference),
        createdAt: review.createdAt.toISOString(),
      })),
    );
  } catch (error) {
    next(error);
  }
});

router.post("/reviews", async (req, res, next: NextFunction): Promise<void> => {
  try {
    const parsed = reviewInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Check the review details and try again." });
      return;
    }

    const product = await db
      .select({ handle: productsTable.handle })
      .from(productsTable)
      .where(eq(productsTable.handle, parsed.data.productHandle))
      .limit(1);
    if (!product.length) {
      res.status(404).json({ error: "That product could not be found." });
      return;
    }

    const reviewText = parsed.data.reviewText.trim().replace(/\s+/g, " ");
    const [savedReview] = await db
      .insert(reviewsTable)
      .values({
        name: parsed.data.name.trim(),
        city: parsed.data.city.trim(),
        rating: parsed.data.rating,
        productHandle: parsed.data.productHandle,
        reviewText,
        title: makeReviewTitle(reviewText),
        consent: true,
        status: "pending",
      })
      .returning({ id: reviewsTable.id });

    res.status(201).json({
      id: savedReview.id,
      status: "pending",
      message: "Thank you. Your review is saved and will appear after approval.",
    });
  } catch (error) {
    next(error);
  }
});

router.get("/reviews/admin/pending", async (req, res, next: NextFunction): Promise<void> => {
  try {
    const decision = await reviewAdminDecision(req);
    if (decision !== "allowed") {
      denyAdminRequest(decision, res);
      return;
    }

    const rows = await db
      .select({
        review: reviewsTable,
        productName: productsTable.name,
      })
      .from(reviewsTable)
      .innerJoin(productsTable, eq(reviewsTable.productHandle, productsTable.handle))
      .where(eq(reviewsTable.status, "pending"))
      .orderBy(reviewsTable.createdAt, reviewsTable.id);

    res.setHeader("Cache-Control", "no-store");
    res.json(
      rows.map(({ review, productName }) => ({
        id: review.id,
        productHandle: review.productHandle,
        productName,
        name: review.name,
        city: review.city,
        rating: review.rating,
        title: review.title,
        reviewText: review.reviewText,
        verifiedBuyer: Boolean(review.verifiedOrderReference),
        createdAt: review.createdAt.toISOString(),
        status: review.status as "pending" | "approved" | "rejected",
        verifiedOrderReference: review.verifiedOrderReference,
      })),
    );
  } catch (error) {
    next(error);
  }
});

router.patch(
  "/reviews/admin/:id",
  async (req, res, next: NextFunction): Promise<void> => {
    try {
      const decision = await reviewAdminDecision(req);
      if (decision !== "allowed") {
        denyAdminRequest(decision, res);
        return;
      }

      const id = Number(req.params.id);
      const parsed = moderationInputSchema.safeParse(req.body);
      if (!Number.isSafeInteger(id) || id < 1 || !parsed.success) {
        res.status(400).json({ error: "Choose a valid review and moderation action." });
        return;
      }

      const { userId } = getAuth(req);
      const verifiedOrderReference =
        parsed.data.status === "approved"
          ? parsed.data.verifiedOrderReference?.trim() || null
          : null;
      const [updated] = await db
        .update(reviewsTable)
        .set({
          status: parsed.data.status,
          verifiedOrderReference,
          moderatedBy: userId ?? null,
          moderatedAt: new Date(),
        })
        .where(and(eq(reviewsTable.id, id), eq(reviewsTable.status, "pending")))
        .returning({ id: reviewsTable.id });

      if (!updated) {
        res.status(404).json({ error: "That pending review could not be found." });
        return;
      }

      const review = await selectAdminReview(id);
      if (!review) {
        res.status(404).json({ error: "That review could not be found." });
        return;
      }
      res.setHeader("Cache-Control", "no-store");
      res.json(review);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
