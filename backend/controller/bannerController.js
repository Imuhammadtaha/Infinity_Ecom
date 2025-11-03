import { validateRequiredFields } from "../helper/validationHelper.js";
import { createCloudinaryStorage } from "../middlewares/createStorage.js";
import multer from "multer";
import { db } from "../config/db.js";
import slugify from "slugify";
import admin from "firebase-admin";

const firestore = admin.firestore();

// Set up Cloudinary storage for banner images
const bannerImageStorage = createCloudinaryStorage({
  folder: "Banner_Images",
  resourceType: "image",
  format: async () => "png",
});

const upload = multer({ storage: bannerImageStorage }).single("image");

const removeUndefinedValues = (obj) => {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, v]) => v !== undefined)
  );
};

// Create a new banner
export const createBannerController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading banner image",
        error: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).send({
        success: false,
        message: "Banner image is required",
      });
    }

    try {
      // Generate slug using slugify (if needed)
      const slug = slugify(req.body.name || "banner", {
        lower: true,
        strict: true,
      });

      // Upload image to Cloudinary
      const result = req.file.path; // Cloudinary upload result is stored in req.file.path

      // Generate unique ID for the banner
      const bannerId = firestore.collection("banners").doc().id;

      // Create new banner document
      const newBanner = {
        id: bannerId,
        name: slug,
        imageUrl: result,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Save the banner data to Firestore
      await firestore.collection("banners").doc(bannerId).set(newBanner);

      res.status(201).send({
        success: true,
        message: "Banner created successfully",
        banner: newBanner,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in creating banner",
        error: error.message,
      });
    }
  });
};

export const updateBannerController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(206).send({
        success: false,
        message: "Error in uploading banner image",
        error: err.message,
      });
    }

    try {
      const { id } = req.params;
      const { name } = req.body;

      // Fetch existing banner document from Firestore
      const bannerRef = firestore.collection("banners").doc(id);
      const bannerDoc = await bannerRef.get();

      if (!bannerDoc.exists) {
        return res.status(404).send({
          success: false,
          message: "Banner not found",
        });
      }

      const bannerData = bannerDoc.data();

      // Update banner fields if new data is provided, otherwise keep old data
      const updatedBanner = {
        name: name
          ? slugify(name, { lower: true, strict: true })
          : bannerData.name,
        imageUrl: req.file ? req.file.path : bannerData.imageUrl,
        updatedAt: new Date(),
      };

      await bannerRef.update(updatedBanner);

      res.status(200).send({
        success: true,
        message: "Banner updated successfully",
        banner: { ...bannerData, ...updatedBanner },
      });
    } catch (error) {
      console.log(error);
      return res.status(500).send({
        success: false,
        message: "Error in updating banner",
        error: error.message,
      });
    }
  });
};

// Get all banners
export const getAllBannersController = async (req, res) => {
  try {
    const snapshot = await firestore.collection("banners").get();
    const banners = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).send({
      success: true,
      banners,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching banners",
      error: error.message,
    });
  }
};

export const getBannerController = async (req, res) => {
  try {
    const { bannerId } = req.params;
    if (!bannerId) {
      return res.status(400).send({
        success: false,
        message: "Banner ID is required",
      });
    }

    const bannerDoc = await firestore.collection("banners").doc(bannerId).get();

    if (!bannerDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Banner not found",
      });
    }

    res.status(200).send({
      success: true,
      banner: { id: bannerDoc.id, ...bannerDoc.data() },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching banner",
      error: error.message,
    });
  }
};

export const deleteBannerController = async (req, res) => {
  try {
    const { bannerId } = req.params;

    if (!bannerId) {
      return res.status(400).send({
        success: false,
        message: "Banner ID is required",
      });
    }

    // Check if the banner exists
    const bannerRef = firestore.collection("banners").doc(bannerId);
    const bannerDoc = await bannerRef.get();

    if (!bannerDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Banner not found",
      });
    }

    // Delete the banner
    await bannerRef.delete();

    res.status(200).send({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting banner",
      error: error.message,
    });
  }
};
