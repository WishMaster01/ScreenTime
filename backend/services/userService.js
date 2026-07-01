import { clerkClient } from "@clerk/express";
import { prisma } from "../prisma.js";

export const ensureUser = async (userId) => {
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (existing) return existing;

  const clerkUser = await clerkClient.users.getUser(userId);
  const email = clerkUser.emailAddresses?.[0]?.emailAddress;
  if (!email) throw Object.assign(new Error("User email is unavailable"), { status: 400 });

  return prisma.user.create({
    data: {
      id: userId,
      email,
      name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || "ScreenTime Member",
      image: clerkUser.imageUrl,
    },
  });
};
