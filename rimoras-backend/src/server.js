import "dotenv/config";
import cors from "cors";
import express from "express";
import { connectDB } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import authRoutes from "./routes/auth.js";
import orderRoutes from "./routes/orders.js";
import productRoutes from "./routes/products.js";

const app = express();
const port = Number(process.env.PORT ?? 5000);

if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 32 ||
  process.env.JWT_SECRET.toLowerCase().includes("replace-with")
) {
  throw new Error(
    "Set JWT_SECRET in .env to a unique secret at least 32 characters long; do not use the example placeholder.",
  );
}
if (!process.env.CLIENT_URL) {
  throw new Error("CLIENT_URL is not set. Add it to the .env file.");
}

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use(notFound);
app.use(errorHandler);

try {
  await connectDB();
  app.listen(port, () => {
    console.info(`Rimora's Collection API listening on port ${port}.`);
  });
} catch (error) {
  console.error("Server startup failed:", error.message);
  process.exitCode = 1;
}

export default app;
