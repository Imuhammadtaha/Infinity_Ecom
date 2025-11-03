import { createCloudinaryStorage } from "../middlewares/createStorage.js";
import multer from "multer";
import JWT from "jsonwebtoken";
import { hashPassword, comparePassword } from "../helper/passwordHelper.js";
import { auth, db } from "../config/db.js";
import admin from "firebase-admin";

const firestore = admin.firestore();

const adminPicStorage = createCloudinaryStorage({
  folder: "Admin_Profile",
  resourceType: "image",
  format: async () => "png",
});

const upload = multer({ storage: adminPicStorage }).single("image");

export const signUpController = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).send({
        success: false,
        message: "Error in uploading pic",
        error: err.message,
      });
    }
    try {
      const {
        name,
        email,
        password,
        phone,
        address,
        shopName,
        shopHistory,
        since,
        noOfEmploye,
        ordersAtOnce,
        shipping,
        products,
        category,
        inventory,
      } = req.body;

      // Check if required fields are missing
      if (!name || !email || !password || !phone || !address) {
        return res.status(400).send({
          success: false,
          message: "Please fill out all required fields.",
        });
      }

      // Validate phone number format
      const phoneRegex = /^\+[1-9]\d{1,14}$/; // E.164 format
      if (!phoneRegex.test(phone)) {
        return res.status(400).send({
          success: false,
          message:
            "Invalid phone number format. Use the E.164 format, e.g., +1234567890.",
        });
      }

      // Check if the password is long enough
      if (password.length < 6) {
        return res.status(400).send({
          success: false,
          message: "Password must be at least 6 characters long.",
        });
      }

      // Check if the user already exists
      const userExistAlready = await auth
        .getUserByEmail(email)
        .catch(() => null);
      if (userExistAlready) {
        return res.status(400).send({
          success: false,
          message: "This email is already registered",
        });
      }

      // Retrieve Cloudinary profile picture URL from req.file
      let profilePicURL = "";
      if (req.file) {
        profilePicURL = req.file.path; // Cloudinary URL is in req.file.path
      }

      // Create the user in Firebase Auth
      const userRecord = await auth.createUser({
        email,
        password,
        displayName: name,
        phoneNumber: phone,
      });

      // Hash the password
      const hashedPassword = await hashPassword(password);

      // Save the user data to Firestore
      await db
        .collection("admins")
        .doc(userRecord.uid)
        .set({
          name,
          email,
          password: hashedPassword,
          phone,
          address,
          shopName,
          shopHistory,
          since: new Date(since),
          profilePicURL,
          noOfEmploye: parseInt(noOfEmploye, 10),
          ordersAtOnce: parseInt(ordersAtOnce, 10),
          shipping,
          products: products ? products.split(",") : [],
          category: category ? category.split(",") : [],
          inventory: inventory ? inventory.split(",") : [],
          productCount: products ? products.split(",").length : 0,
          role: "store-owner",
          permissions: ["manage_users", "manage_products", "view_reports"],
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          isFlagged: false,
          isDeleted: false,
          isPromoted: false,
          isDownVoted: false,
          isVerified: false,
          promotedAt: null,
          promotedUntil: null,
          isBanned: false,
        });

      res.status(200).send({
        success: true,
        message: "User Registered Successfully",
        user: {
          uid: userRecord.uid,
          name,
          email,
          phone,
          address,
          shopName,
          shopHistory,
          since,
          profilePicURL,
          noOfEmploye,
          ordersAtOnce,
          shipping,
          products,
          category,
          inventory,
        },
      });
    } catch (error) {
      // Handle Firebase error more gracefully
      let errorMessage = "Error in your registration";
      if (error.code === "auth/invalid-phone-number") {
        errorMessage =
          "Phone number is invalid. Please ensure it's in the correct format.";
      }

      console.log(error);
      return res.status(500).send({
        success: false,
        message: errorMessage,
        error: error.message,
      });
    }
  });
};

export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send({
        success: false,
        message: "Email and password are required",
      });
    }

    const userRecord = await auth.getUserByEmail(email);

    if (!userRecord) {
      return res.status(400).send({
        success: false,
        message: "User not found",
      });
    }

    // Fetch user data from Firestore
    const userDoc = await db.collection("admins").doc(userRecord.uid).get();
    const userData = userDoc.data();

    // Compare hashed passwords
    const isMatch = await comparePassword(password, userData.password);
    if (!isMatch) {
      return res.status(400).send({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate JWT token
    const token = JWT.sign(
      { uid: userRecord.uid, email: userRecord.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).send({
      success: true,
      message: "Login Successful",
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
      message: "Error in login",
      error: error.message,
    });
  }
};

export const updateAccountController = async (req, res) => {
  try {
    const { uid } = req.user;
    const updateData = req.body;

    // Fetch the existing account data
    const accountRef = firestore.collection("admins").doc(uid);
    const accountSnapshot = await accountRef.get();

    if (!accountSnapshot.exists) {
      return res.status(404).send({
        success: false,
        message: "Account not found",
      });
    }

    const existingData = accountSnapshot.data();

    // Merge the existing data with the updateData
    const updatedAccount = {
      ...existingData, // existing data
      ...updateData, // only update fields that were sent in the request
    };

    // Update Firestore with merged data
    await accountRef.update(updatedAccount);

    res.status(200).send({
      success: true,
      message: "Account updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in updating account",
      error: error.message,
    });
  }
};

export const deleteAccountController = async (req, res) => {
  try {
    const { uid } = req.user;

    // Delete user from Firebase Auth
    await auth.deleteUser(uid);

    // Delete user data from Firestore
    await firestore.collection("admins").doc(uid).delete();

    res.status(200).send({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in deleting account",
      error: error.message,
    });
  }
};

export const getAccountController = async (req, res) => {
  try {
    const { uid } = req.params;

    // Fetch the user details from Firestore
    const userDoc = await db.collection("admins").doc(uid).get();

    // Check if user exists
    if (!userDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "User not found",
      });
    }

    // Retrieve user data
    const userData = userDoc.data();

    // Send the user data as a response
    res.status(200).send({
      success: true,
      message: "User details fetched successfully",
      user: {
        uid: userDoc.id,
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        address: userData.address,
        shopName: userData.shopName,
        shopHistory: userData.shopHistory,
        since: userData.since.toDate(), // Convert Firestore timestamp to JavaScript Date
        profilePicURL: userData.profilePicURL,
        noOfEmploye: userData.noOfEmploye,
        ordersAtOnce: userData.ordersAtOnce,
        shipping: userData.shipping,
        products: userData.products || [],
        category: userData.category || [],
        inventory: userData.inventory || [],
        productCount: userData.productCount,
        role: userData.role,
        permissions: userData.permissions,
        isFlagged: userData.isFlagged,
        isDeleted: userData.isDeleted,
        isPromoted: userData.isPromoted,

        isDownVoted: userData.isDownVoted,
        isVerified: userData.isVerified,
        promotedAt: userData.promotedAt,
        promotedUntil: userData.promotedUntil,
        isBanned: userData.isBanned,
        createdAt: userData.createdAt.toDate(),
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in fetching user details",
      error: error.message,
    });
  }
};
