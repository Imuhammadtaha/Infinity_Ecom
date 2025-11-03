const wishlistSchema = {
  user: {
    type: firestore.id,
    ref: "User",
  },
  products: [
    {
      type: firestore.id,
      ref: "Product",
    },
  ],
};

export default wishlistSchema;
