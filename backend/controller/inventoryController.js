import { validateRequiredFields } from "../helper/validationHelper.js";
import { db } from "../config/db.js";
import admin from "firebase-admin";

const firestore = admin.firestore();

import { sendNotification } from "../middlewares/sendNotification.js";

export const addToInventoryController = async (req, res) => {
  try {
    const { pid, qty } = req.body;

    // Validate required fields
    const validationError = validateRequiredFields(req.body, ["pid", "qty"]);
    if (validationError) {
      return res.status(400).send(validationError);
    }

    const productRef = firestore.collection("products").doc(pid);
    const productSnapshot = await productRef.get();

    if (!productSnapshot.exists) {
      return res.status(400).send({
        success: false,
        message: "This product Not Created yet",
      });
    }

    const inventoryRef = firestore.collection("Inventory");
    const alreadyExistsSnapshot = await inventoryRef
      .where("product", "==", pid)
      .get();

    if (!alreadyExistsSnapshot.empty) {
      return res.status(400).send({
        success: false,
        message: "This Product Is Already In Inventory",
      });
    }

    // Create new inventory entry
    const newInv = {
      product: pid,
      quantity: qty,
      createdAt: admin.firestore.Timestamp.now(),
    };

    await inventoryRef.add(newInv);

    await inventoryRef.add(newInv);

    res.status(200).send({
      success: true,
      message: "Inventory Added Successfully",
      newInv,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in adding product to inventory",
      error: error.message,
    });
  }
};

export const getInventoryController = async (req, res) => {
  try {
    const inventorySnapshot = await db.collection("Inventory").get();

    // Convert snapshot to an array of inventory data
    const inventoryData = await Promise.all(
      inventorySnapshot.docs.map(async (doc) => {
        const inventoryItem = doc.data();

        // Check if the product field contains a valid product ID (non-empty string)
        if (
          inventoryItem.product &&
          typeof inventoryItem.product === "string" &&
          inventoryItem.product.trim()
        ) {
          const productId = inventoryItem.product; // product is a string (product ID)

          try {
            const productDoc = await db
              .collection("products")
              .doc(productId)
              .get(); // Fetch the product document
            if (productDoc.exists) {
              inventoryItem.product = {
                id: productDoc.id,
                ...productDoc.data(),
              }; // Attach product data
            } else {
              inventoryItem.product = null; // Handle case where the product doesn't exist
            }
          } catch (error) {
            console.log(`Error fetching product: ${error.message}`);
            inventoryItem.product = null; // In case of failure to fetch product, set to null
          }
        } else {
          inventoryItem.product = null; // Handle case where product ID is invalid
        }

        return { id: doc.id, ...inventoryItem }; // Return the inventory item with populated product data or null
      })
    );

    res.status(200).send({
      success: true,
      message: "ALL Inventory",
      inventory: inventoryData,
    });
  } catch (error) {
    console.log(`Error: ${error.message}`);
    res.status(500).send({
      success: false,
      message: "Error In Getting Inventory",
      error: error.message,
    });
  }
};

export const purchaseProductController = async (req, res) => {
  try {
    const { qty } = req.body;
    const { pid } = req.params;

    // Validation
    if (!pid) {
      return res.status(400).send({
        success: false,
        message: "Product ID is required",
      });
    }
    if (!qty || qty <= 0) {
      return res.status(400).send({
        success: false,
        message: "Quantity must be greater than zero",
      });
    }

    const inventorySnapshot = await firestore
      .collection("Inventory")
      .where("product", "==", firestore.collection("products").doc(pid))
      .get();

    if (inventorySnapshot.empty) {
      return res.status(404).send({
        success: false,
        message: "Product not found in inventory",
      });
    }

    const inventoryDoc = inventorySnapshot.docs[0];
    const inventoryData = inventoryDoc.data();

    if (inventoryData.quantity < qty) {
      return res.status(400).send({
        success: false,
        message: "Insufficient quantity in inventory",
      });
    }

    const updatedQuantity = inventoryData.quantity - qty;
    const updateData = { quantity: updatedQuantity };

    if (updatedQuantity === 0) {
      updateData.status = "Out of Stock";
    }

    await firestore
      .collection("Inventory")
      .doc(inventoryDoc.id)
      .update(updateData);

    res.status(200).send({
      success: true,
      message: "Product purchased successfully",
    });
    if (inventoryData.quantity <= 5) {
      const message = `The product with ID ${pid} is low in stock. Current quantity: ${inventoryData.quantity}`;
      await sendNotification(message);
    }
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in purchasing product",
      error: error.message,
    });
  }
};

export const deleteInventoryController = async (req, res) => {
  try {
    const { id } = req.params;

    // Reference to the inventory document
    const inventoryRef = firestore.collection("Inventory").doc(id);
    const inventoryDoc = await inventoryRef.get();

    // Check if the inventory item exists
    if (!inventoryDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Inventory item not found.",
      });
    }

    // Delete the inventory item
    await inventoryRef.delete();

    res.status(200).send({
      success: true,
      message: "Inventory item deleted successfully.",
    });
  } catch (error) {
    console.log(`Error: ${error}`);
    res.status(500).send({
      success: false,
      message: "Error in deleting inventory item.",
      error: error.message,
    });
  }
};

export const updateInventoryController = async (req, res) => {
  try {
    const { qty } = req.body;
    const { id, pid } = req.params;

    // Validate input
    if (!pid) {
      return res.status(400).send({
        success: false,
        message: "Product ID is required.",
      });
    }

    // Reference to the inventory document
    const inventoryRef = firestore.collection("Inventory").doc(id);
    const inventoryDoc = await inventoryRef.get();

    // Check if the inventory item exists
    if (!inventoryDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Inventory item not found.",
      });
    }

    // Update the inventory item
    const updatedQty = qty !== undefined ? qty : inventoryDoc.data().quantity;
    const productRef = firestore.collection("products").doc(pid);

    await inventoryRef.update({
      product: productRef, // Reference to the new product
      quantity: updatedQty,
    });

    res.status(200).send({
      success: true,
      message: "Inventory updated successfully.",
      updatedInventory: { id, product: pid, quantity: updatedQty }, // Returning updated info
    });
  } catch (error) {
    console.log(`Error: ${error}`);
    res.status(500).send({
      success: false,
      message: "Error in updating inventory.",
      error: error.message,
    });
  }
};
