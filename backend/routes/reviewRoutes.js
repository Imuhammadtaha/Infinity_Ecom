import { Router } from "express";
import {
  createReviewController,
  getReviewsByProductController,
  updateReviewController,
  deleteReviewController,
} from "../controller/reviewController.js";
import { requireSignin } from "../middlewares/authMiddleware.js";
const router = Router();

router.post("/createReview/:product", requireSignin, createReviewController);

router.get("/getReviewsByProduct/:productId", getReviewsByProductController);

router.put("/updateReview/:reviewId", requireSignin, updateReviewController);

router.delete("/deleteReview/:reviewId", requireSignin, deleteReviewController);

export default router;
