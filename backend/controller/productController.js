// import { validateRequiredFields } from "../helper/validationHelper.js";
import { createCloudinaryStorage } from "../middlewares/createStorage.js";
import multer from "multer";
// import { db } from "../config/db.js";
import slugify from "slugify";
import admin from "firebase-admin";

const firestore = admin.firestore();

// Set up Cloudinary storage for product images
const productImageStorage = createCloudinaryStorage({
  folder: "Product_Images",
  resourceType: "image",
  format: async () => "png",
});

const upload = multer({ storage: productImageStorage }).array("images", 10);

// Validation function for checking types and required fields
const validateProductFields = (fields) => {
  const requiredFields = {
    name: "string",
    price: "number",
    category: "string",
    productDetails: "string",
  };

  const optionalFields = {
    size: "string", // Accept it as a string of comma-separated values
    material: "string",
    isComingSoon: "boolean",
    discount: "number",
    isOnSale: "boolean",
    isFlammable: "boolean",
    isRegistered: "boolean",
    shipping: "string",
    metaDesc: "string",
    colorAvailable: "string", // Comma-separated string for colors
    benefits: "string",
    review: "string",
    launchDate: "string", // Date will be converted later
  };

  // Check required fields
  for (const [field, type] of Object.entries(requiredFields)) {
    if (fields[field] === undefined) {
      return {
        error: `${field.charAt(0).toUpperCase() + field.slice(1)} is missing`,
      };
    }
    if (type === "number" && isNaN(Number(fields[field]))) {
      return {
        error: `${
          field.charAt(0).toUpperCase() + field.slice(1)
        } should be a number`,
      };
    }
    if (
      typeof fields[field] !== type &&
      (type !== "number" || isNaN(Number(fields[field])))
    ) {
      return {
        error: `${
          field.charAt(0).toUpperCase() + field.slice(1)
        } should be a ${type}`,
      };
    }
  }

  // Check optional fields
  for (const [field, type] of Object.entries(optionalFields)) {
    if (fields[field] && typeof fields[field] !== type) {
      return {
        error: `${
          field.charAt(0).toUpperCase() + field.slice(1)
        } should be a ${type}`,
      };
    }
  }

  return null;
};

// Helper function to remove undefined values
const removeUndefinedValues = (obj) => {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, v]) => v !== undefined)
  );
};

// Create a new product
export const createProductController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading images",
        error: err.message,
      });
    }
    try {
      // Function to handle form-data boolean parsing
      const parseBooleanField = (value) => {
        if (typeof value === "string") {
          return value.toLowerCase() === "true";
        }
        return Boolean(value);
      };

      // Function to handle form-data number parsing
      const parseNumberField = (value) => {
        const parsedValue = parseFloat(value);
        return isNaN(parsedValue) ? 0 : parsedValue; // Fallback to 0 if invalid
      };

      // Convert boolean fields before validation
      req.body.isComingSoon = parseBooleanField(req.body.isComingSoon);
      req.body.isOnSale = parseBooleanField(req.body.isOnSale);
      req.body.isFlammable = parseBooleanField(req.body.isFlammable);
      req.body.isRegistered = parseBooleanField(req.body.isRegistered);

      // Convert numeric fields before validation
      req.body.price = parseNumberField(req.body.price);
      req.body.discount = parseNumberField(req.body.discount);

      // Validate all fields
      const validationError = validateProductFields(req.body);
      if (validationError) {
        return res.status(400).send(validationError);
      }

      const {
        name,
        price,
        size,
        material,
        discount,
        shipping,
        metaDesc,
        category,
        colorAvailable,
        benefits,
        productDetails,
        review,
        launchDate,
      } = req.body;

      console.log("requestttttttt", req.body);

      // Generate slug using slugify
      const slug = slugify(name, { lower: true, strict: true });

      // Upload product images to Cloudinary
      let productImageURLs = [];
      if (req.files) {
        req.files.forEach((file) => {
          productImageURLs.push(file.path);
        });
      }

      // Parse size and colorAvailable from comma-separated strings
      const parsedSize = size ? size.split(",").map(Number) : [];
      const parsedColorAvailable = colorAvailable
        ? colorAvailable.split(",").map((color) => color.trim())
        : [];

      // Create new product object
      const newProduct = {
        name,
        slug,
        price, // Already parsed as a number
        size: parsedSize, // parsed from comma-separated string and converted to numbers
        colorAvailable: parsedColorAvailable, // parsed from comma-separated string
        material: material || "",
        isComingSoon: req.body.isComingSoon, // Correctly parsed boolean
        discount: discount, // Already parsed as a number
        isOnSale: req.body.isOnSale, // Correctly parsed boolean
        isFlammable: req.body.isFlammable, // Correctly parsed boolean
        isRegistered: req.body.isRegistered, // Correctly parsed boolean
        shipping: shipping || "",
        metaDesc: metaDesc || "",
        category,
        benefits: benefits || "",
        productDetails,
        review: review || "",
        productImageURLs, // Images uploaded via multer
        launchDate: launchDate ? new Date(launchDate) : new Date(),
        editDate: new Date(),
      };

      // Save the product data to Firestore
      const productRef = await firestore.collection("products").add(newProduct);

      res.status(201).send({
        success: true,
        message: "Product created successfully",
        product: { id: productRef.id, ...newProduct }, // Include the ID in the response
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in creating product",
        error: error.message,
      });
    }
  });
};

// Get all products
export const getAllProductsController = async (req, res) => {
  try {
    const snapshot = await firestore.collection("products").get();
    const products = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).send({
      success: true,
      products,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching products",
      error: error.message,
    });
  }
};

// Get a single product by ID
export const getProductController = async (req, res) => {
  try {
    const { id } = req.params;
    const productDoc = await firestore.collection("products").doc(id).get();

    if (!productDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).send({
      success: true,
      product: { id: productDoc.id, ...productDoc.data() },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching product",
      error: error.message,
    });
  }
};

// Update a product
export const updateProductController = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = removeUndefinedValues(req.body);

    // Generate slug using slugify if name is updated
    if (updateData.name) {
      updateData.slug = slugify(updateData.name, { lower: true, strict: true });
    }

    // Update product in Firestore
    await firestore
      .collection("products")
      .doc(id)
      .update({
        ...updateData,
        editDate: new Date(),
      });

    res.status(200).send({
      success: true,
      message: "Product updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in updating product",
      error: error.message,
    });
  }
};

// Delete a product
export const deleteProductController = async (req, res) => {
  try {
    const { id } = req.params;

    // Delete product from Firestore
    await firestore.collection("products").doc(id).delete();

    res.status(200).send({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting product",
      error: error.message,
    });
  }
};
