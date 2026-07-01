import { prisma } from "../prisma.js";
import { safeError } from "../lib/validation.js";
import { getRecommendations } from "../services/recommendationService.js";
import { ensureUser } from "../services/userService.js";
import { serializeMovie } from "../lib/serialize.js";

const badgeList = ({ bookings, genres, points }) => [
  bookings.length > 0 && "First Booking",
  bookings.some((booking) => [0, 6].includes(new Date(booking.show.showDateTime).getDay())) && "Weekend Watcher",
  genres.has("thriller") && "Thriller Fan",
  bookings.some((booking) => (booking.bookedSeats || []).length >= 4) && "Family Planner",
  points >= 500 && "Premium Viewer",
].filter(Boolean);

export const getDashboard = async (req, res) => {
  try {
    await ensureUser(req.userId);
    const [user, bookings, preference, recommendations, notifications] = await Promise.all([
      prisma.user.findUnique({ where: { id: req.userId }, include: { loyaltyLedger: { orderBy: { createdAt: "desc" }, take: 10 } } }),
      prisma.booking.findMany({ where: { userId: req.userId }, include: { show: { include: { movie: true } } }, orderBy: { createdAt: "desc" } }),
      prisma.userPreference.findUnique({ where: { userId: req.userId } }),
      getRecommendations(req.userId),
      prisma.notification.findMany({ where: { userId: req.userId }, orderBy: { createdAt: "desc" }, take: 10 }),
    ]);
    const now = new Date();
    const genres = new Set(bookings.flatMap((booking) => (booking.show.movie.genres || []).map((genre) => String(genre.name || genre).toLowerCase())));
    return res.json({ success: true, dashboard: {
      profile: { name: user.name, loyaltyPoints: user.loyaltyPoints, badges: badgeList({ bookings, genres, points: user.loyaltyPoints }) },
      upcomingBookings: bookings.filter((booking) => new Date(booking.show.showDateTime) >= now),
      pastBookings: bookings.filter((booking) => new Date(booking.show.showDateTime) < now),
      preference,
      recommendations: recommendations.recommended.slice(0, 4).map(serializeMovie),
      notifications,
    } });
  } catch (error) { return safeError(res, error, "Unable to load dashboard"); }
};

export const updatePreferences = async (req, res) => {
  try {
    await ensureUser(req.userId);
    const data = {
      likedGenres: Array.isArray(req.body.likedGenres) ? req.body.likedGenres.slice(0, 12) : [],
      languages: Array.isArray(req.body.languages) ? req.body.languages.slice(0, 8) : [],
      city: req.body.city ? String(req.body.city).slice(0, 80) : null,
      seatPreference: ["FRONT", "CENTER", "BACK"].includes(req.body.seatPreference) ? req.body.seatPreference : "CENTER",
      budget: Number.isFinite(Number(req.body.budget)) ? Number(req.body.budget) : null,
    };
    const preference = await prisma.userPreference.upsert({ where: { userId: req.userId }, update: data, create: { userId: req.userId, ...data } });
    return res.json({ success: true, preference });
  } catch (error) { return safeError(res, error, "Unable to update preferences"); }
};

export const getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({ where: { userId: req.userId }, orderBy: { createdAt: "desc" }, take: 30 });
    return res.json({ success: true, notifications });
  } catch (error) { return safeError(res, error, "Unable to load notifications"); }
};

export const markNotificationRead = async (req, res) => {
  try {
    await prisma.notification.updateMany({ where: { id: req.params.id, userId: req.userId }, data: { readAt: new Date() } });
    return res.json({ success: true });
  } catch (error) { return safeError(res, error, "Unable to update notification"); }
};
