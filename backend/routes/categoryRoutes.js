import express from "express";
import {
  createCategoryController,
  getAllCategoriesController,
  updateCategoryController,
  deleteCategoryController,
} from "../controller/categoryController.js";
const router = express.Router();

router.post("/createCategory", createCategoryController);

router.get("/getAllCategories", getAllCategoriesController);

router.put("/updateCategory", updateCategoryController);

router.delete("/deleteCategory", deleteCategoryController);

export default router;
