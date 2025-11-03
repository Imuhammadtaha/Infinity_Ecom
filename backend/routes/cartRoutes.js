import express from "express";
import { requireSignin } from "../middlewares/authMiddleware.js"; // Adjust path as needed
import {
    addToCartController,
    getCartController,
    updateCartItemController,
    removeCartItemController,
    clearCartController
} from "../controller/cartController.js";

const router = express.Router();

// Apply requireSignin middleware to routes that need authentication
router.post("/addToCart", requireSignin, addToCartController);
router.get("/getCart/:userId", requireSignin, getCartController);
router.put("/updateCartItem/:userId", requireSignin, updateCartItemController);
router.delete("/removeCartItem/:userId", requireSignin, removeCartItemController);
router.delete("/clearCart/:userId", requireSignin, clearCartController);

export default router;
