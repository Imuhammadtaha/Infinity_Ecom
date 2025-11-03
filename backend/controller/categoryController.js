import { db } from "../config/db.js"; // Import your Firebase setup from db.js
import { validateRequiredFields } from "../helper/validationHelper.js"; // Assume this function is already implemented
import { createCloudinaryStorage } from "../middlewares/createStorage.js"; // Assume this function is already implemented
import multer from "multer";
import slugify from "slugify";
import admin from "firebase-admin";

const firestore = admin.firestore();

// Cloudinary storage setup
const categoryImageStorage = createCloudinaryStorage({
  folder: "Category_Images",
  resourceType: "image",
  format: async () => "png",
});

const upload = multer({ storage: categoryImageStorage }).single("image");

// Create Category Controller
export const createCategoryController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading image",
        error: err.message,
      });
    }

    try {
      const { name } = req.body;
      const slug = slugify(name, { lower: true, strict: true });

      // Validate required fields
      const validationError = validateRequiredFields(req.body, ["name"]);
      if (validationError) {
        return res.status(400).send(validationError);
      }

      // Check if the category already exists
      const existingCategory = await firestore
        .collection("categories")
        .where("slug", "==", slug)
        .get();
      if (!existingCategory.empty) {
        return res.status(400).send({
          success: false,
          message: "Category with this slug already exists",
        });
      }

      // Check if image file was uploaded
      if (!req.file) {
        return res.status(400).send({
          success: false,
          message: "Image file is required",
        });
      }

      const image = req.file.path; // Cloudinary URL is in req.file.path

      // Create new category data
      const newCategory = {
        name,
        image,
        slug,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      // Save new category to Firestore
      const docRef = await firestore.collection("categories").add(newCategory);

      res.status(201).send({
        success: true,
        message: "Category created successfully",
        category: { id: docRef.id, ...newCategory },
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error creating category",
        error: error.message,
      });
    }
  });
};

// Get All Categories Controller
export const getAllCategoriesController = async (req, res) => {
  try {
    const categoriesSnapshot = await firestore.collection("categories").get();
    const categories = categoriesSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).send({
      success: true,
      categories,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error retrieving categories",
      error: error.message,
    });
  }
};

// Update Category Controller
export const updateCategoryController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading image",
        error: err.message,
      });
    }

    try {
      const { categoryId } = req.query;
      const { name } = req.body;
      const slug = slugify(name, { lower: true, strict: true });

      // Validate required fields
      const validationError = validateRequiredFields(req.body, ["name"]);
      if (validationError) {
        return res.status(400).send(validationError);
      }

      // Find the category by ID
      const categoryRef = firestore.collection("categories").doc(categoryId);
      const categoryDoc = await categoryRef.get();

      if (!categoryDoc.exists) {
        return res.status(404).send({
          success: false,
          message: "Category not found",
        });
      }

      // Prepare updates
      const updates = {
        name,
        slug,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      // Update image if a new one was uploaded
      if (req.file) {
        updates.image = req.file.path; // Cloudinary URL is in req.file.path
      }

      // Update category in Firestore
      await categoryRef.update(updates);

      res.status(200).send({
        success: true,
        message: "Category updated successfully",
        category: { id: categoryId, ...updates },
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error updating category",
        error: error.message,
      });
    }
  });
};

// Delete Category Controller
export const deleteCategoryController = async (req, res) => {
  try {
    const { categoryId } = req.query;

    // Find the category by ID
    const categoryRef = firestore.collection("categories").doc(categoryId);
    const categoryDoc = await categoryRef.get();

    // Check if the category exists
    if (!categoryDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Category not found",
      });
    }

    // Delete the category from Firestore
    await categoryRef.delete();

    res.status(200).send({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error deleting category",
      error: error.message,
    });
  }
};
