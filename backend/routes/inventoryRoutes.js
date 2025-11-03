import express from "express";

import { requireSignin, isAdmin } from "../middlewares/authMiddleware.js";
import {
  addToInventoryController,
  deleteInventoryController,
  getInventoryController,
  purchaseProductController,
  updateInventoryController,
} from "../controller/inventoryController.js";

const router = express.Router();

router.post(
  "/addToInventory",
  requireSignin,
  isAdmin,
  addToInventoryController
);

router.get("/getInventory", requireSignin, isAdmin, getInventoryController);

router.post("/purchase-product/:pid", requireSignin, purchaseProductController);

router.delete(
  "/delete-inventory/:id",
  requireSignin,
  isAdmin,
  deleteInventoryController
);

router.put(
  "/update-inventory/:id/:pid",
  requireSignin,
  isAdmin,
  updateInventoryController
);
export default router;
