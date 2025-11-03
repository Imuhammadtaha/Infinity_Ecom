import admin from "firebase-admin";
import { validateRequiredFields } from "../helper/validationHelper.js";

const firestore = admin.firestore();

// Add item to cart
export const addToCartController = async (req, res) => {
  try {
    if (!req.user || !req.user.uid) {
      return res.status(401).send({
        success: false,
        message: "User not authenticated",
      });
    }

    const userId = req.user.uid;
    const { product, quantity } = req.body.items[0]; // Assuming single item addition

    // Validate required fields
    const validationError = validateRequiredFields(req.body, ["items"]);
    if (validationError) {
      return res.status(400).send(validationError);
    }

    // Get user's cart from Firestore
    const cartRef = firestore.collection("carts").doc(userId);
    const cartDoc = await cartRef.get();

    if (cartDoc.exists) {
      let cartData = cartDoc.data();
      let itemIndex = cartData.items.findIndex(
        (item) => item.product === product
      );

      if (itemIndex > -1) {
        cartData.items[itemIndex].quantity += quantity;
      } else {
        cartData.items.push({ product, quantity });
      }

      await cartRef.update({
        items: cartData.items,
        updatedAt: new Date(),
      });
    } else {
      const newCart = {
        userId,
        items: [{ product, quantity }],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await cartRef.set(newCart);
    }

    res.status(200).send({
      success: true,
      message: "Item added to cart successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error adding item to cart",
      error: error.message,
    });
  }
};

// Get cart for a user
export const getCartController = async (req, res) => {
  try {
    const userId = req.user.uid; // Extract user ID from the authenticated user

    // Get user's cart from Firestore
    const cartRef = firestore.collection("carts").doc(userId);
    const cartDoc = await cartRef.get();

    if (!cartDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Cart not found",
      });
    }

    res.status(200).send({
      success: true,
      cart: cartDoc.data(),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error retrieving cart",
      error: error.message,
    });
  }
};

// Update cart item quantity
export const updateCartItemController = async (req, res) => {
  try {
    const userId = req.user.uid; // Extract user ID from the authenticated user
    const { product, quantity } = req.body; // Extract product and quantity from the request body

    // Get user's cart from Firestore
    const cartRef = firestore.collection("carts").doc(userId);
    const cartDoc = await cartRef.get();

    if (!cartDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Cart not found",
      });
    }

    let cartData = cartDoc.data();
    let itemIndex = cartData.items.findIndex(
      (cartItem) => cartItem.product === product
    );

    if (itemIndex > -1) {
      // Update quantity if item exists
      cartData.items[itemIndex].quantity = quantity;

      // Update cart in Firestore
      await cartRef.update({
        items: cartData.items,
        updatedAt: new Date(),
      });

      res.status(200).send({
        success: true,
        message: "Cart item updated successfully",
      });
    } else {
      // If product does not exist in cart
      res.status(400).send({
        success: false,
        message: "Product not found in cart",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error updating cart item",
      error: error.message,
    });
  }
};

// Remove item from cart
export const removeCartItemController = async (req, res) => {
  try {
    const userId = req.user.uid; // Extract user ID from the authenticated user
    const { product } = req.body; // Extract product ID from the request body

    // Get user's cart from Firestore
    const cartRef = firestore.collection("carts").doc(userId);
    const cartDoc = await cartRef.get();

    if (!cartDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Cart not found",
      });
    }

    let cartData = cartDoc.data();
    cartData.items = cartData.items.filter((item) => item.product !== product);

    // Update cart in Firestore
    await cartRef.update({
      items: cartData.items,
      updatedAt: new Date(),
    });

    res.status(200).send({
      success: true,
      message: "Cart item removed successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error removing cart item",
      error: error.message,
    });
  }
};

// Clear entire cart
export const clearCartController = async (req, res) => {
  try {
    const userId = req.user.uid; // Extract user ID from the authenticated user

    // Clear cart in Firestore
    await firestore.collection("carts").doc(userId).update({
      items: [],
      updatedAt: new Date(),
    });

    res.status(200).send({
      success: true,
      message: "Cart cleared successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error clearing cart",
      error: error.message,
    });
  }
};
