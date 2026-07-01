import { clerkClient } from "@clerk/express";
import { prisma } from "../prisma.js";
import { serializeBooking, serializeMovie } from "../lib/serialize.js";

export const getUserBookings = async (req, res) => {
  try {
    const userId = req.userId;

    const bookings = await prisma.booking.findMany({
      where: { userId },
      include: { show: { include: { movie: true } } },
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, bookings: bookings.map(serializeBooking) });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

export const updateFavorite = async (req, res) => {
  try {
    const { movieId } = req.body;
    const userId = req.userId;

    const user = await clerkClient.users.getUser(userId);

    if (!user.privateMetadata.favorites) {
      user.privateMetadata.favorites = [];
    }

    if (!user.privateMetadata.favorites.includes(movieId)) {
      user.privateMetadata.favorites.push(movieId);
    } else {
      user.privateMetadata.favorites = user.privateMetadata.favorites.filter(
        (id) => id !== movieId,
      );
    }

    await clerkClient.users.updateUserMetadata(userId, {
      privateMetadata: user.privateMetadata,
    });

    res.json({ success: true, message: "Favorite movie updated." });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

export const getFavorites = async (req, res) => {
  try {
    const user = await clerkClient.users.getUser(req.userId);
    const favorites = user.privateMetadata.favorites || [];

    const movies = await prisma.movie.findMany({
      where: { id: { in: favorites } },
    });

    res.json({ success: true, movies: movies.map(serializeMovie) });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};
