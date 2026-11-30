import { Router, type IRouter } from "express";
import { db, productsTable, collectionsTable, newsletterTable, enquiriesTable } from "@workspace/db";
import { GetCatalogueResponse, SubscribeNewsletterBody, SubscribeNewsletterResponse, SendContactBody, SendContactResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/catalogue", async (_req, res): Promise<void> => {
  const [products, collections] = await Promise.all([
    db.select().from(productsTable).orderBy(productsTable.id),
    db.select({ handle: collectionsTable.handle, title: collectionsTable.title, subtitle: collectionsTable.subtitle }).from(collectionsTable).orderBy(collectionsTable.id),
  ]);
  res.setHeader("Cache-Control", "public, max-age=30");
  res.json(GetCatalogueResponse.parse({ products, collections, previewMode: true, bundleDiscountPercent: 10 }));
});

router.post("/newsletter", async (req, res): Promise<void> => {
  const parsed = SubscribeNewsletterBody.safeParse(req.body);
  if (!parsed.success || parsed.data.consent !== true) {
    res.status(400).json({ error: "Enter a valid email and agree to receive updates." });
    return;
  }
  await db.insert(newsletterTable).values({ email: parsed.data.email.trim().toLowerCase() }).onConflictDoNothing();
  res.status(201).json(SubscribeNewsletterResponse.parse({ message: "You're on the list. Your email has been saved for future updates." }));
});

router.post("/contact", async (req, res): Promise<void> => {
  const parsed = SendContactBody.safeParse(req.body);
  if (!parsed.success || !parsed.data.name.trim() || parsed.data.message.trim().length < 10) {
    res.status(400).json({ error: "Enter your name, valid email and a message of at least 10 characters." });
    return;
  }
  await db.insert(enquiriesTable).values({
    name: parsed.data.name.trim(),
    email: parsed.data.email.trim().toLowerCase(),
    message: parsed.data.message.trim(),
  });
  res.status(201).json(SendContactResponse.parse({ message: "Your enquiry has been saved. Email delivery is not connected yet." }));
});

export default router;
