const order_Schema = {
  products: [
    {
      productId: "string",
      quantity: "number",
      price: "number",
    },
  ],
  payment: {
    transactionId: "string",
    amount: "number",
    currency: "string",
    status: "string",
  },
  buyer: "string",
  category: ["string"],
  status: "string",
  createdAt: firebase.firestore.FieldValue.serverTimestamp(),
  updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
};
