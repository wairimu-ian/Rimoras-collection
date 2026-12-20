import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Admin from "./models/Admin.js";
import Product from "./models/Product.js";

const sampleProducts = [
  {
    name: "Satin Evening Dress",
    slug: "satin-evening-dress",
    description: "A fluid satin dress designed for special occasions.",
    price: 189,
    category: "Dresses",
    sizes: ["S", "M", "L"],
    colors: ["Midnight Black", "Champagne"],
    images: ["https://images.unsplash.com/photo-1595777457583-95e059d581b8"],
    stock: 8,
    isFeatured: true,
  },
  {
    name: "Linen Studio Blouse",
    slug: "linen-studio-blouse",
    description: "An easy-fitting linen blouse with a clean, versatile silhouette.",
    price: 89,
    category: "Tops",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Ivory", "Sage"],
    images: ["https://images.unsplash.com/photo-1564257577-3e6e2c6e4b7f"],
    stock: 14,
    isFeatured: true,
  },
  {
    name: "Tailored Wide-Leg Trousers",
    slug: "tailored-wide-leg-trousers",
    description: "High-waisted trousers with a relaxed, tailored drape.",
    price: 125,
    category: "Bottoms",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Sand", "Charcoal"],
    images: ["https://images.unsplash.com/photo-1506629905607-d9f1d0d85b3f"],
    stock: 10,
    isFeatured: false,
  },
  {
    name: "Handcrafted Leather Tote",
    slug: "handcrafted-leather-tote",
    description: "A spacious everyday tote made for lasting use.",
    price: 210,
    category: "Accessories",
    sizes: ["Custom"],
    colors: ["Cognac", "Black"],
    images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7"],
    stock: 5,
    isFeatured: true,
  },
];

async function seed() {
  const adminName = process.env.ADMIN_NAME?.trim();
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminName || !adminEmail || !adminPassword) {
    throw new Error(
      "Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in .env before seeding.",
    );
  }
  if (
    adminPassword.length < 12 ||
    adminPassword.toLowerCase().includes("replace-with")
  ) {
    throw new Error(
      "ADMIN_PASSWORD must be a unique password of at least 12 characters; replace the example value in .env.",
    );
  }

  await connectDB();

  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await Admin.create({
      name: adminName,
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 12),
    });
    console.info(`Created admin account: ${adminEmail}`);
  } else {
    console.info(`Admin account already exists: ${adminEmail}`);
  }

  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(sampleProducts);
    console.info(`Inserted ${sampleProducts.length} sample products.`);
  } else {
    console.info("Products already exist; sample products were not inserted.");
  }
}

try {
  await seed();
} catch (error) {
  console.error("Database seed failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
