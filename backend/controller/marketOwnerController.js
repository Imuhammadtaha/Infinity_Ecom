import { validateRequiredFields } from "../helper/validationHelper.js";
import { db, auth } from "../config/db.js";
import admin from "firebase-admin";
import multer from "multer";
import JWT from "jsonwebtoken";
import { hashPassword, comparePassword } from "../helper/passwordHelper.js";
import { createCloudinaryStorage } from "../middlewares/createStorage.js";

const marketOwnerStorage = createCloudinaryStorage({
  folder: "market_owner",
  resourceType: "image",
  format: async () => "png",
});

const upload = multer({ storage: marketOwnerStorage }).single("image");

const firestore = admin.firestore();

export const signUpController = async (req, res) => {
  try {
    // Handle file upload first
    await new Promise((resolve, reject) => {
      upload(req, res, async (err) => {
        if (err) reject(err);
        resolve();
      });
    });

    const { name, email, password, phone, address } = req.body;

    // Validate required fields
    const validationError = validateRequiredFields(req.body, [
      "name",
      "email",
      "password",
      "phone",
      "address",
    ]);
    if (validationError) {
      return res.status(400).json(validationError);
    }

    // Check if email is already registered
    const existingUser = await auth.getUserByEmail(email).catch(() => null);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This email is already registered",
      });
    }

    // Handle profile picture upload if it exists
    const profilePicURL = req.file ? req.file.path : "";

    // Create a new user in Firebase Auth
    const newUser = await auth.createUser({
      email,
      password,
      displayName: name,
      phoneNumber: phone,
      photoURL: profilePicURL,
    });

    // Hash the password before storing it
    const hashedPassword = await hashPassword(password);

    // Prepare user data for Firestore
    const userData = {
      name,
      email,
      password: hashedPassword,
      phone,
      address,
      profilePicURL,
      role: "boss",
      isFlagged: [],
      isPromoted: [],
      isDownVoted: [],
      isDeleted: [],
      isVerified: [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // Save the user data to Firestore
    await firestore.collection("marketOwner").doc(newUser.uid).set(userData);

    // Send success response
    return res.status(201).json({
      success: true,
      message: "User Registered Successfully",
      boss: {
        name,
        email,
        phone,
        address,
        profilePicURL,
        role: "boss",
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Error in your registration",
      error: error.message,
    });
  }
};

export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    const userRecord = await auth.getUserByEmail(email);
    if (!userRecord) {
      return res.status(400).send({
        success: false,
        message: "User not found",
      });
    }
    const isMatch = comparePassword(password, userRecord.password);
    if (!isMatch) {
      return res.status(400).send({
        success: false,
        message: "User Not Found",
      });
    }

    const token = JWT.sign(
      { uid: userRecord.uid, email: userRecord.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.status(200).send({
      success: true,
      message: "Login Successfull",
      token,
      user: {
        uid: userRecord.uid,
        email: userRecord.email,
        name: userRecord.displayName,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Login",
      error: error.message,
    });
  }
};

export const getAllShopsController = async (req, res) => {
  try {
    const perPage = 5;
    const page = parseInt(req.params.page) || 1;

    const adminsCollection = firestore.collection("admins");
    let query = adminsCollection.orderBy("createdAt", "desc").limit(perPage);

    if (page > 1) {
      const lastVisible = await adminsCollection
        .orderBy("createdAt", "desc")
        .limit((page - 1) * perPage)
        .get();

      const lastDoc = lastVisible.docs[lastVisible.docs.length - 1];
      query = adminsCollection
        .orderBy("createdAt", "desc")
        .startAfter(lastDoc)
        .limit(perPage);
    }

    const storesSnapshot = await query.get();
    const stores = storesSnapshot.docs.map((doc) => ({
      uid: doc.id,
      ...doc.data(),
    }));

    if (!stores.length) {
      return res.status(404).send({
        success: false,
        message: "Stores Not Found",
      });
    }

    res.status(200).send({
      success: true,
      message: "Stores Fetched Successfully",
      total: stores.length,
      stores,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in getting all stores",
      error: error.message,
    });
  }
};

export const getSingleShopController = async (req, res) => {
  try {
    const { id } = req.params;

    // Fetch the admin document by ID
    const adminDoc = await firestore.collection("admins").doc(id).get();

    // Check if the document exists
    if (!adminDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Store Not Found",
      });
    }

    // Send the document data
    res.status(200).send({
      success: true,
      message: "Store Fetched Successfully",
      store: adminDoc.data(),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching store",
      error: error.message,
    });
  }
};

export const setFlaggedToStoreController = async (req, res) => {
  try {
    const { id } = req.params; // The store's document ID
    const ownerId = req.user.uid; // The logged-in owner's UID

    const adminDocRef = firestore.collection("admins").doc(id);

    const adminDoc = await adminDocRef.get();

    if (!adminDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Store Not Found",
      });
    }

    const adminData = adminDoc.data();

    // Flag the store and increment the flag count
    const updatedFlags = (adminData.flagCount || 0) + 1;
    let updateFields = {
      isFlagged: true,
      flagCount: updatedFlags,
    };

    // If flagged 3 times, soft delete the store
    if (updatedFlags >= 3) {
      updateFields.isDeleted = true;
    }

    // Update the store's flag status in Firestore
    await adminDocRef.update(updateFields);

    // Log this action in the market owner's history
    const ownerDocRef = firestore.collection("marketOwners").doc(ownerId);
    const ownerDoc = await ownerDocRef.get();

    // If the market owner document doesn't exist, create it
    if (!ownerDoc.exists) {
      await ownerDocRef.set({
        isFlagged: [adminDocRef.id], // Using an array to track multiple flags
      });
    } else {
      // If it exists, update it
      await ownerDocRef.update({
        isFlagged: firestore.FieldValue.arrayUnion(adminDocRef.id), // Add flag to the array
      });
    }

    res.status(200).send({
      success: true,
      message: `Store flagged successfully. ${
        updatedFlags >= 3 ? "Store has been soft-deleted." : ""
      }`,
      updatedFlags,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in setting flag against this store",
      error: error.message,
    });
  }
};

export const promoteUserController = async (req, res) => {
  try {
    const { id } = req.params;
    const { promotionDays } = req.body; // Number of promotion days passed in the request body
    const ownerId = req.user.uid;

    // Ensure promotionDays is a valid integer
    if (!Number.isInteger(promotionDays) || promotionDays <= 0) {
      return res.status(400).send({
        success: false,
        message: "Invalid promotion days. Must be a positive integer.",
      });
    }

    const adminDocRef = firestore.collection("admins").doc(id);

    // Fetch the admin document
    const adminDoc = await adminDocRef.get();
    if (!adminDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Store Not Found",
      });
    }

    const currentDate = new Date();
    const promotionEndDate = new Date();
    promotionEndDate.setDate(currentDate.getDate() + promotionDays); // Calculate promotion end date

    // Convert Date object to Firestore Timestamp
    const promotionEndTimestamp =
      admin.firestore.Timestamp.fromDate(promotionEndDate);

    // Update the admin document with promotion details
    const updateFields = {
      isPromoted: true,
      promotedAt: admin.firestore.FieldValue.serverTimestamp(), // Promotion start time
      promotedUntil: promotionEndTimestamp, // Promotion end time
    };

    await adminDocRef.update(updateFields);

    // Log the promotion in the market owner's history
    const ownerDocRef = firestore.collection("marketOwners").doc(ownerId);
    await ownerDocRef.update({
      isPromoted: admin.firestore.FieldValue.arrayUnion(id), // Add admin ID to the promoted list
    });

    res.status(200).send({
      success: true,
      message: `Store Promoted Successfully for ${promotionDays} day(s)`,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send({
      success: false,
      message: "Error in promoting User",
      error: error.message,
    });
  }
};

export const downVoteUserController = async (req, res) => {
  try {
    const { id } = req.params; // Store (admin) ID to downvote
    const ownerId = req.user.uid; // Market owner ID

    const adminDocRef = firestore.collection("admins").doc(id);
    const adminDoc = await adminDocRef.get(); // Fetch the admin document

    // Check if the document exists
    if (!adminDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Store Not Found",
      });
    }

    // Set downvote flag
    let updateFields = {
      isDownVoted: true,
    };

    await adminDocRef.update(updateFields); // Update admin document to mark as downvoted

    // Log this downvote in the market owner's document
    const ownerDocRef = firestore.collection("marketOwners").doc(ownerId);
    await ownerDocRef.update({
      isDownVoted: admin.firestore.FieldValue.arrayUnion(id), // Add store ID to the owner's downvoted list
    });

    res.status(200).send({
      success: true,
      message: "Store Downvoted Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in downvoting User",
      error: error.message,
    });
  }
};

export const verifyUserController = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.uid;

    const adminDocRef = firestore.collection("admins").doc(id);
    const adminDoc = await adminDocRef.get();

    // Check if the document exists
    if (!adminDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Store Not Found",
      });
    }

    // Set downvote flag
    let updateFields = {
      isVerified: true,
    };

    await adminDocRef.update(updateFields); // Update admin document to mark as downvoted

    // Log this downvote in the market owner's document
    const ownerDocRef = firestore.collection("marketOwners").doc(ownerId);
    await ownerDocRef.update({
      isVerified: admin.firestore.FieldValue.arrayUnion(id), // Add store ID to the owner's downvoted list
    });

    res.status(200).send({
      success: true,
      message: "Store Verified Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in verifying User",
      error: error.message,
    });
  }
};

export const banSpecifiUserController = async (req, res) => {
  try {
    const { id } = req.params; // Store (admin) ID to ban
    const ownerId = req.user.uid; // Market owner ID

    const adminDocRef = firestore.collection("admins").doc(id);
    const adminDoc = await adminDocRef.get(); // Fetch the admin document

    if (!adminDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Store Not Found",
      });
    }

    let updateFields = {
      isBanned: true,
    };
    await adminDocRef.update(updateFields);

    const ownerDocRef = firestore.collection("marketOwners").doc(ownerId);
    await ownerDocRef.update({
      isBanned: admin.firestore.FieldValue.arrayUnion(id), // Add store ID to the banned list
    });

    res.status(200).send({
      success: true,
      message: `Store Banned Successfully`,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Banning User",
      error: error.message,
    });
  }
};
