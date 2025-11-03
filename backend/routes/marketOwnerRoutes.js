import express from "express";
import {
  banSpecifiUserController,
  downVoteUserController,
  getAllShopsController,
  getSingleShopController,
  loginController,
  promoteUserController,
  setFlaggedToStoreController,
  signUpController,
  verifyUserController,
} from "../controller/marketOwnerController.js";
import { requireSignin, isOwner } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", signUpController);

router.post("/login", loginController);

router.get(
  "/get-all-shops/:page",
  requireSignin,
  isOwner,
  getAllShopsController
);

router.get("/get-store/:id", requireSignin, isOwner, getSingleShopController);

router.put(
  "/give-flag/:id",
  requireSignin,
  isOwner,
  setFlaggedToStoreController
);

router.put("/promote-user/:id", requireSignin, isOwner, promoteUserController);

router.put(
  "/down-vote-user/:id",
  requireSignin,
  isOwner,
  downVoteUserController
);

router.put("/verify-user/:id", requireSignin, isOwner, verifyUserController);

router.put("/ban-user/:id", requireSignin, isOwner, banSpecifiUserController);

export default router;
