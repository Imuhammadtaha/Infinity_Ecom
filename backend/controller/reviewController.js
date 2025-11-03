import admin from "firebase-admin";
import { validateRequiredFields } from "../helper/validationHelper.js";

const firestore = admin.firestore();
// Create a new review
export const createReviewController = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const { product } = req.params;
    const user = req.user.uid;

    // Validate required fields
    const validationError = validateRequiredFields(req.body, [
      "rating",
      "comment",
    ]);
    if (validationError) {
      return res.status(400).send(validationError);
    }

    // Check if the rating is within the valid range
    if (rating < 1 || rating > 5) {
      return res.status(400).send({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    // Create the review data
    const newReview = {
      product,
      user,
      rating,
      comment,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // Save the new review to Firestore
    await firestore.collection("reviews").add(newReview);

    res.status(201).send({
      success: true,
      message: "Review submitted successfully",
      review: newReview,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error submitting review",
      error: error.message,
    });
  }
};

// Get all reviews for a specific product
export const getReviewsByProductController = async (req, res) => {
  try {
    const { productId } = req.params;

    // Fetch reviews for the specified product
    const reviewsRef = firestore
      .collection("reviews")
      .where("product", "==", productId);
    const reviewsSnapshot = await reviewsRef.get();

    const reviews = reviewsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).send({
      success: true,
      reviews,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error retrieving reviews",
      error: error.message,
    });
  }
};

// Update a review
export const updateReviewController = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.uid; // Assume user authentication middleware sets `req.user`

    // Check if the review exists
    const reviewRef = firestore.collection("reviews").doc(reviewId);
    const reviewDoc = await reviewRef.get();

    if (!reviewDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Review not found",
      });
    }

    // Check if the logged-in user is the owner of the review
    if (reviewDoc.data().user !== userId) {
      return res.status(403).send({
        success: false,
        message: "You are not authorized to update this review",
      });
    }

    // Update review data
    const updatedData = {
      rating: rating || reviewDoc.data().rating,
      comment: comment || reviewDoc.data().comment,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // Save updated review
    await reviewRef.update(updatedData);

    res.status(200).send({
      success: true,
      message: "Review updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error updating review",
      error: error.message,
    });
  }
};

// Delete a review
export const deleteReviewController = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.uid; // Assume user authentication middleware sets `req.user`

    // Check if the review exists
    const reviewRef = firestore.collection("reviews").doc(reviewId); // Ensure correct firestore reference
    const reviewDoc = await reviewRef.get();

    if (!reviewDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Review not found",
      });
    }

    // Check if the logged-in user is the owner of the review
    if (reviewDoc.data().user !== userId) {
      // 'user' field contains the creator's ID
      return res.status(403).send({
        success: false,
        message: "You are not authorized to delete this review",
      });
    }

    // Delete the review
    await reviewRef.delete();

    res.status(200).send({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error deleting review",
      error: error.message,
    });
  }
};
