// Importing Dependencies
import express from "express";
import cors from "cors";
import "dotenv/config";
import { clerkMiddleware } from "@clerk/express";
import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js";

import connectDB from "./configs/db.js";
import showRouter from "./routes/showRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import adminRouter from "./routes/adminRoutes.js";
import userRouter from "./routes/userRoutes.js";
import platformRouter from "./routes/platformRoutes.js";
import aiRouter from "./routes/aiRoutes.js";
import reviewRouter from "./routes/reviewRoutes.js";
import socialRouter from "./routes/socialRoutes.js";
import { validateEnvironment } from "./configs/env.js";

// Initializing Dependencies
const app = express();
const PORT = process.env.PORT || 3000;
validateEnvironment();

// Check for required environment variables
if (!process.env.CLERK_SECRET_KEY) {
  console.error("❌ CLERK_SECRET_KEY is not set in environment variables");
}

if (!process.env.CLERK_PUBLISHABLE_KEY) {
  console.error("❌ CLERK_PUBLISHABLE_KEY is not set in environment variables");
}

if (!process.env.TMDB_API_KEY) {
  console.error("❌ TMDB_API_KEY is not set in environment variables");
  console.error(
    "Get your API key from: https://www.themoviedb.org/settings/api",
  );
}

await connectDB();

// Middleware
app.use(express.json({ limit: "100kb" }));
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

// Clerk middleware with error handling
try {
  app.use(clerkMiddleware());
  console.log("✅ Clerk middleware initialized successfully");
} catch (error) {
  console.error("❌ Failed to initialize Clerk middleware:", error.message);
}

// API Routes
app.get("/", (req, res) => {
  res.send("ScreenTime Server is LIVE!!");
});

app.get("/health", (req, res) => {
  res.json({ success: true, message: "Server healthy" });
});

app.use("/api/inngest", serve({ client: inngest, functions }));
app.use("/api/show", showRouter);
app.use("/api/booking", bookingRouter);
app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);
app.use("/api/platform", platformRouter);
app.use("/api/ai", aiRouter);
app.use("/api/reviews", reviewRouter);
app.use("/api/watch-parties", socialRouter);

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));
app.use((error, req, res, next) => {
  void req;
  void next;
  console.error("Unhandled request error:", error);
  res.status(error.status || 500).json({ success: false, message: error.status ? error.message : "Internal server error" });
});

const startServer = () => {
  app.listen(PORT, () => {
    console.log(`Server is listening at http://localhost:${PORT}`);
  });
};

if (!process.env.VERCEL) {
  startServer();
}

export { app, startServer };
export default app;
