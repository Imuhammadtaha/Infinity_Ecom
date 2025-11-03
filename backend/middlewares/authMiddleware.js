import admin from "firebase-admin"; // Import as default
import JWT from "jsonwebtoken";

// Access Firestore via the default export
const firestore = admin.firestore();

export const requireSignin = async (req, res, next) => {
  try {
    const decode = JWT.verify(
      req.headers.authorization,
      process.env.JWT_SECRET
    );
    req.user = decode;
    next();
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in signin",
      error: error.message,
    });
  }
};

export const isAdmin = async (req, res, next) => {
  try {
    const uid = req.user.uid;
    // Get user data from Firestore
    const userDoc = await firestore.collection("admins").doc(uid).get();

    if (!userDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "User not found",
      });
    }

    const user = userDoc.data();

    if (user.role !== "store-owner") {
      return res.status(401).send({
        success: false,
        message: "Unauthorized Access",
      });
    }

    next();
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error verifying admin status",
      error: error.message,
    });
  }
};

export const isOwner = async (req, res, next) => {
  try {
    const uid = req.user.uid;
    const userDoc = await firestore.collection("marketOwner").doc(uid).get();

    if (!userDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "User Not Found",
      });
    }
    const user = userDoc.data();

    if (user.role !== "boss") {
      return res.status(401).send({
        success: false,
        message: "Unauthorized Access",
      });
    }
    next();
  } catch (error) {
    return res.status(500).send({
      success: false,
      message: "Error in verifying owner Status",
      error: error.message,
    });
  }
};
