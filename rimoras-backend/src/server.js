import "dotenv/config";
import cors from "cors";
import express from "express";
import { connectDB } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import authRoutes from "./routes/auth.js";
import orderRoutes from "./routes/orders.js";
import productRoutes from "./routes/products.js";
import uploadRoutes from "./routes/upload.js";



const app = express();
const port = Number(process.env.PORT ?? 5000);

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL?.replace(/\/$/, ""),
  process.env.CLIENT_URL?.replace(/\/$/, ""),
].filter(Boolean);

if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 32 ||
  process.env.JWT_SECRET.toLowerCase().includes("replace-with")
) {
  throw new Error(
    "Set JWT_SECRET in .env to a unique secret at least 32 characters long; do not use the example placeholder.",
  );
}

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like Postman or direct browser visits)
    if (!origin) return callback(null, true);

    // Allow localhost, your env URL, and any Vercel preview URL for this project
    const isAllowed =
      allowedOrigins.includes(origin) ||
      (origin.startsWith("https://rimoras-collection") && origin.endsWith(".vercel.app"));

    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error(`Blocked by CORS: ${origin}`));
    }
  },
  credentials: true,
}));

// Parse incoming JSON request bodies
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/upload", uploadRoutes);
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