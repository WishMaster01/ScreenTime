import { prisma } from "../prisma.js";
import { serializeBooking, serializeShow } from "../lib/serialize.js";

export const isAdmin = async (req, res) => {
  try {
    res.json({
      success: true,
      isAdmin: true,
      user: {
        id: req.user?.id,
        email: req.user?.emailAddresses?.[0]?.emailAddress,
        role: req.user?.privateMetadata?.role,
      },
    });
  } catch (error) {
    console.error("isAdmin error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getDashboardData = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({ where: { isPaid: true } });
    const activeShows = await prisma.show.findMany({
      where: { showDateTime: { gte: new Date() } },
      include: { movie: true },
    });

    const totalUser = await prisma.user.count();

    const dashboardData = {
      totalBookings: bookings.length,
      totalRevenue: bookings.reduce((acc, booking) => acc + booking.amount, 0),
      activeShows,
      totalUser,
    };

    res.json({
      success: true,
      dashboardData: {
        ...dashboardData,
        activeShows: dashboardData.activeShows.map(serializeShow),
      },
    });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

export const getAllShows = async (req, res) => {
  try {
    const shows = await prisma.show.findMany({
      where: { showDateTime: { gte: new Date() } },
      include: { movie: true },
      orderBy: { showDateTime: "asc" },
    });

    res.json({ success: true, shows: shows.map(serializeShow) });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: { user: true, show: { include: { movie: true } } },
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, bookings: bookings.map(serializeBooking) });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    const from = req.query.from ? new Date(req.query.from) : new Date(Date.now() - 30 * 86_400_000);
    const to = req.query.to ? new Date(req.query.to) : new Date();
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from > to) {
      return res.status(400).json({ success: false, message: "Invalid date range" });
    }

    const bookings = await prisma.booking.findMany({
      where: {
        createdAt: { gte: from, lte: to },
        ...(req.query.city || req.query.movieId
          ? { show: { ...(req.query.city ? { city: req.query.city } : {}), ...(req.query.movieId ? { movieId: req.query.movieId } : {}) } }
          : {}),
      },
      include: { show: { include: { movie: true } } },
    });
    const users = await prisma.user.findMany({ where: { createdAt: { gte: from, lte: to } }, select: { createdAt: true } });
    const recommendationEvents = await prisma.userInteraction.count({ where: { type: { in: ["VIEW", "WISHLIST", "BOOKING"] }, createdAt: { gte: from, lte: to } } });

    const rank = (keyOf, valueOf = () => 1) => Object.entries(bookings.reduce((acc, booking) => {
      const key = keyOf(booking);
      acc[key] = (acc[key] || 0) + valueOf(booking);
      return acc;
    }, {})).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);

    const revenue = bookings.filter((booking) => booking.isPaid).reduce((sum, booking) => sum + booking.amount, 0);
    return res.json({ success: true, analytics: {
      summary: { totalBookings: bookings.length, revenue, cancelledBookings: bookings.filter((booking) => booking.status === "CANCELLED").length, newUsers: users.length, recommendationEvents },
      popularMovies: rank((booking) => booking.show.movie.title).slice(0, 8),
      popularShowtimes: rank((booking) => new Date(booking.show.showDateTime).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })).slice(0, 8),
      cityDemand: rank((booking) => booking.show.city).slice(0, 8),
      occupancy: rank((booking) => booking.show.theatre, (booking) => (booking.bookedSeats || []).length).slice(0, 8),
      userGrowth: Object.entries(users.reduce((acc, user) => { const key = user.createdAt.toISOString().slice(0, 10); acc[key] = (acc[key] || 0) + 1; return acc; }, {})).map(([date, count]) => ({ date, count })),
    } });
  } catch (error) {
    console.error("Analytics error:", error);
    return res.status(500).json({ success: false, message: "Unable to load analytics" });
  }
};
