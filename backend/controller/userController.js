import { db, auth } from "../config/db.js";
import { v4 as uuidv4 } from "uuid";
import JWT from "jsonwebtoken";
import { createCloudinaryStorage } from "../middlewares/createStorage.js";
import multer from "multer";
import { comparePassword, hashPassword } from "../helper/passwordHelper.js";

import admin from "firebase-admin";
const firestore = admin.firestore();

const userProfilePicStorage = createCloudinaryStorage({
  folder: "User_Profile_Pics",
  resourceType: "image",
  format: "png",
});

const upload = multer({ storage: userProfilePicStorage });

export const registerController = async (req, res) => {
  try {
    upload.single("image")(req, res, async function (err) {
      if (err) {
        return res
          .status(400)
          .send({ message: "File upload failed", error: err });
      }

      const { name, email, password, phone, address } = req.body;
      console.log(req.body);
      if (!name || !email || !password || !phone || !address) {
        return res.status(400).send({ message: "Some fields are missing" });
      }
      const hashedPassword = await hashPassword(password);

      const usersRef = firestore.collection("users");
      const existingUser = await usersRef.where("email", "==", email).get();
      if (!existingUser.empty) {
        return res.status(400).send({
          success: false,
          message: "User with this email already exists",
        });
      }

      // Create a new user in Firebase Authentication
      const newUserAuth = await auth.createUser({
        email,
        password,
        displayName: name,
        phoneNumber: phone,
      });

      // Use the Cloudinary URL from the uploaded file
      const imageURL = req.file.path; // Use the Cloudinary URL

      // Save user details along with the image URL in Firestore
      await usersRef.doc(newUserAuth.uid).set({
        name,
        email,
        phone,
        password: hashedPassword,
        address,
        imageURL, // Save the Cloudinary URL
        role: "user",
        dateJoined: new Date(),
      });

      // Respond to the client
      res.status(200).send({
        success: true,
        message: "User Registered Successfully",
        user: {
          uid: newUserAuth.uid,
          name,
          email,
          phone,
          address,
          imageURL, // Send the Cloudinary URL in the response
        },
      });
    });
  } catch (error) {
    console.log(`Error in register API: ${error}`);
    res.status(500).send({
      success: false,
      message: "Error In Register",
      error,
    });
  }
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
    const userDoc = await firestore
      .collection("users")
      .doc(userRecord.uid)
      .get();
    const userData = userDoc.data();

    // Compare hashed passwords
    const isMatch = await comparePassword(password, userData.password);

    if (!isMatch) {
      return res.status(400).send({
        success: false,
        message: "Invalid credentials",
      });
    }

    if (!userRecord) {
      return res.status(400).send({
        success: false,
        message: "User not found",
      });
    }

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

    await firestore.collection("users").doc(uid).update(updateData);
    res.status(201).send({
      success: true,
      message: "Account Updated Successfuly",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Updating Account",
      error: error.message,
    });
  }
};

export const deleteAccountController = async (req, res) => {
  try {
    const { uid } = req.user;

    await auth.deleteUser(uid);

    await firestore.collection("users").doc(uid).delete();
    res.status(201).send({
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
