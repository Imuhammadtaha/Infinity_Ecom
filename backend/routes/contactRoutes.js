import { Router } from "express";
import {
  createContactController,
  getAllContactsController,
  deleteContactController,
} from "../controller/ContactController.js";
import { isAdmin, requireSignin } from "../middlewares/authMiddleware.js";
const router = Router();

router.post("/contact-support", createContactController);

router.get(
  "/get-all-contact",
  requireSignin,
  isAdmin,
  getAllContactsController
);

router.delete(
  "/delete-contact/:contactId",
  requireSignin,
  isAdmin,
  deleteContactController
);

export default router;
