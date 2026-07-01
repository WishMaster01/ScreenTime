import { prisma } from "../prisma.js";
import { cleanText, safeError } from "../lib/validation.js";
import { moderateReview, summarizeReviews } from "../services/reviewService.js";
import { ensureUser } from "../services/userService.js";

export const listReviews = async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({ where: { movieId: req.params.movieId, isVisible: true }, include: { user: { select: { id: true, name: true, image: true } } }, orderBy: { createdAt: "desc" } });
    return res.json({ success: true, reviews, summary: summarizeReviews(reviews) });
  } catch (error) { return safeError(res, error, "Unable to load reviews"); }
};

export const upsertReview = async (req, res) => {
  try {
    const rating = Number(req.body.rating);
    const content = cleanText(req.body.content, 1200);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || content.length < 10) return res.status(400).json({ success: false, message: "Provide a 1–5 rating and at least 10 characters" });
    const moderation = moderateReview(content);
    await ensureUser(req.userId);
    const review = await prisma.review.upsert({
      where: { userId_movieId: { userId: req.userId, movieId: req.params.movieId } },
      update: { rating, content, moderation, isVisible: moderation.approved },
      create: { userId: req.userId, movieId: req.params.movieId, rating, content, moderation, isVisible: moderation.approved },
    });
    await prisma.userInteraction.create({ data: { userId: req.userId, movieId: req.params.movieId, type: "RATING", metadata: { rating } } });
    return res.status(201).json({ success: true, review, moderated: !moderation.approved });
  } catch (error) { return safeError(res, error, "Unable to save review"); }
};
