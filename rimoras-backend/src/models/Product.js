import mongoose from "mongoose";

export const PRODUCT_CATEGORIES = [
  "Dresses",
  "Tops",
  "Bottoms",
  "Outerwear",
  "Accessories",
  "Custom",
];

export const PRODUCT_SIZES = ["XS", "S", "M", "L", "XL", "Custom"];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, enum: PRODUCT_CATEGORIES },
    sizes: [{ type: String, enum: PRODUCT_SIZES }],
    colors: [{ type: String, trim: true }],
    images: [{ type: String, trim: true }],
    stock: { type: Number, required: true, min: 0, default: 0 },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const Product = mongoose.model("Product", productSchema);

export default Product;
