import { firestore } from "firebase-admin";

const inventorySchema = {
  product: firestore().collection("products").doc(), // Reference to Product
  quantity: 0, // Make sure this is initialized as a number
  user: firestore().collection("users").doc(), // Reference to User
  rating: 0, // Initialized as a number
  comment: "", // Initialized as a string
  createdAt: firestore.Timestamp.now(), // Properly initialized as a Firestore timestamp
};
