import mongoose from "mongoose";
import { ENV } from "./env";
import logger from "../utils/logger";

export const connectDB = async (): Promise<void> => {
  const mongoURL = ENV.MONGODB_URL;

  if (!mongoURL) {
    logger.error("MONGODB_URL is not defined");
    process.exit(1);
  }

  try {
    mongoose.set("strictQuery", false);
    mongoose.set("autoIndex", true);

    await mongoose.connect(mongoURL);
    logger.info("Connected to MongoDB");
  } catch (error) {
    logger.error(`Error connecting to MongoDB: ${error}`);
    process.exit(1);
  }
};
