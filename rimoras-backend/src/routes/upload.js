import express from "express";
import streamifier from "streamifier";
import cloudinary from "../config/cloudinary.js";
import { upload } from "../middleware/upload.js";
// import { protectAdmin } from "../middleware/auth.js"; // uncomment to lock to admin

const router = express.Router();

router.post("/", /* protectAdmin, */ upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No image file provided" });
  }

  const stream = cloudinary.uploader.upload_stream(
    { folder: "rimoras-collection" },
    (error, result) => {
      if (error) {
        return res.status(500).json({ message: "Cloudinary upload failed", error: error.message });
      }
      return res.status(200).json({
        imageUrl: result.secure_url,
        publicId: result.public_id,
      });
    }
  );

  streamifier.createReadStream(req.file.buffer).pipe(stream);
});

export default router;