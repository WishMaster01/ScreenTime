import { prisma } from "../prisma.js";
import { serializeMovie } from "../lib/serialize.js";
import { safeError } from "../lib/validation.js";
import { getRecommendations } from "../services/recommendationService.js";

export const recommendations = async (req, res) => {
  try {
    const result = await getRecommendations(req.auth?.()?.userId);
    const serialized = Object.fromEntries(Object.entries(result).map(([key, movies]) => [key, movies.map(serializeMovie)]));
    return res.json({ success: true, sections: serialized });
  } catch (error) {
    return safeError(res, error, "Unable to build recommendations");
  }
};

export const trackInteraction = async (req, res) => {
  try {
    const allowedTypes = new Set(["SEARCH", "TRAILER_WATCH", "WISHLIST", "RATING", "VIEW"]);
    const type = String(req.body.type || "").toUpperCase();
    if (!allowedTypes.has(type)) return res.status(400).json({ success: false, message: "Invalid interaction type" });
    if (req.body.movieId) {
      const exists = await prisma.movie.count({ where: { id: String(req.body.movieId) } });
      if (!exists) return res.status(404).json({ success: false, message: "Movie not found" });
    }
    await prisma.userInteraction.create({
      data: { userId: req.auth?.()?.userId || null, movieId: req.body.movieId ? String(req.body.movieId) : null, type, metadata: req.body.metadata || undefined },
    });
    return res.status(201).json({ success: true });
  } catch (error) {
    return safeError(res, error, "Unable to record interaction");
  }
};
