import express from "express";
import {
  createBooking,
  getOccupiedSeats,
  getPriceQuote,
  getSeatRecommendations,
} from "../controllers/bookingController.js";
import { protectUser } from "../middleware/auth.js";

const bookingRouter = express.Router();

bookingRouter.post("/create", protectUser, createBooking);
bookingRouter.get("/seats/:showId", getOccupiedSeats);
bookingRouter.get("/recommend-seats/:showId", getSeatRecommendations);
bookingRouter.get("/pricing/:showId", getPriceQuote);

export default bookingRouter;
