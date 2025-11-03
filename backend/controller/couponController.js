import { validateRequiredFields } from "../helper/validationHelper.js";
import admin from "firebase-admin";

const firestore = admin.firestore();

export const createCouponController = async (req, res) => {
  try {
    const { code, discount, expirationDate } = req.body;

    const validationError = validateRequiredFields(req.body, [
      "code",
      "discount",
      "expirationDate",
    ]);
    if (validationError) {
      return res.status(400).send({
        success: false,
        message: validationError,
      });
    }

    // Check if the coupon code already exists
    const existingCouponSnapshot = await firestore
      .collection("coupons")
      .where("code", "==", code)
      .get();

    if (!existingCouponSnapshot.empty) {
      return res.status(400).send({
        success: false,
        message: "Coupon Already Exists",
      });
    }

    // Creating a new coupon with an auto-generated ID
    const couponRef = firestore.collection("coupons").doc();
    const newCoupon = {
      code,
      discount,
      expirationDate: admin.firestore.Timestamp.fromDate(
        new Date(expirationDate)
      ),
      createdAt: admin.firestore.Timestamp.now(), // Add this field
    };

    await couponRef.set(newCoupon);

    res.status(200).send({
      success: true,
      message: "Coupon Created Successfully",
      couponId: couponRef.id, // Return the auto-generated ID
      coupon: newCoupon,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in creating coupon",
      error: error.message,
    });
  }
};

export const updateCouponController = async (req, res) => {
  try {
    const { code, discount, expirationDate } = req.body;
    const { id } = req.params;

    const couponRef = firestore.collection("coupons").doc(id);
    const couponSnapshot = await couponRef.get();

    if (!couponSnapshot.exists) {
      return res.status(404).send({
        success: false,
        message: "Coupon Not Found",
      });
    }

    const existingCoupon = couponSnapshot.data();

    // Check if the new code is unique
    if (code && code !== existingCoupon.code) {
      const duplicateCouponSnapshot = await firestore
        .collection("coupons")
        .where("code", "==", code)
        .get();

      if (!duplicateCouponSnapshot.empty) {
        return res.status(409).send({
          success: false,
          message: "A different coupon with this code already exists.",
        });
      }
    }

    const updatedCoupon = {
      code: code || existingCoupon.code,
      discount: discount !== undefined ? discount : existingCoupon.discount,
      expirationDate: expirationDate
        ? admin.firestore.Timestamp.fromDate(new Date(expirationDate))
        : existingCoupon.expirationDate,
    };

    await couponRef.update(updatedCoupon);

    res.status(200).send({
      success: true,
      message: "Coupon updated successfully.",
      updatedCoupon,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in updating coupon controller",
      error: error.message,
    });
  }
};

export const getCouponController = async (req, res) => {
  try {
    const { id } = req.params; // Assuming ID is passed in the route parameters

    const couponRef = firestore.collection("coupons").doc(id); // Use the ID to get the document
    const snapshot = await couponRef.get();

    if (!snapshot.exists) {
      return res.status(404).send({
        success: false,
        message: "Coupon not found.",
      });
    }

    const couponData = snapshot.data();

    const formattedCoupon = {
      ...couponData,
      expirationDate: new Date(
        couponData.expirationDate.toDate()
      ).toLocaleDateString("en-US"),
    };

    res.status(200).send({
      success: true,
      message: "Coupon retrieved successfully.",
      coupon: formattedCoupon,
    });
  } catch (error) {
    console.error(`Error: ${error}`);
    res.status(500).send({
      success: false,
      message: "Error in retrieving coupon.",
      error: error.message,
    });
  }
};

export const deleteCouponController = async (req, res) => {
  try {
    const { id } = req.params;

    const couponRef = firestore.collection("coupons").doc(id);
    const couponSnapshot = await couponRef.get();

    if (!couponSnapshot.exists) {
      return res.status(404).send({
        success: false,
        message: "Coupon not found.",
      });
    }

    await couponRef.delete();
    res.status(200).send({
      success: true,
      message: "Coupon Deleted Successfully",
    });
  } catch (error) {
    console.log(`Error: ${error}`);
    res.status(500).send({
      success: false,
      message: "Error in deletion of coupon",
      error: error.message,
    });
  }
};

export const getALLCoupons = async (req, res) => {
  try {
    const couponsSnapshot = await firestore
      .collection("coupons")
      .orderBy("createdAt", "desc")
      .get();

    if (couponsSnapshot.empty) {
      console.log("No coupons found.");
      return res.status(404).send({
        success: false,
        message: "No coupons found.",
      });
    }

    const coupons = couponsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).send({
      success: true,
      message: "All Coupons retrieved successfully.",
      total: coupons.length,
      coupons,
    });
  } catch (error) {
    console.error(`Error fetching coupons: ${error.message || error}`); // Enhanced error log
    res.status(500).send({
      success: false,
      message: "Error in getting all coupons",
      error: error.message || error,
    });
  }
};
