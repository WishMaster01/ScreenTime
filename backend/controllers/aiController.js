import { prisma } from "../prisma.js";
import { cleanText, safeError } from "../lib/validation.js";
import { askMovieAssistant } from "../services/aiService.js";
import { summarizeReviews } from "../services/reviewService.js";

export const movieAssistant = async (req, res) => {
  try {
    const message = cleanText(req.body.message, 800);
    if (message.length < 2) return res.status(400).json({ success: false, message: "Enter a movie question" });
    const userId = req.auth?.()?.userId || null;
    const history = Array.isArray(req.body.history) ? req.body.history.slice(-8).filter((item) => ["user", "assistant"].includes(item?.role) && typeof item.content === "string") : [];
    const movies = await prisma.movie.findMany({ include: { shows: { where: { showDateTime: { gte: new Date() } }, orderBy: { showDateTime: "asc" } } } });
    const result = await askMovieAssistant({ message, movies, history });
    if (userId) {
      await prisma.assistantConversation.create({ data: { userId, messages: [...history, { role: "user", content: message }, { role: "assistant", content: result.answer }] } });
    }
    return res.json({ success: true, ...result });
  } catch (error) {
    return safeError(res, error, "Movie assistant is temporarily unavailable");
  }
};

export const reviewSummary = async (req, res) => {
  try {
    const movieId = cleanText(req.body.movieId, 100);
    if (!movieId) return res.status(400).json({ success: false, message: "movieId is required" });
    const reviews = await prisma.review.findMany({ where: { movieId, isVisible: true } });
    return res.json({ success: true, summary: summarizeReviews(reviews), provider: "local" });
  } catch (error) {
    return safeError(res, error, "Unable to summarize reviews");
  }
};
