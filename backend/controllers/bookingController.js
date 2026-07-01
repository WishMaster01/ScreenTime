import { prisma } from "../prisma.js";
import { serializeBooking } from "../lib/serialize.js";
import { isValidSeat, safeError } from "../lib/validation.js";
import { calculatePricing } from "../services/pricingService.js";
import { recommendSeats } from "../services/seatService.js";
import { ensureUser } from "../services/userService.js";

export const createBooking = async (req, res) => {
  try {
    const userId = req.userId;
    const { showId } = req.body;
    const selectedSeats = [...new Set(Array.isArray(req.body.selectedSeats) ? req.body.selectedSeats : [])];

    if (!showId || selectedSeats.length < 1 || selectedSeats.length > 10 || selectedSeats.some((seat) => !isValidSeat(seat))) {
      return res.status(400).json({ success: false, message: "Select between 1 and 10 valid seats" });
    }

    await ensureUser(userId);
    const previousBookings = await prisma.booking.count({ where: { userId } });
    const booking = await prisma.$transaction(async (tx) => {
      await tx.$queryRawUnsafe('SELECT "id" FROM "Show" WHERE "id" = $1 FOR UPDATE', showId);
      const show = await tx.show.findUnique({ where: { id: showId }, include: { movie: true } });
      if (!show) throw Object.assign(new Error("Show not found"), { status: 404 });
      if (new Date(show.showDateTime) <= new Date()) throw Object.assign(new Error("This show has already started"), { status: 400 });

      const occupiedSeats = show.occupiedSeats || {};
      const conflict = selectedSeats.find((seat) => occupiedSeats[seat]);
      if (conflict) throw Object.assign(new Error(`Seat ${conflict} was just booked. Choose another seat.`), { status: 409 });

      const pricing = calculatePricing({ show, seatCount: selectedSeats.length, userBookingCount: previousBookings });
      const created = await tx.booking.create({
        data: { userId, showId, amount: pricing.total, bookedSeats: selectedSeats, pricing },
        include: { show: { include: { movie: true } } },
      });
      await tx.show.update({
        where: { id: showId },
        data: { occupiedSeats: { ...occupiedSeats, ...Object.fromEntries(selectedSeats.map((seat) => [seat, userId])) } },
      });

      const points = Math.max(10, Math.floor(pricing.total / 10));
      await Promise.all([
        tx.user.update({ where: { id: userId }, data: { loyaltyPoints: { increment: points } } }),
        tx.loyaltyLedger.create({ data: { userId, bookingId: created.id, points, reason: "BOOKING" } }),
        tx.notification.create({ data: { userId, type: "BOOKING_CONFIRMED", title: "Booking confirmed", message: `${show.movie.title} · ${selectedSeats.join(", ")}`, data: { bookingId: created.id, showId } } }),
        tx.userInteraction.create({ data: { userId, movieId: show.movieId, type: "BOOKING", metadata: { bookingId: created.id, seats: selectedSeats } } }),
      ]);
      return created;
    }, { isolationLevel: "Serializable" });

    return res.status(201).json({ success: true, message: "Booking confirmed", booking: serializeBooking(booking) });
  } catch (error) {
    return safeError(res, error, "Unable to create booking");
  }
};

export const craeteBooking = createBooking;

export const getOccupiedSeats = async (req, res) => {
  try {
    const show = await prisma.show.findUnique({ where: { id: req.params.showId } });
    if (!show) return res.status(404).json({ success: false, message: "Show not found" });
    return res.json({ success: true, occupiedSeats: Object.keys(show.occupiedSeats || {}) });
  } catch (error) {
    return safeError(res, error, "Unable to load seats");
  }
};

export const getSeatRecommendations = async (req, res) => {
  try {
    const show = await prisma.show.findUnique({ where: { id: req.params.showId } });
    if (!show) return res.status(404).json({ success: false, message: "Show not found" });
    const groupSize = Math.min(10, Math.max(1, Number(req.query.groupSize) || 1));
    const recommendations = recommendSeats({ occupiedSeats: Object.keys(show.occupiedSeats || {}), groupSize, preference: String(req.query.preference || "CENTER").toUpperCase(), budget: req.query.budget ? Number(req.query.budget) : null });
    return res.json({ success: true, recommendations });
  } catch (error) {
    return safeError(res, error, "Unable to recommend seats");
  }
};

export const getPriceQuote = async (req, res) => {
  try {
    const show = await prisma.show.findUnique({ where: { id: req.params.showId } });
    if (!show) return res.status(404).json({ success: false, message: "Show not found" });
    const seatCount = Math.min(10, Math.max(1, Number(req.query.seatCount) || 1));
    const userId = req.auth?.()?.userId;
    const userBookingCount = userId ? await prisma.booking.count({ where: { userId } }) : 0;
    return res.json({ success: true, pricing: calculatePricing({ show, seatCount, userBookingCount }) });
  } catch (error) {
    return safeError(res, error, "Unable to calculate pricing");
  }
};
