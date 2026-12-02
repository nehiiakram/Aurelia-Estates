import express from "express";
import { uploadImageMiddleware } from "../middleware/upload.middleware.js";
import { protect } from "../middleware/auth.middleware.js";
import {
  getImageKitAuthParams,
  uploadFile,
  deleteFile,
} from "../../services/storage.service.js";

const router = express.Router();

// GET /api/upload/auth - Generate ImageKit upload authentication parameters
router.get("/auth", protect, (req, res) => {
  const params = getImageKitAuthParams();
  res.status(200).json(params);
});

// POST /api/upload - Upload single validated image to ImageKit
router.post("/", protect, uploadImageMiddleware.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No image file provided." });
  }

  const folder = req.body?.folder === "avatars" ? "/property-portal/avatars" : "/property-portal/properties";
  const result = await uploadFile(req.file.buffer, req.file.originalname, folder);

  res.status(201).json({
    message: "Image uploaded to ImageKit successfully",
    ...result,
  });
});

// POST /api/upload/multiple - Upload up to 8 validated images to ImageKit
router.post("/multiple", protect, uploadImageMiddleware.array("images", 8), async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: "No image files provided." });
  }

  const uploaded = await Promise.all(
    req.files.map((file) => uploadFile(file.buffer, file.originalname, "/property-portal/properties"))
  );

  res.status(201).json({
    message: `${uploaded.length} image(s) uploaded to ImageKit successfully`,
    images: uploaded,
  });
});

// DELETE /api/upload/:fileId - Delete an ImageKit asset by fileId
router.delete("/:fileId", protect, async (req, res) => {
  const { fileId } = req.params;
  if (!fileId) {
    return res.status(400).json({ message: "fileId is required." });
  }
  await deleteFile(fileId);
  res.status(200).json({ message: "Image deleted from ImageKit" });
});

export default router;
