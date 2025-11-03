const reviewSchema = {
  product: {
    type: firestore.id,
    ref: "Product",
  },
  user: {
    type: firestore.id,
    ref: "User",
  },
  rating: "number",
  comment: "string",
  createdAt: "timestamp",
};

export default reviewSchema;
