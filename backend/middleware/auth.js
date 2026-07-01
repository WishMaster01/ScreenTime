import { clerkClient } from "@clerk/express";

export const protectUser = (req, res, next) => {
  const auth = req.auth?.();
  if (!auth?.userId) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }
  req.userId = auth.userId;
  next();
};

export const protectAdmin = async (req, res, next) => {
  try {
    // Check if auth is available
    const auth = req.auth?.();
    if (!auth || !auth.userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: No valid authentication",
      });
    }

    const { userId } = auth;

    // Check if Clerk client is properly configured
    if (!clerkClient) {
      console.error("Clerk client is not properly configured");
      return res.status(500).json({
        success: false,
        message: "Authentication service not configured",
      });
    }

    // Get user from Clerk with proper error handling
    let user;
    try {
      user = await clerkClient.users.getUser(userId);
    } catch (clerkError) {
      console.error("Clerk API Error:", clerkError);

      // Handle specific Clerk errors
      if (clerkError.status === 404) {
        return res
          .status(401)
          .json({ success: false, message: "User not found" });
      }

      if (clerkError.status === 401) {
        return res
          .status(401)
          .json({ success: false, message: "Invalid authentication token" });
      }

      return res
        .status(500)
        .json({ success: false, message: "Authentication service error" });
    }

    // Check if user has admin role
    if (!user.privateMetadata || user.privateMetadata.role !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Access denied: Admins only" });
    }

    // Add user info to request for use in controllers
    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};
