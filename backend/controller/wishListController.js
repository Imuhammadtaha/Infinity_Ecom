import { validateRequiredFields } from "../helper/validationHelper.js";

// Add product to wishlist
export const addToWishlistController = async (req, res) => {
  try {
    const { user, product } = req.body;

    // Validate required fields
    const validationError = validateRequiredFields(req.body, [
      "user",
      "product",
    ]);
    if (validationError) {
      return res.status(400).send(validationError);
    }

    // Get user's wishlist from Firestore
    const wishlistRef = firestore.collection("wishlists").doc(user);
    const wishlistDoc = await wishlistRef.get();

    if (wishlistDoc.exists) {
      // Update existing wishlist
      let wishlistData = wishlistDoc.data();

      if (!wishlistData.products.includes(product)) {
        wishlistData.products.push(product);

        // Update wishlist in Firestore
        await wishlistRef.update({
          products: wishlistData.products,
        });

        res.status(200).send({
          success: true,
          message: "Product added to wishlist successfully",
        });
      } else {
        res.status(400).send({
          success: false,
          message: "Product already exists in the wishlist",
        });
      }
    } else {
      // Create new wishlist
      const newWishlist = {
        user,
        products: [product],
      };

      // Save new wishlist to Firestore
      await wishlistRef.set(newWishlist);

      res.status(200).send({
        success: true,
        message: "Product added to wishlist successfully",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error adding product to wishlist",
      error: error.message,
    });
  }
};

// Get wishlist for a user
export const getWishlistController = async (req, res) => {
  try {
    const { userId } = req.params;

    // Get user's wishlist from Firestore
    const wishlistRef = firestore.collection("wishlists").doc(userId);
    const wishlistDoc = await wishlistRef.get();

    if (!wishlistDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Wishlist not found",
      });
    }

    res.status(200).send({
      success: true,
      wishlist: wishlistDoc.data(),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error retrieving wishlist",
      error: error.message,
    });
  }
};

// Remove product from wishlist
export const removeFromWishlistController = async (req, res) => {
  try {
    const { userId } = req.params;
    const { product } = req.body;

    // Get user's wishlist from Firestore
    const wishlistRef = firestore.collection("wishlists").doc(userId);
    const wishlistDoc = await wishlistRef.get();

    if (!wishlistDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Wishlist not found",
      });
    }

    let wishlistData = wishlistDoc.data();
    wishlistData.products = wishlistData.products.filter(
      (item) => item !== product
    );

    // Update wishlist in Firestore
    await wishlistRef.update({
      products: wishlistData.products,
    });

    res.status(200).send({
      success: true,
      message: "Product removed from wishlist successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error removing product from wishlist",
      error: error.message,
    });
  }
};

// Clear entire wishlist
export const clearWishlistController = async (req, res) => {
  try {
    const { userId } = req.params;

    // Clear wishlist in Firestore
    await firestore.collection("wishlists").doc(userId).update({
      products: [],
    });

    res.status(200).send({
      success: true,
      message: "Wishlist cleared successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error clearing wishlist",
      error: error.message,
    });
  }
};
