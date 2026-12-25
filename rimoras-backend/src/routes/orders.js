import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAdmin } from "../middleware/auth.js";
import Order, { ORDER_STATUSES } from "../models/Order.js";
import Product from "../models/Product.js";

const router = Router();

const createOrderSchema = z
  .object({
    customerName: z.string().trim().min(1).max(160),
    customerEmail: z.string().trim().email().max(254),
    customerPhone: z.string().trim().min(3).max(40),
    shippingAddress: z
      .object({
        street: z.string().trim().min(1).max(200),
        city: z.string().trim().min(1).max(100),
        state: z.string().trim().min(1).max(100),
        postalCode: z.string().trim().min(1).max(30),
        country: z.string().trim().min(1).max(100),
      })
      .strict(),
    items: z
      .array(
        z
          .object({
            productId: z.string().regex(/^[a-f\d]{24}$/i),
            size: z.string().trim().min(1).max(40),
            color: z.string().trim().min(1).max(60),
            quantity: z.number().int().min(1).max(100),
          })
          .strict(),
      )
      .min(1)
      .max(50),
  })
  .strict();

const updateStatusSchema = z
  .object({ status: z.enum(ORDER_STATUSES) })
  .strict();

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/track", async (req, res) => {
  const orderId =
    typeof req.query.orderId === "string" ? req.query.orderId.trim() : "";
  const email =
    typeof req.query.email === "string" ? req.query.email.trim() : "";

  if (!orderId || !email) {
    return res.status(400).json({
      message: "Please provide both your order ID and email address.",
    });
  }

  let orderIdFilter;
  if (/^[a-f\d]{24}$/i.test(orderId)) {
    orderIdFilter = { _id: orderId };
  } else if (/^[a-f\d]{8}$/i.test(orderId)) {
    orderIdFilter = {
      _id: { $regex: `${escapeRegex(orderId)}$`, $options: "i" },
    };
  } else {
    return res.status(400).json({ message: "Please enter a valid order ID." });
  }

  const order = await Order.findOne({
    ...orderIdFilter,
    customerEmail: { $regex: `^${escapeRegex(email)}$`, $options: "i" },
  }).select(
    "status items.name items.size items.color items.quantity items.price totalAmount createdAt updatedAt shippingAddress.city shippingAddress.country",
  );

  if (!order) {
    return res.status(404).json({
      message: "We couldn't find an order matching those details.",
    });
  }

  return res.json({
    orderCode: order._id.toString().slice(-8).toUpperCase(),
    status: order.status,
    items: order.items.map(({ name, size, color, quantity, price }) => ({
      name,
      size,
      color,
      quantity,
      price,
    })),
    totalAmount: order.totalAmount,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    shippingAddress: {
      city: order.shippingAddress.city,
      country: order.shippingAddress.country,
    },
  });
});

router.post("/", async (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid order data.",
      errors: parsed.error.issues,
    });
  }

  const ids = [...new Set(parsed.data.items.map((item) => item.productId))];
  const products = await Product.find({ _id: { $in: ids } });
  const productsById = new Map(
    products.map((product) => [product.id.toLowerCase(), product]),
  );

  const orderItems = [];
  for (const item of parsed.data.items) {
    const product = productsById.get(item.productId.toLowerCase());
    if (!product) {
      return res.status(400).json({
        message: `Product ${item.productId} is unavailable.`,
      });
    }
    if (product.sizes.length > 0 && !product.sizes.includes(item.size)) {
      return res.status(400).json({
        message: `${item.size} is not available for ${product.name}.`,
      });
    }
    if (product.colors.length > 0 && !product.colors.includes(item.color)) {
      return res.status(400).json({
        message: `${item.color} is not available for ${product.name}.`,
      });
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      price: product.price,
    });
  }

  const totalAmount = Number(
    orderItems
      .reduce((total, item) => total + item.price * item.quantity, 0)
      .toFixed(2),
  );

  const order = await Order.create({
    ...parsed.data,
    customerEmail: parsed.data.customerEmail.toLowerCase(),
    items: orderItems,
    totalAmount,
  });

  return res.status(201).json(order);
});

router.get("/", requireAdmin, async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  return res.json(orders);
});

router.patch("/:id/status", requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid order ID." });
  }

  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid order status.",
      errors: parsed.error.issues,
    });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status: parsed.data.status },
    { new: true, runValidators: true },
  );
  if (!order) {
    return res.status(404).json({ message: "Order not found." });
  }
  return res.json(order);
});

export default router;
