import { Router } from "express";
import { addToWishlistController, getWishlistController, removeFromWishlistController, clearWishlistController } from "../controller/wishListController.js";
const router = Router();

router.post("/addToCart",addToWishlistController);
router.get("/getCart",getWishlistController);
router.put("/updateCartItem",removeFromWishlistController);
router.delete("/removeCartItem",clearWishlistController);


export default router