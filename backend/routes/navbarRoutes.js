import express from "express";
import {
  createNavbarItemController,
  getAllNavbarItemsController,
  getNavbarItemController,
  updateNavbarItemController,
  deleteNavbarItemController,
} from "../controller/navbarController.js";
import { isOwner, requireSignin } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post(
  "/createNavbarItem",
  requireSignin,
  isOwner,
  createNavbarItemController
);
router.get("/getAllNavbarItems", getAllNavbarItemsController);

router.get("/getNavbarItem/:id", getNavbarItemController);

router.put(
  "/updateNavbarItem/:id",
  requireSignin,
  isOwner,
  updateNavbarItemController
);

router.delete(
  "/deleteNavbarItem/:id",
  requireSignin,
  isOwner,
  deleteNavbarItemController
);

export default router;
