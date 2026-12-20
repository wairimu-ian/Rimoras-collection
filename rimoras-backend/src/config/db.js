import mongoose from "mongoose";

 import {setServers} from "node:dns/promises";

 setServers(["1.1.1.1", "8.8.8.8"]);

export async function connectDB() {
  const { MONGODB_URI } = process.env;

  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not set. Add it to the .env file.");
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.info("Connected to MongoDB.");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
}
