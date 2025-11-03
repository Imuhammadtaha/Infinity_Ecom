import express from "express";
import {
  createBannerController,
  getAllBannersController,
  getBannerController,
  deleteBannerController,
  updateBannerController,
} from "../controller/bannerController.js";

import { requireSignin, isOwner } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/createBanner", requireSignin, isOwner, createBannerController);

// Get all banners
router.get("/getBanners", getAllBannersController);

// Get a single banner by ID
router.get("/getBanner/:bannerId", requireSignin, isOwner, getBannerController);

// Delete a banner by ID (only accessible by super admin)
router.delete(
  "/deleteBanner/:bannerId",
  requireSignin,
  isOwner,
  deleteBannerController
);

router.put("/update/:id", requireSignin, isOwner, updateBannerController);

export default router;
