import express from "express";
import {
  isAdmin,
  isOwner,
  requireSignin,
} from "../middlewares/authMiddleware.js";
import {
  createOrder,
  getOrders,
  updateOrderStatus,
  cancelOrder,
  getAdminOrders,
} from "../controller/orderController.js";

const router = express.Router();

// Define routes for order management
router.post("/createOrder", requireSignin, createOrder);
router.get("/getOrders", requireSignin, getOrders);
router.get("/admin/orders", requireSignin, isAdmin, getAdminOrders);
router.put("/updateOrderStatus/:id", requireSignin, isAdmin, updateOrderStatus);
router.put("/cancelOrder/:orderId", requireSignin, isAdmin, cancelOrder);

export default router;
