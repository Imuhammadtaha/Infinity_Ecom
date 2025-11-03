import express from "express";

import {
  deleteAccountController,
  loginController,
  registerController,
  updateAccountController,
} from "../controller/userController.js";

import { requireSignin } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/create-account", registerController);
router.post("/login", loginController);

router.put("/update-account", requireSignin, updateAccountController);

router.delete("/delete-account", requireSignin, deleteAccountController);

export default router;
