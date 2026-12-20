import { Router } from "express";
import { z } from "zod";
import { requireAdmin } from "../middleware/auth.js";
import Product, {
  PRODUCT_CATEGORIES,
  PRODUCT_SIZES,
} from "../models/Product.js";

const router = Router();

const productSchema = z
  .object({
    name: z.string().trim().min(1).max(160),
    slug: z
      .string()
      .trim()
      .min(1)
      .max(180)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .transform((slug) => slug.toLowerCase()),
    description: z.string().trim().min(1).max(5000),
    price: z.number().finite().min(0),
    category: z.enum(PRODUCT_CATEGORIES),
    sizes: z.array(z.enum(PRODUCT_SIZES)).default([]),
    colors: z.array(z.string().trim().min(1).max(60)).default([]),
    images: z.array(z.string().url()).default([]),
    stock: z.number().int().min(0).default(0),
    isFeatured: z.boolean().default(false),
  })
  .strict();

const productUpdateSchema = productSchema.partial().strict();

router.get("/", async (req, res) => {
  const filters = {};

  if (req.query.category !== undefined) {
    const category = z.enum(PRODUCT_CATEGORIES).safeParse(req.query.category);
    if (!category.success) {
      return res.status(400).json({ message: "Invalid product category." });
    }
    filters.category = category.data;
  }

  if (req.query.featured !== undefined) {
    if (req.query.featured !== "true" && req.query.featured !== "false") {
      return res.status(400).json({ message: "featured must be true or false." });
    }
    filters.isFeatured = req.query.featured === "true";
  }

  const products = await Product.find(filters).sort({ createdAt: -1 });
  return res.json(products);
});

router.get("/:slug", async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug.toLowerCase() });
  if (!product) {
    return res.status(404).json({ message: "Product not found." });
  }
  return res.json(product);
});

router.post("/", requireAdmin, async (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid product data.",
      errors: parsed.error.issues,
    });
  }

  const product = await Product.create(parsed.data);
  return res.status(201).json(product);
});

router.put("/:id", requireAdmin, async (req, res) => {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID." });
  }

  const parsed = productUpdateSchema.safeParse(req.body);
  if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) {
    return res.status(400).json({
      message: "Invalid product update.",
      errors: parsed.success ? [] : parsed.error.issues,
    });
  }

  const product = await Product.findByIdAndUpdate(req.params.id, parsed.data, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    return res.status(404).json({ message: "Product not found." });
  }
  return res.json(product);
});

router.delete("/:id", requireAdmin, async (req, res) => {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID." });
  }

  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ message: "Product not found." });
  }
  return res.json({ message: "Product deleted." });
});

export default router;
