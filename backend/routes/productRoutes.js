import { Router } from "express";
import {
  createProductController,
  getAllProductsController,
  getProductController,
  updateProductController,
  deleteProductController,
} from "../controller/productController.js";

import { requireSignin } from "../middlewares/authMiddleware.js";
import { isAdmin } from "../middlewares/authMiddleware.js";
const router = Router();

router.post("/createProduct", requireSignin, isAdmin, createProductController);

router.get("/getAllProducts", getAllProductsController);
router.get("/getProduct/:id", getProductController);

router.put(
  "/updateProduct/:id",
  requireSignin,
  isAdmin,
  updateProductController
);
router.delete(
  "/deleteProduct/:id",
  requireSignin,
  isAdmin,
  deleteProductController
);

export default router;
