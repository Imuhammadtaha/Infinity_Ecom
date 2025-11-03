import express from "express";
import { isAdmin, requireSignin } from "../middlewares/authMiddleware.js";
import {
  createCouponController,
  deleteCouponController,
  getALLCoupons,
  getCouponController,
  updateCouponController,
} from "../controller/couponController.js";

const router = express.Router();

router.post("/create-coupon", requireSignin, isAdmin, createCouponController);

router.put(
  "/update-coupon/:id",
  requireSignin,
  isAdmin,
  updateCouponController
);

router.delete(
  "/delete-coupon/:id",
  requireSignin,
  isAdmin,
  deleteCouponController
);

router.get("/get-coupon/:id", requireSignin, isAdmin, getCouponController);

router.get("/get-all-coupons", requireSignin, isAdmin, getALLCoupons);

export default router;
