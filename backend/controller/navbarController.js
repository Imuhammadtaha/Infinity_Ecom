import admin from "firebase-admin";

const firestore = admin.firestore();

// Create a new navbar item
export const createNavbarItemController = async (req, res) => {
  try {
    const { label, link, position } = req.body;

    // Validate input
    if (!label || !link) {
      return res.status(400).send({
        success: false,
        message: "Label and link are required",
      });
    }

    // Generate unique ID for the navbar item
    const navbarItemId = firestore.collection("navbar").doc().id;

    // Create new navbar item document
    const newNavbarItem = {
      id: navbarItemId,
      label,
      link,
      position: position || 0, // Default to position 0 if not provided
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Save the navbar item data to Firestore
    await firestore.collection("navbar").doc(navbarItemId).set(newNavbarItem);

    res.status(201).send({
      success: true,
      message: "Navbar item created successfully",
      navbarItem: newNavbarItem,
    });
  } catch (error) {
    console.error("Error in creating navbar item:", error);
    return res.status(500).send({
      success: false,
      message: "Error in creating navbar item",
      error: error.message,
    });
  }
};

// Get all navbar items
export const getAllNavbarItemsController = async (req, res) => {
  try {
    const snapshot = await firestore
      .collection("navbar")
      .orderBy("position")
      .get();
    const navbarItems = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).send({
      success: true,
      navbarItems,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching navbar items",
      error: error.message,
    });
  }
};

// Get a single navbar item by ID
export const getNavbarItemController = async (req, res) => {
  try {
    const { id } = req.params;
    const navbarItemDoc = await firestore.collection("navbar").doc(id).get();

    if (!navbarItemDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Navbar item not found",
      });
    }

    res.status(200).send({
      success: true,
      navbarItem: { id: navbarItemDoc.id, ...navbarItemDoc.data() },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching navbar item",
      error: error.message,
    });
  }
};

// Update a navbar item
export const updateNavbarItemController = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = removeUndefinedValues(req.body);

    if (!Object.keys(updateData).length) {
      return res.status(400).send({
        success: false,
        message: "No fields provided for update",
      });
    }

    // Update navbar item in Firestore
    await firestore
      .collection("navbar")
      .doc(id)
      .update({
        ...updateData,
        updatedAt: new Date(),
      });

    res.status(200).send({
      success: true,
      message: "Navbar item updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in updating navbar item",
      error: error.message,
    });
  }
};

// Delete a navbar item
export const deleteNavbarItemController = async (req, res) => {
  try {
    const { id } = req.params;

    // Delete navbar item from Firestore
    await firestore.collection("navbar").doc(id).delete();

    res.status(200).send({
      success: true,
      message: "Navbar item deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting navbar item",
      error: error.message,
    });
  }
};

// Helper function to remove undefined values
const removeUndefinedValues = (obj) => {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, v]) => v !== undefined)
  );
};
