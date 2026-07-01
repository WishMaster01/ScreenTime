import { prisma } from "../prisma.js";

const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log("PostgreSQL for ScreenTime is connected successfully");
  } catch (error) {
    console.error("PostgreSQL connection failed:", error.message);
    throw error;
  }
};

export default connectDB;
