import express from "express";
import {
  getFavorites,
  getUserBookings,
  updateFavorite,
} from "../controllers/userController.js";
import {
  getDashboard,
  getNotifications,
  markNotificationRead,
  updatePreferences,
} from "../controllers/userPlatformController.js";
import { protectUser } from "../middleware/auth.js";

const userRouter = express.Router();

userRouter.use(protectUser);
userRouter.get("/bookings", getUserBookings);
userRouter.post("/update-favorite", updateFavorite);
userRouter.get("/favorites", getFavorites);
userRouter.get("/dashboard", getDashboard);
userRouter.put("/preferences", updatePreferences);
userRouter.get("/notifications", getNotifications);
userRouter.patch("/notifications/:id/read", markNotificationRead);

export default userRouter;
