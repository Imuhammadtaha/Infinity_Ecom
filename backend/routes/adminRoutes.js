import express from "express";
import {
  deleteAccountController,
  getAccountController,
  loginController,
  signUpController,
  updateAccountController,
} from "../controller/adminController.js";
import { requireSignin, isAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", signUpController);
router.post("/login", loginController);

router.put("/update-account", requireSignin, isAdmin, updateAccountController);

router.delete(
  "/delete-account",
  requireSignin,
  isAdmin,
  deleteAccountController
);

router.get("/account/:uid", requireSignin, isAdmin, getAccountController);

export default router;
